## Context

當前缺少一個整合中油歷史油價與個人記錄的輕量化工具。本專案將建立一個單頁應用程式 (SPA) 風格的網頁，後端使用 Node.js 環境，前端則維持原生技術棧以追求極簡。

## Goals / Non-Goals

**Goals:**
- 提供完整的歷史油價抓取機制。
- 視覺化呈現 92 與 95 無鉛汽油的價格波動。
- 支援使用者手動輸入特定日期的價格。
- 確保 UI 符合指定配色方案並具備響應式設計。

**Non-Goals:**
- 不支援使用者帳號系統（全域共用資料庫）。
- 不支援除 92/95 以外的其他油品。
- 不使用任何前端框架（如 React/Vue）。

## Decisions

### 1. 資料庫選擇：SQLite
- **方案**: 使用 `sqlite3` 庫操作 `database.sqlite`。
- **理由**: 本專案為小型應用，SQLite 的單檔案特性極大簡化了部署與備份流程，且足以應付油價記錄的查詢效能。
- **Table Schema**:
  ```sql
  CREATE TABLE oil_prices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    type TEXT NOT NULL, -- '92', '95'
    price REAL NOT NULL,
    UNIQUE(date, type)
  );
  ```

### 2. 前端架構：Vanilla JS + Chart.js
- **方案**: 單一 `index.html` 搭配 `style.css` (CSS Variables) 與 `app.js` (Fetch API + DOM Manipulation)。
- **理由**: 符合使用者對「不使用框架」的需求，減少構建工具（Webpack/Vite）的開銷。

### 3. 色彩與樣式 (CSS Variables)
- **配色定義**:
  - `--color-text-primary`: #32302b
  - `--color-text-secondary`: #756864
  - `--color-accent-blue`: #88a2b1
  - `--color-accent-brown`: #9a6f66
  - `--color-bg`: #dce0e1

### 4. 爬蟲策略
- **工具**: `axios` 取得 HTML，`cheerio` 解析 DOM。
- **目標**: https://vipmbr.cpc.com.tw/mbwebs/ShowHistoryPrice_oil.aspx
- **執行時機**: 伺服器啟動時檢查是否需要補齊資料，並提供 API 供前端手動觸發更新（選配）。

## Risks / Trade-offs

- **[Risk] 目標網頁 HTML 結構變更** → **[Mitigation]** 在爬蟲代碼中加入強健的 DOM 尋找邏輯，若解析失敗則回傳 JSON 錯誤並記錄 Log，不中斷伺服器。
- **[Trade-off] 無前端框架** → **[Mitigation]** 手動管理所有 DOM 狀態（如 Modal 開關、表格更新），需注意代碼組織。
