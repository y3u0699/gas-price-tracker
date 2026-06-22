const axios = require('axios');
const cheerio = require('cheerio');
const { db } = require('./database');

const SCRAPE_URL = 'https://vipmbr.cpc.com.tw/mbwebs/ShowHistoryPrice_oil.aspx';

async function scrapeOilPrices() {
    try {
        console.log('Fetching oil prices from CPC website...');
        const { data } = await axios.get(SCRAPE_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        const $ = cheerio.load(data);
        const rows = $('table tr'); // 調整選取器

        if (rows.length === 0) {
            console.warn('No rows found in CPC table. The website structure might have changed.');
            return;
        }

        const prices = [];
        
        rows.each((i, row) => {
            const cols = $(row).find('td');
            if (cols.length >= 3) {
                const rawDate = $(cols[0]).text().trim(); // YYYY/M/D
                
                // 檢查並標準化日期格式為 YYYY-MM-DD
                const parts = rawDate.split('/');
                if (parts.length !== 3) return;
                
                const y = parts[0];
                const m = parts[1].padStart(2, '0');
                const d = parts[2].padStart(2, '0');
                const date = `${y}-${m}-${d}`;

                const price92 = parseFloat($(cols[1]).text().trim());
                const price95 = parseFloat($(cols[2]).text().trim());

                if (!isNaN(price92)) {
                    prices.push({ date, type: '92無鉛汽油', price: price92 });
                }
                if (!isNaN(price95)) {
                    prices.push({ date, type: '95無鉛汽油', price: price95 });
                }
            }
        });

        console.log(`Parsed ${prices.length} price records. Saving to database...`);

        const insertStmt = db.prepare('INSERT OR IGNORE INTO oil_prices (date, type, price) VALUES (?, ?, ?)');
        
        db.serialize(() => {
            prices.forEach(p => {
                insertStmt.run(p.date, p.type, p.price);
            });
            insertStmt.finalize();
            console.log('Oil price records updated.');
        });

    } catch (error) {
        console.error('Scraping error:', error.message);
    }
}

module.exports = { scrapeOilPrices };
