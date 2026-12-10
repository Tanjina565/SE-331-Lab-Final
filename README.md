# Library Book Lending System — Member 2 (F3 + F4)

Stack: React (Vite) + Node.js + Express + MySQL.

This folder implements:
- F3: Book catalogue CRUD (admin-only create/update/delete), ISBN length/uniqueness validation,
  and protection against reducing total copies below copies currently on loan.
- F4: Case-insensitive partial search by title/author, sorting by title/year, and 5 books per page.

## 1. Requirements
- Node.js 18+
- MySQL 8+
- npm

## 2. Database
Run `database/schema.sql` in MySQL Workbench or the MySQL CLI.
It creates `library_db`, `users`, `books`, and `loans`, and inserts sample books.
The sample `loans` table is included so F3 can calculate active loans correctly.

## 3. Backend
```bash
cd backend
cp .env.example .env
# Set your MySQL username/password in .env
npm install
npm run dev
```
API runs at http://localhost:5000

The current-user middleware is a temporary lab stub:
- `x-user-id` defaults to `1`
- `x-user-role` defaults to `admin`

For a member request, send `x-user-role: member`; write routes should return 403.
Replace this stub with your team's real login/JWT middleware when Member 1 merges authentication.
Do not use this header-based stub in a production application.

## 4. Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## 5. Test the role check
- Admin: default frontend request headers allow CRUD.
- Member: set `x-user-role` to `member` in `frontend/src/api.js` and reload. CRUD endpoints return 403.
- Search/list endpoints are available to signed-in users.

## API routes
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/books` | Search, sort, paginate (5 per page) |
| GET | `/api/books/:id` | Get one book |
| POST | `/api/books` | Add book (admin) |
| PUT | `/api/books/:id` | Edit book (admin) |
| DELETE | `/api/books/:id` | Delete book (admin; blocked if active loans exist) |

Query parameters for list:
`search`, `sortBy=title|year`, `order=asc|desc`, `page`.

## Notes
- ISBN validation here checks for exactly 10 or 13 digits, matching the lab sheet's stated requirement.
- `available_copies` is recalculated as `total_copies - active_loans`.
- An active loan is a row in `loans` where `returned_at IS NULL`.
- The shared lab skeleton may have different column names or auth middleware. Align these files with your team's agreed schema before merging.
