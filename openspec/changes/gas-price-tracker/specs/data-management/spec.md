## ADDED Requirements

### Requirement: 使用 SQLite 進行資料持久化
系統必須使用 SQLite 資料庫儲存油價資訊，包含日期、油品種類（92/95）與價格。

#### Scenario: 資料成功存入
- **WHEN** 爬蟲或使用者新增一筆油價資料時
- **THEN** 該筆資料正確寫入 `database.sqlite` 中

### Requirement: 油價重複檢查
系統在儲存油價時，必須根據日期與油品種類檢查是否已存在，避免重複記錄。

#### Scenario: 避免重複日期資料
- **WHEN** 嘗試新增一筆已存在於資料庫（相同日期且相同油品）的資料時
- **THEN** 系統跳過該筆資料或更新現有資料，不產生重複列
