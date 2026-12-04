
const scrapeBtn = document.getElementById('scrapeBtn');

const booksContainer = document.getElementById('booksContainer');
const bookCount = document.getElementById('bookCount');
const status = document.getElementById('status');

// Book details elements
const bookDetails = document.getElementById('bookDetails');
const bookDetailsContent = document.getElementById('bookDetailsContent');
const backToBooks = document.getElementById('backToBooks');
const booksSection = document.getElementById('booksSection');

// Website scraper elements
const customUrl = document.getElementById('customUrl');
const scrapeWebsiteBtn = document.getElementById('scrapeWebsiteBtn');
const websiteStatus = document.getElementById('websiteStatus');
const websiteContainer = document.getElementById('websiteContainer');
const websiteTitle = document.getElementById('websiteTitle');
const websiteCount = document.getElementById('websiteCount');

// Chatbot elements
const chatMessages = document.getElementById('chatMessages');
const userQuestion = document.getElementById('userQuestion');
const sendBtn = document.getElementById('sendBtn');

let scrapedBooks = [];


// ======================================
// OLD FEATURE: SCRAPE BOOKS
// ======================================

scrapeBtn.addEventListener('click', async function () {
    try {
        status.textContent = 'Scraping books... Please wait.';
        scrapeBtn.disabled = true;

        const response = await fetch('http://localhost:5000/scrape');
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to fetch books');
        }

        scrapedBooks = result.data;

        booksContainer.innerHTML = '';
        bookDetails.style.display = 'none';
        booksSection.style.display = 'block';

        bookCount.textContent = `${result.totalBooks} Books Found`;

        result.data.forEach(function (book) {
            const bookCard = document.createElement('div');
            bookCard.classList.add('book-card');
            bookCard.style.cursor = 'pointer';

            const image = document.createElement('img');
            image.src = book.image;
            image.alt = book.title;
            image.classList.add('book-image');

            image.onerror = function () {
                image.style.display = 'none';
            };

            const title = document.createElement('h3');
            title.textContent = book.title;

            const price = document.createElement('p');
            price.classList.add('book-price');
            price.textContent = book.price;

            const availability = document.createElement('p');
            availability.textContent = 'Availability: ' + book.availability;

            const rating = document.createElement('p');
            rating.textContent = 'Rating: ' + book.rating;

            const clickMessage = document.createElement('p');
            clickMessage.textContent = 'Click to view book details';

            bookCard.append(
                image,
                title,
                price,
                availability,
                rating,
                clickMessage
            );

            bookCard.addEventListener('click', function () {
                showBookDetails(book);
            });

            booksContainer.appendChild(bookCard);
        });

        status.textContent = 'Books scraped successfully!';

    } catch (error) {
        status.textContent = 'Error: ' + error.message;
        console.error('Frontend Error:', error);

    } finally {
        scrapeBtn.disabled = false;
    }
});


// ======================================
// SHOW BOOK DETAILS
// ======================================

async function showBookDetails(book) {
    try {
        booksSection.style.display = 'none';
        bookDetails.style.display = 'block';

        bookDetailsContent.innerHTML = '<p>Loading book details...</p>';

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        const response = await fetch('http://localhost:5000/book-details', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productUrl: book.productUrl
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to load book details.');
        }

        const details = result.data;

        bookDetailsContent.innerHTML = '';

        const detailsCard = document.createElement('div');
        detailsCard.classList.add('book-details-card');

        const image = document.createElement('img');
        image.src = details.image || book.image;
        image.alt = details.title;
        image.classList.add('book-details-image');

        image.onerror = function () {
            image.style.display = 'none';
        };

        const information = document.createElement('div');
        information.classList.add('book-details-information');

        const title = document.createElement('h2');
        title.textContent = details.title;

        const price = document.createElement('h3');
        price.textContent = 'Price: ' + details.price;

        const availability = document.createElement('p');
        availability.textContent = 'Availability: ' + details.availability;

        const rating = document.createElement('p');
        rating.textContent = 'Rating: ' + details.rating + ' Stars';

        const descriptionHeading = document.createElement('h3');
        descriptionHeading.textContent = 'Book Description';

        const description = document.createElement('p');
        description.textContent = details.description;

        information.append(
            title,
            price,
            availability,
            rating,
            descriptionHeading,
            description
        );

        detailsCard.append(image, information);
        bookDetailsContent.appendChild(detailsCard);

    } catch (error) {
        bookDetailsContent.textContent = 'Error: ' + error.message;
        console.error('Book Details Error:', error);
    }
}


// ======================================
// BACK TO BOOK COLLECTION
// ======================================

