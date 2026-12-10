const express = require("express");
const pool = require("../db");
const { requireAdmin } = require("../middleware/currentUser");
const { validateBook } = require("../utils/validation");

const router = express.Router();
const PAGE_SIZE = 5;

// F4: partial, case-insensitive search + sorting + pagination
router.get("/", async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();
    const sortBy = ["title", "year"].includes(req.query.sortBy) ? req.query.sortBy : "title";
    const order = String(req.query.order || "asc").toLowerCase() === "desc" ? "DESC" : "ASC";
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const offset = (page - 1) * PAGE_SIZE;
    const where = search ? "WHERE LOWER(title) LIKE LOWER(?) OR LOWER(author) LIKE LOWER(?)" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM books ${where}`, params
    );
    const [books] = await pool.query(
      `SELECT id, title, author, isbn, year, total_copies, available_copies
       FROM books ${where}
       ORDER BY ${sortBy} ${order}, id ASC
       LIMIT ? OFFSET ?`,
      [...params, PAGE_SIZE, offset]
    );

    res.json({
      books,
      pagination: {
        page,
        perPage: PAGE_SIZE,
        total,
        totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE))
      }
    });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM books WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: "Book not found." });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

// F3: add book (admin only)
router.post("/", requireAdmin, async (req, res, next) => {
  const checked = validateBook(req.body);
  if (checked.error) return res.status(400).json({ message: checked.error });

  try {
    const { title, author, isbn, totalCopies, year } = checked.value;
    const [result] = await pool.query(
      `INSERT INTO books (title, author, isbn, year, total_copies, available_copies)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, author, isbn, year, totalCopies, totalCopies]
    );
    res.status(201).json({ message: "Book added successfully.", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "ISBN already exists." });
    next(err);
  }
});

// F3: update book; total copies cannot be lower than active loans
router.put("/:id", requireAdmin, async (req, res, next) => {
  const checked = validateBook(req.body);
  if (checked.error) return res.status(400).json({ message: checked.error });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [existing] = await connection.query(
      "SELECT id FROM books WHERE id = ? FOR UPDATE", [req.params.id]
    );
    if (!existing.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Book not found." });
    }

    const [[{ activeLoans }]] = await connection.query(
      "SELECT COUNT(*) AS activeLoans FROM loans WHERE book_id = ? AND returned_at IS NULL",
      [req.params.id]
    );
    const { title, author, isbn, totalCopies, year } = checked.value;

    if (totalCopies < activeLoans) {
      await connection.rollback();
      return res.status(400).json({
        message: `Total copies cannot be less than active loans (${activeLoans}).`
      });
    }

    await connection.query(
      `UPDATE books
       SET title = ?, author = ?, isbn = ?, year = ?, total_copies = ?, available_copies = ?
       WHERE id = ?`,
      [title, author, isbn, year, totalCopies, totalCopies - activeLoans, req.params.id]
    );
    await connection.commit();
    res.json({ message: "Book updated successfully." });
  } catch (err) {
    await connection.rollback();
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "ISBN already exists." });
    next(err);
  } finally { connection.release(); }
});

// F3: delete book; don't delete while any active loan exists
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const [[{ activeLoans }]] = await pool.query(
      "SELECT COUNT(*) AS activeLoans FROM loans WHERE book_id = ? AND returned_at IS NULL",
      [req.params.id]
    );
    if (activeLoans > 0) {
      return res.status(400).json({ message: "Cannot delete a book with active loans." });
    }
    const [result] = await pool.query("DELETE FROM books WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Book not found." });
    res.json({ message: "Book deleted successfully." });
  } catch (err) { next(err); }
});

module.exports = router;
