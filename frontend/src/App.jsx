import { useEffect, useState } from "react";
import { addBook, deleteBook, getBooks, updateBook } from "./api";

const emptyForm = { title: "", author: "", isbn: "", year: "", total_copies: 1 };

export default function App() {
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadBooks() {
    try {
      const data = await getBooks({ search, sortBy, order, page });
      setBooks(data.books);
      setPagination(data.pagination);
    } catch (e) { setError(e.message); }
  }

  useEffect(() => { loadBooks(); }, [search, sortBy, order, page]);

  function changeForm(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submitBook(e) {
    e.preventDefault();
    setMessage(""); setError("");
    const payload = {
      ...form,
      year: form.year === "" ? null : Number(form.year),
      total_copies: Number(form.total_copies)
    };
    try {
      if (editingId) await updateBook(editingId, payload);
      else await addBook(payload);
      setMessage(editingId ? "Book updated." : "Book added.");
      setForm(emptyForm); setEditingId(null); setPage(1);
      await loadBooks();
    } catch (e) { setError(e.message); }
  }

  function startEdit(book) {
    setEditingId(book.id);
    setForm({
      title: book.title, author: book.author, isbn: book.isbn,
      year: book.year ?? "", total_copies: book.total_copies
    });
    setMessage(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeBook(id) {
    if (!window.confirm("Delete this book?")) return;
    setMessage(""); setError("");
    try {
      await deleteBook(id);
      setMessage("Book deleted.");
      await loadBooks();
    } catch (e) { setError(e.message); }
  }

  function cancelEdit() {
    setEditingId(null); setForm(emptyForm);
  }

  return (
    <main className="container">
      <header>
        <p className="eyebrow">SE331 · Member 2 · F3 + F4</p>
        <h1>Library Book Catalogue</h1>
        <p className="sub">Manage books, search the catalogue, and browse five books per page.</p>
      </header>

      <section className="panel">
        <h2>{editingId ? "Edit book" : "Add a new book"}</h2>
        <form className="book-form" onSubmit={submitBook}>
          <label>Title<input name="title" value={form.title} onChange={changeForm} required /></label>
          <label>Author<input name="author" value={form.author} onChange={changeForm} required /></label>
          <label>ISBN (10 or 13 digits)<input name="isbn" value={form.isbn} onChange={changeForm} pattern="(\\d{10}|\\d{13})" title="Enter exactly 10 or 13 digits" required /></label>
          <label>Publication year<input name="year" type="number" min="0" value={form.year} onChange={changeForm} /></label>
          <label>Total copies<input name="total_copies" type="number" min="0" value={form.total_copies} onChange={changeForm} required /></label>
          <div className="actions">
            <button type="submit">{editingId ? "Save changes" : "Add book"}</button>
            {editingId && <button type="button" className="secondary" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <div className="toolbar">
          <div><h2>Book catalogue</h2><p className="muted">{pagination.total} books found</p></div>
          <input className="search" placeholder="Search title or author..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <label className="compact">Sort by
            <select value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1); }}>
              <option value="title">Title</option><option value="year">Year</option>
            </select>
          </label>
          <label className="compact">Order
            <select value={order} onChange={e => { setOrder(e.target.value); setPage(1); }}>
              <option value="asc">Ascending</option><option value="desc">Descending</option>
            </select>
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Author</th><th>ISBN</th><th>Year</th><th>Total</th><th>Available</th><th>Actions</th></tr></thead>
            <tbody>
              {books.length === 0 ? <tr><td colSpan="7" className="empty">No books found.</td></tr> :
                books.map(book => <tr key={book.id}>
                  <td>{book.title}</td><td>{book.author}</td><td>{book.isbn}</td>
                  <td>{book.year ?? "—"}</td><td>{book.total_copies}</td><td>{book.available_copies}</td>
                  <td className="row-actions">
                    <button className="small secondary" onClick={() => startEdit(book)}>Edit</button>
                    <button className="small danger" onClick={() => removeBook(book.id)}>Delete</button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button className="secondary" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      </section>
      <footer>Library Book Lending System · F3 Book Catalogue CRUD · F4 Search, Sort & Pagination</footer>
    </main>
  );
}
