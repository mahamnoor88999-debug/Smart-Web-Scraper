
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { scrapeBooks, scrapeBookDetails, scrapeWebsite } = require('./scraper');

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('Smart Web Scraper Server is Running!');
});

// Test route
app.get('/test', (req, res) => {
    res.json({
        message: 'Backend is working successfully!'
    });
});

// OLD FUNCTION: Scrape books
app.get('/scrape', async (req, res) => {
    console.log('Book scraping request received!');

    try {
        const books = await scrapeBooks();

        console.log('Books found:', books.length);

        res.json({
            success: true,
            totalBooks: books.length,
            data: books
        });

    } catch (error) {
        console.error('Book Scraping Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to scrape books',
            error: error.message
        });
    }
});
// GET DETAILS OF A CLICKED BOOK
app.post('/book-details', async (req, res) => {
    try {
        const { productUrl } = req.body;

        if (!productUrl) {
            return res.status(400).json({
                success: false,
                message: 'Book URL is required.'
            });
        }

        const book = await scrapeBookDetails(productUrl);

        res.json({
            success: true,
            data: book
        });

    } catch (error) {
        console.error('Book Details Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to load book details.'
        });
    }
});

// NEW FUNCTION: Scrape any website
app.post('/scrape-website', async (req, res) => {
    console.log('Custom website scraping request received!');

    try {
        const { url } = req.body;

        if (!url || typeof url !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Please enter a website URL.'
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(url);
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid website URL.'
            });
        }

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: 'Only HTTP and HTTPS websites are supported.'
            });
        }

        const result = await scrapeWebsite(parsedUrl.href);

        res.json({
            success: true,
            website: result.website,
            title: result.title,
            totalItems: result.data.length,
            data: result.data
        });

    } catch (error) {
        console.error('Website Scraping Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to scrape this website. It may block automated requests.',
            error: error.message
        });
    }
});

// OLD FUNCTION: AI Chatbot
app.post('/chat', async (req, res) => {
    try {
        const { question, books } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                message: 'Gemini API key is missing.'
            });
        }

        if (!question || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a question.'
            });
        }

        if (!Array.isArray(books) || books.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please scrape the books first.'
            });
        }

        const { GoogleGenAI } = await import('@google/genai');

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const bookInformation = books.map(book => ({
            title: book.title,
            price: book.price,
            availability: book.availability,
            rating: book.rating
        }));

        const prompt = `
You are a helpful AI Assistant.

You can answer two types of questions:

1. Questions about the scraped books:
- Use the provided book information.
- Give accurate book titles, prices, ratings, and availability.
- Never invent book information.
- If requested book information is missing, say so.

2. General knowledge questions:
- Answer using your general knowledge.
- Explain concepts in simple and clear language.
- Do not say that information must be available in the book collection.

Book Information:
${JSON.stringify(bookInformation, null, 2)}

User Question:
${question}
`;

        const response = await ai.interactions.create(
            {
                model: 'gemini-3.5-flash-lite',
                input: prompt
            },
            {
                timeout_ms: 30000
            }
        );

        res.json({
            success: true,
            answer: response.output_text
        });

    } catch (error) {
        console.error('Chatbot Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to get AI response.',
            error: error.message
        });
    }
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
