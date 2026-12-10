const API = "http://localhost:5000/api";

// Temporary stub headers. Replace with the real session/JWT from Member 1.
const headers = {
  "Content-Type": "application/json",
  "x-user-id": "1",
  "x-user-role": "admin"
};

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

export const getBooks = (params) => request(`/books?${new URLSearchParams(params)}`);
export const addBook = (book) => request("/books", { method: "POST", body: JSON.stringify(book) });
export const updateBook = (id, book) => request(`/books/${id}`, { method: "PUT", body: JSON.stringify(book) });
export const deleteBook = (id) => request(`/books/${id}`, { method: "DELETE" });
