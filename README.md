# Rohlik Products Scraper

A production-ready Apify Actor that scrapes product information from Rohlik.cz using their sitemap.

## Features

- 🗺️ Loads products from Rohlik.cz sitemap (~26,000 products)
- 🚀 Fast scraping using CheerioCrawler
- 📊 Extracts complete product information including full descriptions
- 🎯 Configurable limits for testing or full scraping
- 🔄 Built-in retry logic (10 retries per request)
- ⚡ Optimized rate limiting (10 requests/minute) - no proxy needed

## Input Configuration

- **Sitemap URL**: The URL of the products sitemap (default: `https://www.rohlik.cz/sitemap_products.xml`)
- **Max Products**: Number of products to scrape (default: 5 for testing, set to 0 for unlimited)
- **Proxy Configuration**: Optional proxy settings (not required - disabled by default)

## Output

Each product in the dataset contains:
- `url` - Product page URL
- `productId` - Unique product identifier
- `title` - Product name
- `price` - Product price in CZK
- `description` - Full product description (not truncated)
- `imageUrl` - High-quality product image URL
- `availability` - Stock status (Note: rendered client-side, manual verification recommended)
- `scrapedAt` - ISO timestamp of when data was scraped

## Performance Settings

The scraper is configured with:
- **Rate limit**: 10 requests per minute (prevents rate limiting without proxy)
- **Retries**: 10 attempts per failed request
- **Delay**: 2-4 seconds between requests
- **Concurrency**: 1 (single request at a time)

These settings ensure reliable scraping without proxies.

## Usage

### Local Development

```bash
# Install dependencies
npm install

# Run locally with default settings (5 products)
npm start
```

### On Apify Platform

1. Push the actor: `apify push`
2. Run from Apify Console with desired configuration
3. For full scrape: set `maxProducts` to `0`

### Example Input

```json
{
  "sitemapUrl": "https://www.rohlik.cz/sitemap_products.xml",
  "maxProducts": 0,
  "proxyConfiguration": {
    "useApifyProxy": false
  }
}
```

## Technical Details

- Uses `xml2js` for efficient sitemap parsing
- CheerioCrawler for lightweight, fast HTML parsing
- Extracts full descriptions from page content (not meta tags)
- Multiple CSS selector fallbacks for robust data extraction
- Rotating user agents for better request distribution
- Browser-like headers to avoid detection

## Data Quality

✅ **Title**: Extracted from `<title>` and meta tags  
✅ **Description**: Full text from page content (3,000+ characters typical)  
✅ **Price**: Current price in Czech Koruna  
✅ **Images**: High-resolution CDN URLs  
✅ **Product ID**: Parsed from URL structure  

## Notes

- The scraper extracts ~26,000 products from Rohlik.cz
- Full scrape takes approximately 43 hours at 10 req/min (configurable)
- Increase `maxRequestsPerMinute` if you use proxies for faster scraping
- Availability detection may require manual verification as it's client-side rendered

## Cost Estimation (Apify Platform)

For a full scrape of 26,000 products:
- Runtime: ~43 hours at 10 req/min
- Compute units: ~43 CU (at 1 CU/hour)
- Without proxy costs (proxy disabled by default)

Reduce costs by:
- Scraping only needed categories
- Using `maxProducts` limit
- Scheduling incremental updates
