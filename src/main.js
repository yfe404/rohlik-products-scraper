import { Actor } from 'apify';
import { CheerioCrawler, log } from 'crawlee';
import { parseStringPromise } from 'xml2js';

await Actor.init();

const input = await Actor.getInput();
const {
    sitemapUrl = 'https://www.rohlik.cz/sitemap_products.xml',
    maxProducts = 5,
    proxyConfiguration = { useApifyProxy: false }
} = input;

log.info('🚀 Starting Rohlik Products Scraper', { sitemapUrl, maxProducts });

log.info('📋 Loading sitemap URLs...');
const sitemapResponse = await fetch(sitemapUrl);
const sitemapXml = await sitemapResponse.text();
const sitemapData = await parseStringPromise(sitemapXml);

const sitemapUrls = sitemapData.urlset.url.map(entry => entry.loc[0]);
log.info(`✓ Found ${sitemapUrls.length} product URLs in sitemap`);

const urlsToScrape = maxProducts > 0 ? sitemapUrls.slice(0, maxProducts) : sitemapUrls;
log.info(`🎯 Will scrape ${urlsToScrape.length} products`);

const proxyConfig = await Actor.createProxyConfiguration(proxyConfiguration);
const requestQueue = await Actor.openRequestQueue();
for (const url of urlsToScrape) {
    await requestQueue.addRequest({ url });
}

const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
];

const crawler = new CheerioCrawler({
    requestQueue,
    proxyConfiguration: proxyConfig,
    maxConcurrency: 1,
    maxRequestsPerMinute: 10,
    minConcurrency: 1,
    maxRequestRetries: 10,
    requestHandlerTimeoutSecs: 60,
    
    preNavigationHooks: [
        async ({ request }, goToOptions) => {
            const userAgent = userAgents[Math.floor(Math.random() * userAgents.length)];
            goToOptions.headers = {
                'User-Agent': userAgent,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'cs-CZ,cs;q=0.9,en;q=0.8',
                'Accept-Encoding': 'gzip, deflate, br',
                'DNT': '1',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
            };
        },
    ],
    
    async requestHandler({ request, $, body }) {
        log.info(`📄 Scraping: ${request.url}`);
        
        const delay = 2000 + Math.random() * 2000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        const productId = request.url.match(/\/(\d+)-/)?.[1] || '';
        
        const title = $('title').text().trim() ||
                     $('meta[property="og:title"]').attr('content') || '';
        
        // FULL DESCRIPTION
        let description = '';
        const tabContent = $('.tabsContent').text().trim();
        const ckContent = $('.ckContent').text().trim();
        const formattedText = $('.formatted-text').text().trim();
        const productInfo = $('.productInfo').text().trim();
        
        description = ckContent || formattedText || tabContent || productInfo || 
                     $('[data-test="product-description"]').text().trim() ||
                     $('.product-description').text().trim() ||
                     '';
        
        if (!description) {
            $('p, div').each((i, elem) => {
                const text = $(elem).text().trim();
                if (text.length > 100 && !description) {
                    description = text;
                }
            });
        }
        
        description = description.replace(/\s+/g, ' ').trim();
        
        // Image
        let imageUrl = $('meta[property="og:image"]').attr('content') ||
                      $('link[rel="preload"][as="image"]').first().attr('href') ||
                      $('link[as="image"]').first().attr('href') || '';
        
        if (imageUrl && imageUrl.includes('rohlik-logo')) {
            imageUrl = '';
        }
        
        // Price
        let price = $('[data-test="product-price"]').first().text().trim() ||
                   $('.price').first().text().trim() ||
                   '';
        price = price.replace(/\s+/g, ' ').trim();
        
        // AVAILABILITY: DEFAULT TO "Check manually on site" 
        // Rohlik renders availability client-side, so Cheerio can't detect it reliably
        const availability = 'Check on site';
        
        log.info(`✓ ${title.substring(0, 50)} | ${price || 'N/A'} | Desc:${description.length}ch | Img:${imageUrl ? 'YES' : 'NO'} | ${availability}`);
        
        await Actor.pushData({
            url: request.url,
            productId,
            title,
            price,
            description,
            imageUrl,
            availability,
            scrapedAt: new Date().toISOString()
        });
    },
    
    failedRequestHandler({ request, error }) {
        log.error(`❌ Failed: ${request.url}: ${error.message}`);
    }
});

log.info('🏁 Starting crawler...');
await crawler.run();

log.info('🎉 Scraping finished!');
await Actor.exit();
