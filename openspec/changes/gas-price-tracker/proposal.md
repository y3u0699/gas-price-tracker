## Why

提供一個簡潔的平台「油價資訊觀測站」，讓使用者能即時查詢 92 與 95 無鉛汽油的歷史價格趨勢，並手動記錄價格資訊，協助使用者決定最佳的加油時機。

## What Changes

- 建立 Express.js 後端伺服器與 SQLite 資料庫。
- 實作基於 axios 與 cheerio 的自動化爬蟲，抓取中油歷史油價資料。
- 開發原生 HTML/CSS/JS 前端介面，不依賴框架。
- 整合 Chart.js 顯示價格走勢圖。
- 實作資料篩選（油品、日期區間）與手動新增功能的彈窗介面。

## Capabilities

### New Capabilities
- `price-scraper`: 從中油官方網站自動抓取 92、95 無鉛汽油的歷史價格資料。
- `data-management`: 使用 SQLite 管理油價資料，支援手動新增與存算分離。
- `dashboard-ui`: 展示油價走勢圖（Chart.js）與歷史數據清單，支援多樣化篩選條件。
- `entry-ui`: 提供懸浮按鈕觸發的互動式彈窗，供使用者手動輸入特定日期的價格資訊。

### Modified Capabilities
<!-- None -->

## Impact

- **後端**: 新增 `server.js` 處理 API 請求（GET/POST）與爬蟲任務。
- **資料庫**: 建立 `database.sqlite` 與對應的 schema 定義。
- **前端**: 單一 HTML 頁面搭配 `style.css` 與 `app.js`，引入 Font Awesome 與 Chart.js CDN。
- **相依性**: 加入 `express`, `sqlite3`, `axios`, `cheerio` 等套件。
