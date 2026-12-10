require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { currentUser } = require("./middleware/currentUser");
const booksRouter = require("./routes/books");

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(currentUser);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/books", booksRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error." });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
