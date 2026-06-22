let priceChart = null;

document.addEventListener('DOMContentLoaded', () => {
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

        if (!date || !price) {
            alert('請填寫完整資訊');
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
        const data = await res.json();
        updateUI(data);
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

function updateUI(records) {
    updateTable(records);
    updateChart(records);
}

function updateTable(records) {
    const tbody = document.querySelector('#price-table tbody');
    tbody.innerHTML = '';

    // 已經保證 records 中的 date 是 YYYY-MM-DD 格式，直接反向排序
    const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

    sorted.forEach(r => {
        const tr = document.createElement('tr');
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
    
    // 確保日期排序與取得唯一日期 (records 已經是 YYYY-MM-DD)
    const dates = [...new Set(records.map(r => r.date))].sort();
    
    // 準備資料集
    const datasets = [];
    const types = ['92無鉛汽油', '95無鉛汽油'];
    const colors = {
        '92無鉛汽油': '#88a2b1',
        '95無鉛汽油': '#9a6f66'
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
                backgroundColor: colors[type] + '33',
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
