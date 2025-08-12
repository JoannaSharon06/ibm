const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
const app = express();
app.use(bodyParser.json());

const PORT = 3000;

// ===== Sample Data =====
let books = {
    "1111": { title: "The Alchemist", author: "Paulo Coelho", reviews: {} },
    "2222": { title: "Harry Potter", author: "J.K. Rowling", reviews: {} },
    "3333": { title: "Atomic Habits", author: "James Clear", reviews: {} }
};

let users = []; // { username, password }
let loggedInUsers = {}; // { username: true }

// ===== Helper: Auth Middleware =====
function isAuthenticated(req, res, next) {
    const { username } = req.body;
    if (loggedInUsers[username]) return next();
    return res.status(401).json({ message: "Unauthorized. Please log in." });
}

// ===== Task 1: Get all books =====
app.get("/books", (req, res) => {
    res.json(books);
});

// ===== Task 2: Get book by ISBN =====
app.get("/books/isbn/:isbn", (req, res) => {
    const book = books[req.params.isbn];
    if (book) return res.json(book);
    res.status(404).json({ message: "Book not found" });
});

// ===== Task 3: Get books by Author =====
app.get("/books/author/:author", (req, res) => {
    const result = Object.values(books).filter(b => b.author.toLowerCase() === req.params.author.toLowerCase());
    res.json(result);
});

// ===== Task 4: Get books by Title =====
app.get("/books/title/:title", (req, res) => {
    const result = Object.values(books).filter(b => b.title.toLowerCase() === req.params.title.toLowerCase());
    res.json(result);
});

// ===== Task 5: Get book review =====
app.get("/books/review/:isbn", (req, res) => {
    const book = books[req.params.isbn];
    if (book) return res.json(book.reviews);
    res.status(404).json({ message: "Book not found" });
});

// ===== Task 6: Register New User =====
app.post("/register", (req, res) => {
    const { username, password } = req.body;
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: "User already exists" });
    }
    users.push({ username, password });
    res.json({ message: "User registered successfully" });
});

// ===== Task 7: Login as Registered User =====
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        loggedInUsers[username] = true;
        return res.json({ message: "Login successful" });
    }
    res.status(401).json({ message: "Invalid credentials" });
});

// ===== Task 8: Add/Modify Review =====
app.post("/books/review/:isbn", isAuthenticated, (req, res) => {
    const { username, review } = req.body;
    const book = books[req.params.isbn];
    if (book) {
        book.reviews[username] = review;
        return res.json({ message: "Review added/modified", reviews: book.reviews });
    }
    res.status(404).json({ message: "Book not found" });
});

// ===== Task 9: Delete Review =====
app.delete("/books/review/:isbn", isAuthenticated, (req, res) => {
    const { username } = req.body;
    const book = books[req.params.isbn];
    if (book && book.reviews[username]) {
        delete book.reviews[username];
        return res.json({ message: "Review deleted" });
    }
    res.status(404).json({ message: "Review not found" });
});

// ===== Task 10: Get all books (Async Callback) =====
function getAllBooksCallback(callback) {
    axios.get(`http://localhost:${PORT}/books`)
        .then(response => callback(null, response.data))
        .catch(err => callback(err));
}

// ===== Task 11: Search by ISBN (Promises) =====
function searchByISBN(isbn) {
    return axios.get(`http://localhost:${PORT}/books/isbn/${isbn}`);
}

// ===== Task 12: Search by Author (Async/Await) =====
async function searchByAuthor(author) {
    const response = await axios.get(`http://localhost:${PORT}/books/author/${author}`);
    return response.data;
}

// ===== Task 13: Search by Title (Async/Await) =====
async function searchByTitle(title) {
    const response = await axios.get(`http://localhost:${PORT}/books/title/${title}`);
    return response.data;
}

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    // ===== Testing the methods after server starts =====
    // Task 10:
    getAllBooksCallback((err, data) => {
        if (err) console.error("Error fetching books:", err);
        else console.log("Task 10 (Callback) - All Books:", data);
    });

    // Task 11:
    searchByISBN("1111")
        .then(res => console.log("Task 11 (Promise) - Book by ISBN:", res.data))
        .catch(err => console.error(err.message));

    // Task 12:
    (async () => {
        console.log("Task 12 (Async/Await) - Books by Author:", await searchByAuthor("Paulo Coelho"));
    })();

    // Task 13:
    (async () => {
        console.log("Task 13 (Async/Await) - Books by Title:", await searchByTitle("Harry Potter"));
    })();
});
