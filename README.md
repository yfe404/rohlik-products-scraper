# Rohlik Products Scraper (POC)

A proof-of-concept Apify Actor that scrapes product information from Rohlik.cz using their sitemap.

## Features

- 🗺️ Loads products from Rohlik.cz sitemap
- 🚀 Fast scraping using CheerioCrawler
- 📊 Extracts key product information
- 🎯 Configurable limit for testing (default: 5 products)
- 🔄 Built-in proxy support

## Input Configuration

- **Sitemap URL**: The URL of the products sitemap (default: `https://www.rohlik.cz/sitemap_products.xml`)
- **Max Products**: Number of products to scrape for testing (default: 5)
- **Proxy Configuration**: Optional proxy settings

## Output

Each product in the dataset contains:
- `url` - Product page URL
- `title` - Product name
- `price` - Product price
- `availability` - Stock status
- `description` - Product description
- `productId` - Extracted product ID
- `scrapedAt` - Timestamp of scraping

## Usage

### Local Development

```bash
# Install dependencies
npm install

# Run locally
npm start
```

### On Apify Platform

1. Push the actor: `apify push`
2. Run it from the Apify Console

## Technical Details

- Uses Crawlee's Sitemap utility to efficiently load sitemap
- CheerioCrawler for fast, lightweight scraping
- Handles compressed sitemaps and sitemap indexes automatically
- Multiple CSS selector fallbacks for robust data extraction

## Notes

This is a POC version limited to a small number of products. For production use:
- Remove or increase `maxProducts` limit
- Adjust `maxConcurrency` for better performance
- Add more sophisticated error handling
- Fine-tune selectors based on actual page structure
