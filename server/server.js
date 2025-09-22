// Import necessary packages
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config(); // Loads environment variables from a .env file

// Initialize the Express app
const app = express();
const PORT = process.env.PORT || 5001;

// --- Middleware ---
app.use(cors()); // Allow our React app to talk to this server
app.use(express.json()); // Allow the server to understand JSON formatted requests

// --- API Endpoint ---
app.post('/api/predict', async (req, res) => {
    const { scenario } = req.body;

    if (!scenario) {
        return res.status(400).json({ error: 'Scenario is required.' });
    }

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    if (!GEMINI_API_KEY) {
        return res.status(500).json({ error: 'API key is not configured on the server.' });
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${GEMINI_API_KEY}`;

    const prompt = `
        You are a "Prediction Maker AI". 
        Analyze the following scenario and generate ALL possible outcomes.
        Scenario: ${scenario}
        Provide:
        - Multiple possible outcomes (short-term, mid-term, long-term).
        - Each outcome should have reasoning and a probability score (0–100%).
        - Probabilities across outcomes should sum to ~100%.
        - Add a final summary insight highlighting the most likely outcome.
        - Format the output in clean HTML for a light theme. Use TailwindCSS classes.
    `;

    const payload = {
        contents: [{ parts: [{ text: prompt }] }]
    };

    try {
        const response = await axios.post(apiUrl, payload);
        const predictionHtml = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "<p>No response received.</p>";
        res.json({ prediction: predictionHtml });
    } catch (error) {
        console.error('Error calling Gemini API:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to fetch prediction from Gemini API.' });
    }
});

// --- Start the server ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
