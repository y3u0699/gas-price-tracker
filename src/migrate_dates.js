const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

db.serialize(() => {
    db.all('SELECT id, date FROM oil_prices', [], (err, rows) => {
        if (err) {
            console.error(err);
            process.exit(1);
        }
        
        console.log(`Migrating ${rows.length} rows...`);
        let count = 0;
        
        rows.forEach(row => {
            const parts = row.date.split(/[/-]/);
            if (parts.length === 3) {
                const y = parts[0];
                const m = parts[1].padStart(2, '0');
                const d = parts[2].padStart(2, '0');
                const newDate = `${y}-${m}-${d}`;
                
                db.run('UPDATE oil_prices SET date = ? WHERE id = ?', [newDate, row.id], (err) => {
                    if (err) console.error(`Error updating id ${row.id}:`, err);
                });
                count++;
            }
        });
        
        console.log(`Successfully queued ${count} updates. Close the script after finishing.`);
        setTimeout(() => {
            db.close();
            console.log('Migration complete.');
        }, 2000);
    });
});
