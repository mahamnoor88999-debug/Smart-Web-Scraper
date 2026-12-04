
const axios = require('axios');
const cheerio = require('cheerio');

// OLD FUNCTION: Scrape Books
async function scrapeBooks() {
    try {
        const url = 'https://books.toscrape.com/';
        const response = await axios.get(url);
        const $ = cheerio.load(response.data);

        const books = [];

        $('article.product_pod').each((index, element) => {
            const title = $(element).find('h3 a').attr('title');
            const price = $(element).find('.price_color').text().trim();
            const availability = $(element).find('.availability').text().trim();

            const ratingClass = $(element).find('.star-rating').attr('class') || '';
            const rating = ratingClass.replace('star-rating ', '');

            const image = $(element).find('.image_container img').attr('src');
            const imageUrl = image ? new URL(image, url).href : '';

            const bookLink = $(element).find('h3 a').attr('href');
            const productUrl = bookLink ? new URL(bookLink, url).href : '';

            books.push({
                title,
                price,
                availability,
                rating,
                image: imageUrl,
                productUrl
            });
        });

        console.log('Books found:', books.length);
        return books;

    } catch (error) {
        console.error('Scraping Error:', error.message);
        throw error;
    }
}


// NEW FUNCTION: Get Details of One Book
async function scrapeBookDetails(productUrl) {
    try {
        const parsedUrl = new URL(productUrl);

        if (
            parsedUrl.protocol !== 'https:' ||
            parsedUrl.hostname !== 'books.toscrape.com'
        ) {
            throw new Error('Invalid book URL.');
        }

        const response = await axios.get(parsedUrl.href);
        const $ = cheerio.load(response.data);

        const title = $('div.product_main h1').text().trim();
        const price = $('p.price_color').text().trim();
        const availability = $('p.instock.availability').text().trim();

        const ratingClass = $('div.product_main .star-rating').attr('class') || '';
        const rating = ratingClass.replace('star-rating ', '');

        const imagePath = $('.thumbnail img').attr('src');
        const image = imagePath ? new URL(imagePath, parsedUrl.href).href : '';

        const description = $('#product_description')
            .next('p')
            .text()
            .trim() || 'No description available for this book.';

        return {
            title,
            price,
            availability,
            rating,
            image,
            description
        };

    } catch (error) {
        console.error('Book Details Error:', error.message);
        throw error;
    }
}


// NEW FUNCTION: Scrape Any Website
async function scrapeWebsite(url) {
    try {
        const parsedUrl = new URL(url);

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new Error('Only HTTP and HTTPS websites are supported.');
        }

        const response = await axios.get(parsedUrl.href, {
            timeout: 15000,
            maxRedirects: 5,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; SmartWebScraper/1.0)'
            }
        });

        const $ = cheerio.load(response.data);

        // SPECIAL HANDLING FOR BOOKS TO SCRAPE
        if (parsedUrl.hostname === 'books.toscrape.com') {
            const books = [];

            $('article.product_pod').each((index, element) => {
                const book = $(element);

                const title = book.find('h3 a').attr('title') || 'Unknown Title';
                const price = book.find('.price_color').text().trim();
                const availability = book.find('.availability').text().trim();

                const ratingClass = book.find('.star-rating').attr('class') || '';
                const rating = ratingClass.replace('star-rating ', '');

                const imagePath = book.find('.image_container img').attr('src');
                const image = imagePath
                    ? new URL(imagePath, parsedUrl.href).href
                    : '';

                const linkPath = book.find('h3 a').attr('href');
                const productUrl = linkPath
                    ? new URL(linkPath, parsedUrl.href).href
                    : '';

                books.push({
                    type: 'book',
                    title,
                    price,
                    availability,
                    rating,
                    image,
                    productUrl
                });
            });

            console.log('Website books found:', books.length);

            return {
                website: parsedUrl.hostname,
                title: $('title').text().trim(),
                data: books
            };
        }

        // GENERAL WEBSITE SCRAPER
        $('script, style, nav, footer, header, noscript, iframe').remove();

        const websiteData = [];

        $('h1, h2, h3, p, a, li, img').each((index, element) => {
            if (element.tagName === 'img') {
                let image =
                    $(element).attr('src') ||
                    $(element).attr('data-src') ||
                    $(element).attr('data-original') ||
                    $(element).attr('data-lazy-src') ||
                    $(element).attr('data-lazy') ||
                    $(element).attr('data-image') ||
                    $(element).attr('data-original-src') ||
                    $(element).attr('data-url');

                if (!image) {
                    const srcset = $(element).attr('srcset');

                    if (srcset) {
                        image = srcset.split(',')
                            .pop()
                            .trim()
                            .split(/\s+/)[0];
                    }
                }

                if (!image) {
                    const source = $(element).closest('picture').find('source').first();
                    const sourceSrcset = source.attr('srcset');

                    if (sourceSrcset) {
                        image = sourceSrcset.split(',')
                            .pop()
                            .trim()
                            .split(/\s+/)[0];
                    }
                }

                if (image) {
                    try {
                        const imageUrl = new URL(image, parsedUrl.href);

                        if (['http:', 'https:'].includes(imageUrl.protocol)) {
                            websiteData.push({
                                type: 'img',
                                text: $(element).attr('alt') || 'Website Image',
                                image: imageUrl.href
                            });
                        }
                    } catch (error) {
                        console.log('Invalid image URL skipped.');
                    }
                }

                return;
            }

            const text = $(element).text().trim();

            if (text.length > 20) {
                websiteData.push({
                    type: element.tagName,
                    text: text.substring(0, 500),
                    link: element.tagName === 'a'
                        ? $(element).attr('href') || ''
                        : ''
                });
            }
        });

        console.log('Website items found:', websiteData.length);

        return {
            website: parsedUrl.hostname,
            title: $('title').text().trim(),
            data: websiteData.slice(0, 100)
        };

    } catch (error) {
        console.error('Website Scraping Error:', error.message);
        throw error;
    }
}


// EXPORT ALL THREE FUNCTIONS
module.exports = {
    scrapeBooks,
    scrapeBookDetails,
    scrapeWebsite
};
