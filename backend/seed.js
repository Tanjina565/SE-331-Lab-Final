
require('dotenv').config();

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seedDatabase() {

    // Database connection
    const db = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    console.log("Database Connected!");

    // Sample Users
    const users = [
        {
            name: "Library Admin",
            email: "admin@gmail.com",
            password: "Admin1234",
            role: "admin"
        },
        {
            name: "Tanvir",
            email: "tanvir@gmail.com",
            password: "Tanvir1234",
            role: "member"
        },
        {
            name: "Rahim",
            email: "rahim@gmail.com",
            password: "Rahim1234",
            role: "member"
        },
        {
            name: "Karim",
            email: "karim@gmail.com",
            password: "Karim1234",
            role: "member"
        }
    ];

    // Insert Users
    for (const user of users) {

        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [user.email]
        );

        if (existing.length === 0) {

            const hashedPassword = await bcrypt.hash(
                user.password, 10
            );

            await db.execute(
                `INSERT INTO users
                (name, email, password, role)
                VALUES (?, ?, ?, ?)`,
                [
                    user.name,
                    user.email,
                    hashedPassword,
                    user.role
                ]
            );

            console.log(user.email + " added!");

        } else {
            console.log(user.email + " already exists!");
        }
    }

    // Sample Books
    const books = [
        {
            title: "Java Programming",
            author: "Herbert Schildt",
            isbn: "9780135166307",
            total: 5
        },
        {
            title: "Clean Code",
            author: "Robert C. Martin",
            isbn: "9780132350884",
            total: 4
        },
        {
            title: "Python Basics",
            author: "John Smith",
            isbn: "9781234567897",
            total: 3
        },
        {
            title: "Database Systems",
            author: "Raghu Ramakrishnan",
            isbn: "9780072465631",
            total: 6
        }
    ];

    // Insert Books
    for (const book of books) {

        const [existing] = await db.execute(
            "SELECT id FROM books WHERE isbn = ?",
            [book.isbn]
        );

        if (existing.length === 0) {

            await db.execute(
                `INSERT INTO books
                (title, author, isbn, total_copies, available_copies)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    book.title,
                    book.author,
                    book.isbn,
                    book.total,
                    book.total
                ]
            );

            console.log(book.title + " added!");

        } else {
            console.log(book.title + " already exists!");
        }
    }

    console.log("Sample Data Inserted Successfully!");

    await db.end();
}

seedDatabase().catch(error => {
    console.error("Seed Error:", error);
    process.exitCode = 1;
});

