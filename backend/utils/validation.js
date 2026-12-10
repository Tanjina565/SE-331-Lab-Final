function isValidIsbn(isbn) {
  return /^(?:\d{10}|\d{13})$/.test(String(isbn || "").trim());
}

function validateBook(body) {
  const title = String(body.title || "").trim();
  const author = String(body.author || "").trim();
  const isbn = String(body.isbn || "").trim();
  const totalCopies = Number(body.total_copies);
  const year = body.year === "" || body.year == null ? null : Number(body.year);

  if (!title || !author) return { error: "Title and author are required." };
  if (!isValidIsbn(isbn)) return { error: "ISBN must contain exactly 10 or 13 digits." };
  if (!Number.isInteger(totalCopies) || totalCopies < 0) {
    return { error: "Total copies must be a non-negative whole number." };
  }
  if (year !== null && (!Number.isInteger(year) || year < 0 || year > 9999)) {
    return { error: "Year must be a valid whole number." };
  }
  return { value: { title, author, isbn, totalCopies, year } };
}

module.exports = { isValidIsbn, validateBook };
