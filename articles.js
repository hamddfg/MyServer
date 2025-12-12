require('dotenv').config();
const fetch = require("node-fetch");

async function getArticles() {
    try {
        const SHEET_ID = process.env.GOOGLE_SHEET_ID;
        const API_KEY = process.env.GOOGLE_API_KEY;

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/Articles!A:E?key=${API_KEY}`;

        const response = await fetch(url);
        const data = await response.json();

        if (!data.values) return [];

        const rows = data.values.slice(1); // Skip header row

        return rows.map((row, index) => ({
            id: index + 1,
            title: row[0] || "No Title",
            excerpt: row[1] || "",
            category: row[2] || "general",
            date: row[3] || new Date().toISOString().split("T")[0],
            icon: row[4] || "fas fa-file-alt"
        }));

    } catch (error) {
        console.error("❌ Sheets Error:", error);
        return [];
    }
}

module.exports = { getArticles };
