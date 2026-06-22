let priceChart = null;
let allRecords = [];

document.addEventListener('DOMContentLoaded', () => {
    // 預設顯示最近一年的資料
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    const format = d => d.toISOString().split('T')[0];
    document.getElementById('start-date').value = format(oneYearAgo);
    document.getElementById('end-date').value = format(today);
    
    fetchPrices();

    // 查詢按鈕點擊
    document.getElementById('btn-search').addEventListener('click', () => {
        fetchPrices();
    });

    // 彈窗邏輯
    const modal = document.getElementById('add-modal');
    document.getElementById('open-modal').addEventListener('click', () => {
        modal.style.display = 'flex';
    });

    document.getElementById('close-modal').addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // 表單提交
    document.getElementById('submit-form').addEventListener('click', async () => {
        const rawDate = document.getElementById('add-date').value;
        const parts = rawDate.split('-');
        const date = `${parts[0]}/${parts[1]}/${parts[2]}`;
        const type = document.querySelector('input[name="oil-type"]:checked').value;
        const price = parseFloat(document.getElementById('add-price').value);

        // 基本驗證
        if (!rawDate || !price || price <= 0) {
            alert('請填寫完整資訊');
            return;
        }

        // 年份驗證：必須是4位數且在合理範圍內
        const yearCheck = parseInt(parts[0]);
        if (isNaN(yearCheck) || parts[0].length !== 4 || yearCheck < 2000 || yearCheck > 2099) {
            alert('請輸入正確的年份格式（2000～2099）');
            return;
        }

        try {
            const res = await fetch('/api/prices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date, type, price })
            });

            const data = await res.json();
            if (res.ok) {
                alert('新增成功！');
                modal.style.display = 'none';
                document.getElementById('add-form').reset();
                fetchPrices(); // 刷新
            } else {
                alert('錯誤：' + data.error);
            }
        } catch (error) {
            alert('伺服器連線失敗');
        }
    });
});

async function fetchPrices() {
    const type = document.getElementById('filter-type').value;
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;

    let url = `/api/prices?type=${encodeURIComponent(type)}`;
    if (startDate) url += `&startDate=${startDate}`;
    if (endDate) url += `&endDate=${endDate}`;

    try {
        const res = await fetch(url);
        allRecords = await res.json();
        updateUI();
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

function updateUI() {
    updateTable();
    updateChart(allRecords); // 圖表始終顯示全部目前的篩選結果
}

function updateTable() {
    const tbody = document.querySelector('#price-table tbody');
    tbody.innerHTML = '';

    // 依日期反向排序
    const sorted = [...allRecords].sort((a, b) => b.date.localeCompare(a.date));

    sorted.forEach(r => {
        const tr = document.createElement('tr');
        // 根據油品設定背景色
        if (r.type === '92無鉛汽油') tr.classList.add('row-92');
        if (r.type === '95無鉛汽油') tr.classList.add('row-95');
        tr.innerHTML = `
            <td>${r.date}</td>
            <td>${r.type}</td>
            <td>${r.price.toFixed(1)}</td>
        `;
        tbody.appendChild(tr);
    });
}

function updateChart(records) {
    const ctx = document.getElementById('priceChart').getContext('2d');

    // 確保日期排序與取得唯一日期
    const dates = [...new Set(records.map(r => r.date))].sort();

    // 準備資料集
    const datasets = [];
    const types = ['92無鉛汽油', '95無鉛汽油'];
   const colors = {
    '92無鉛汽油': '#A5D1C1',
    '95無鉛汽油': '#FF875F'
};

    types.forEach(type => {
        const typeData = records.filter(r => r.type === type);
        if (typeData.length > 0) {
            datasets.push({
                label: type,
                data: dates.map(d => {
                    const found = typeData.find(r => r.date === d);
                    return found ? found.price : null;
                }),
                borderColor: colors[type],
                backgroundColor: colors[type],
                borderWidth: 3, // 加粗線條
                pointRadius: 4,
                pointBackgroundColor: colors[type],
                fill: false,
                tension: 0.1
            });
        }
    });

    if (priceChart) {
        priceChart.destroy();
    }

    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: datasets
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: { display: true, text: '價格 (元/公升)' }
                }
            }
        }
    });
}