backToBooks.addEventListener('click', function () {
    bookDetails.style.display = 'none';
    booksSection.style.display = 'block';

    window.scrollTo({
        top: booksSection.offsetTop,
        behavior: 'smooth'
    });
});


// ======================================
// SCRAPE ANY WEBSITE
// ======================================

scrapeWebsiteBtn.addEventListener('click', async function () {
    const url = customUrl.value.trim();

    if (!url) {
        websiteStatus.textContent = 'Please enter a website URL.';
        return;
    }

    try {
        const parsedUrl = new URL(url);

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new Error('Please enter a valid HTTP or HTTPS URL.');
        }

        websiteStatus.textContent = 'Scraping website... Please wait.';
        scrapeWebsiteBtn.disabled = true;

        websiteContainer.innerHTML = '';
        websiteTitle.textContent = 'Website Results';
        websiteCount.textContent = 'Loading...';

        const response = await fetch('http://localhost:5000/scrape-website', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                url: parsedUrl.href
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to scrape website.');
        }

        const items = result.data || [];

        websiteTitle.textContent = result.title || result.website;
        websiteCount.textContent = `${items.length} Items Found`;

        websiteContainer.innerHTML = '';

        if (items.length === 0) {
            websiteContainer.textContent =
                'No readable information was found on this website.';
        } else {

            items.forEach(function (item) {

                const itemCard = document.createElement('div');
                itemCard.classList.add('book-card');

                // DISPLAY COMPLETE BOOK CARD
                if (item.type === 'book') {

                    const image = document.createElement('img');
                    image.src = item.image;
                    image.alt = item.title;
                    image.classList.add('book-image');

                    image.onerror = function () {
                        image.style.display = 'none';
                    };

                    const title = document.createElement('h3');
                    title.textContent = item.title;

                    const price = document.createElement('p');
                    price.classList.add('book-price');
                    price.textContent = item.price;

                    const availability = document.createElement('p');
                    availability.textContent =
                        'Availability: ' + item.availability;

                    const rating = document.createElement('p');
                    rating.textContent = 'Rating: ' + item.rating;

                    itemCard.append(
                        image,
                        title,
                        price,
                        availability,
                        rating
                    );

                }

                // DISPLAY NORMAL WEBSITE IMAGES
                else if (item.type === 'img' && item.image) {

                    const image = document.createElement('img');

                    image.src = item.image;
                    image.alt = item.text || 'Website Image';
                    image.classList.add('book-image');
                    image.loading = 'lazy';

                    image.onerror = function () {
                        image.style.display = 'none';
                    };

                    itemCard.appendChild(image);

                    if (item.text && item.text !== 'Website Image') {
                        const description = document.createElement('p');
                        description.textContent = item.text;
                        itemCard.appendChild(description);
                    }

                }

                // DISPLAY NORMAL WEBSITE TEXT
                else {

                    const content = document.createElement('p');
                    content.textContent = item.text || '';

                    itemCard.appendChild(content);
                }

                websiteContainer.appendChild(itemCard);
            });
        }

        websiteStatus.textContent = 'Website scraped successfully!';

    } catch (error) {
        websiteStatus.textContent = 'Error: ' + error.message;
        websiteCount.textContent = '0 Items Found';

        console.error('Website Scraping Error:', error);

    } finally {
        scrapeWebsiteBtn.disabled = false;
    }
});


// ======================================
// AI CHATBOT
// ======================================

async function sendMessage() {
    const question = userQuestion.value.trim();

    if (!question) {
        return;
    }

    if (scrapedBooks.length === 0) {
        addMessage(
            'Please scrape the books first before asking questions.',
            'bot-message'
        );
        return;
    }

    addMessage(question, 'user-message');
    userQuestion.value = '';
    sendBtn.disabled = true;

    const loadingMessage = addMessage('Thinking...', 'bot-message');

    try {
        const response = await fetch('http://localhost:5000/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                question: question,
                books: scrapedBooks
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to get AI response');
        }

        loadingMessage.textContent = result.answer;

    } catch (error) {
        loadingMessage.textContent = 'Error: ' + error.message;
        console.error('Chatbot Error:', error);

    } finally {
        sendBtn.disabled = false;
        userQuestion.focus();
    }
}


// ======================================
// DISPLAY CHAT MESSAGES
// ======================================

function addMessage(message, className) {
    const messageDiv = document.createElement('div');

    messageDiv.classList.add(className);
    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageDiv;
}


// SEND BUTTON
sendBtn.addEventListener('click', sendMessage);


// PRESS ENTER TO SEND MESSAGE
userQuestion.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
});
