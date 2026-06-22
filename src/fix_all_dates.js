const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Starting thorough date migration...');

db.serialize(() => {
    // 1. 取得所有資料
    db.all('SELECT id, date, type, price FROM oil_prices', [], (err, rows) => {
        if (err) {
            console.error('Migration failed during fetch:', err);
            process.exit(1);
        }

        console.log(`Found ${rows.length} rows to check.`);
        const updates = [];
        const duplicatesToRemove = [];
        const seen = new Map(); // key: YYYY-MM-DD + type

        rows.forEach(row => {
            // 解析日期 (支援 / 或 -)
            const parts = row.date.split(/[/-]/);
            if (parts.length === 3) {
                const y = parts[0];
                const m = parts[1].padStart(2, '0');
                const d = parts[2].padStart(2, '0');
                const newDate = `${y}-${m}-${d}`;
                const key = `${newDate}|${row.type}`;

                if (seen.has(key)) {
                    // 如果轉換後會造成重複，標記較舊的 id 刪除 (或目前的)
                    duplicatesToRemove.push(row.id);
                } else {
                    seen.set(key, true);
                    if (row.date !== newDate) {
                        updates.push({ id: row.id, newDate });
                    }
                }
            } else {
                console.warn(`Skipping invalid date format: ${row.date} (ID: ${row.id})`);
            }
        });

        console.log(`Plan: ${updates.length} updates, ${duplicatesToRemove.length} deletions due to duplicates.`);

        // 2. 執行更新與刪除
        db.serialize(() => {
            // 先刪除重複項以避免轉格式時觸發 UNIQUE constraint error
            if (duplicatesToRemove.length > 0) {
                const deleteStmt = db.prepare('DELETE FROM oil_prices WHERE id = ?');
                duplicatesToRemove.forEach(id => deleteStmt.run(id));
                deleteStmt.finalize();
                console.log(`Removed ${duplicatesToRemove.length} duplicates.`);
            }

            // 更新格式
            if (updates.length > 0) {
                const updateStmt = db.prepare('UPDATE oil_prices SET date = ? WHERE id = ?');
                updates.forEach(up => updateStmt.run(up.newDate, up.id));
                updateStmt.finalize();
                console.log(`Updated ${updates.length} row formats.`);
            }
        });

        // 3. 關閉資料庫
        setTimeout(() => {
            db.close();
            console.log('Date migration complete. All dates are now YYYY-MM-DD.');
        }, 1000);
    });
});
