CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'member') NOT NULL DEFAULT 'member',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(180) NOT NULL,
  isbn VARCHAR(13) NOT NULL UNIQUE,
  year INT NULL,
  total_copies INT NOT NULL,
  available_copies INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_total_copies CHECK (total_copies >= 0),
  CONSTRAINT chk_available_copies CHECK (available_copies >= 0),
  CONSTRAINT chk_available_lte_total CHECK (available_copies <= total_copies)
);

CREATE TABLE IF NOT EXISTS loans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  borrowed_at DATE NOT NULL,
  due_date DATE NOT NULL,
  returned_at DATE NULL,
  fine DECIMAL(10,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_loans_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_loans_book FOREIGN KEY (book_id) REFERENCES books(id)
);

INSERT IGNORE INTO users (id, name, email, password_hash, role)
VALUES (1, 'Lab Admin', 'admin@example.com', 'temporary-seed-password-hash', 'admin'),
       (2, 'Demo Member', 'member@example.com', 'temporary-seed-password-hash', 'member');

INSERT IGNORE INTO books (id, title, author, isbn, year, total_copies, available_copies)
VALUES
 (1, 'Clean Code', 'Robert C. Martin', '9780132350884', 2008, 5, 5),
 (2, 'The Pragmatic Programmer', 'Andrew Hunt', '9780201616224', 1999, 4, 4),
 (3, 'Introduction to Algorithms', 'Thomas H. Cormen', '9780262046305', 2022, 3, 3),
 (4, 'Database System Concepts', 'Abraham Silberschatz', '9780078022159', 2019, 2, 2),
 (5, 'Computer Networks', 'Andrew S. Tanenbaum', '9780132126953', 2010, 6, 6),
 (6, 'Artificial Intelligence', 'Stuart Russell', '9780134610993', 2020, 3, 3);
