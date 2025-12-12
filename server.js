// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const fetch = require("node-fetch"); // Needed for Sheets API

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// ===============================
// HOME PAGE
// ===============================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ===============================
// CONTACT FORM
// ===============================
app.post('/send-message', (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Save to text file
        const logEntry = `\n[${new Date().toLocaleString()}] ${name} <${email}>: ${message}`;
        fs.appendFileSync('messages.txt', logEntry);

        res.json({
            success: true,
            message: 'Thank you! Your message has been received.'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// ===============================
// ADMIN PAGE
// ===============================
app.get('/admin', (req, res) => {
    try {
        if (fs.existsSync('messages.txt')) {
            const messages = fs.readFileSync('messages.txt', 'utf8');
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Messages</title>
                    <style>
                        body { font-family: Arial; padding: 20px; }
                        pre { background: #f5f5f5; padding: 15px; }
                    </style>
                </head>
                <body>
                    <h1>All Messages</h1>
                    <pre>${messages}</pre>
                    <a href="/">← Back to Website</a>
                </body>
                </html>
            `);
        } else {
            res.send("<h2>No messages yet</h2>");
        }
    } catch {
        res.send("Error reading messages file.");
    }
});

// ===============================
// OTHER PAGES
// ===============================
app.get('/contact.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

app.get('/about.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'about.html'));
});

// ===============================
// GOOGLE SHEETS → ARTICLES API
// ===============================
const { getArticles } = require('./articles.js');

app.get('/api/articles', async (req, res) => {
    const articles = await getArticles();
    res.json(articles);
});

// ===============================
// 404 FALLBACK
// ===============================
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`📧 Contact form available`);
    console.log(`👑 Admin: http://localhost:${PORT}/admin`);
});
