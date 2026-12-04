# Smart Web Scraper & AI Book Assistant

## Project Overview

Smart Web Scraper is a JavaScript-based web application that collects
book information from [Books to Scrape](https://books.toscrape.com/) and
displays it in an organized interface. It also includes an AI-powered
chatbot that can answer questions about the scraped books and general
knowledge questions.

## Features

-   Scrapes book information from Books to Scrape.
-   Extracts book titles, prices, availability, ratings, and image URLs.
-   Displays the scraped books in the frontend.
-   Includes an AI chatbot powered by Google's Gemini API.
-   Answers questions about the scraped book collection.
-   Answers general knowledge questions.
-   Checks that books have been scraped before answering book-related
    questions.

## Technologies Used

-   HTML
-   CSS
-   JavaScript
-   Node.js
-   Express.js
-   Axios
-   Cheerio
-   CORS
-   dotenv
-   Google GenAI JavaScript SDK (Gemini API)

## Project Structure

``` text
Smart-Web-Scraper/
├── backend/
│   ├── server.js
│   └── scraper.js
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env
├── package.json
├── package-lock.json
└── README.md
```

## Setup and Installation

1.  Install [Node.js](https://nodejs.org/) if it is not already
    installed.
2.  Open the project folder in Visual Studio Code.
3.  Open a terminal in the project root folder.
4.  Install the project dependencies:

``` bash
npm install
```

5.  Create a `.env` file in the main project folder (the same folder as
    `package.json`).
6.  Add your Gemini API key to the `.env` file:

``` text
GEMINI_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your own API key. Do not share the key
or upload the `.env` file publicly.

## Running the Application

### Start the backend

From the main project folder, run:

``` bash
node backend/server.js
```

The backend server should run at:

``` text
http://localhost:5000
```

Keep this terminal open while using the application.

### Open the frontend

Open `frontend/index.html` using the Live Server extension in Visual
Studio Code, if installed. Keep the backend server running while using
the frontend.

## How to Use

1.  Open the application in your browser.
2.  Click the button to scrape books.
3.  Wait for the book information and images to load.
4.  Ask the AI Book Assistant questions about the scraped books, such
    as:
    -   Which book is the cheapest?
    -   Which books are in stock?
    -   Which book has the highest rating?
5.  You can also ask general knowledge questions, such as:
    -   What is artificial intelligence?
    -   Explain machine learning in simple words.

## Notes

-   An internet connection is required to retrieve website data and use
    the Gemini API.
-   A valid Gemini API key is required for chatbot responses.
-   The `.env` file contains a private API key and should not be
    included in a public upload or shared submission.
-   The website being scraped is used here for educational practice.

## Author

Student project --- Web Systems and Techniques, BS (IT), Bahria
University Islamabad Campus.
