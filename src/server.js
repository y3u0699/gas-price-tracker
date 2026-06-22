const express = require('express');
const path = require('path');
const cors = require('cors');
const { db, initDb } = require('./database');
const { scrapeOilPrices } = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// 1. 查詢油價 API
app.get('/api/prices', (req, res) => {
    const { type, startDate, endDate } = req.query;
    let query = 'SELECT * FROM oil_prices WHERE 1=1';
    const params = [];

    if (type && type !== '全部') {
        query += ' AND type = ?';
        params.push(type);
    }
    if (startDate) {
        query += ' AND date >= ?';
        params.push(startDate);
    }
    if (endDate) {
        query += ' AND date <= ?';
        params.push(endDate);
    }

    query += ' ORDER BY date ASC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 2. 新增油價 API
app.post('/api/prices', (req, res) => {
    let { date, type, price } = req.body;

    if (!date || !type || isNaN(price) || price <= 0) {
        return res.status(400).json({ error: '無效的輸入欄位' });
    }

    // 確保日期格式為 YYYY-MM-DD
    const parts = date.split(/[/-]/);
    if (parts.length === 3) {
        const y = parts[0];
        const m = parts[1].padStart(2, '0');
        const d = parts[2].padStart(2, '0');
        date = `${y}-${m}-${d}`;
    }

    const query = 'INSERT INTO oil_prices (date, type, price) VALUES (?, ?, ?)';
    db.run(query, [date, type, price], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: '該日期與油品種類的資料已存在' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, success: true });
    });
});

// 初始化並啟動
initDb().then(() => {
    // 啟動時自動爬取一次
    scrapeOilPrices();
    
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
});
