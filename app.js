const API_BASE = 'https://api.coingecko.com/api/v3';
let coinsData = [];

async function fetchData() {
  const btn = document.getElementById('refreshBtn');
  btn.classList.add('spinning');

  try {
    const resp = await fetch(`${API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    coinsData = await resp.json();
    renderTable(coinsData);
    updateStats();
    updateTime();
  } catch (e) {
    document.getElementById('cryptoBody').innerHTML =
      `<tr><td colspan="7" class="loading">Ошибка загрузки: ${e.message}</td></tr>`;
  } finally {
    setTimeout(() => btn.classList.remove('spinning'), 600);
  }
}

function renderTable(data) {
  const tbody = document.getElementById('cryptoBody');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="loading">Ничего не найдено</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map((coin, i) => {
    const change = coin.price_change_percentage_24h;
    const changeClass = change >= 0 ? 'change-positive' : 'change-negative';
    const priceClass = change >= 0 ? 'price-up' : 'price-down';
    const changeFormatted = (change ?? 0).toFixed(2);
    const changeSign = change >= 0 ? '+' : '';

    return `<tr>
      <td class="col-rank">${i + 1}</td>
      <td class="col-name">
        <div class="coin-info">
          <img class="coin-icon" src="${coin.image}" alt="${coin.symbol}" loading="lazy" onerror="this.style.display='none'">
          <span>${coin.name}</span>
          <span class="coin-symbol">${coin.symbol.toUpperCase()}</span>
        </div>
      </td>
      <td class="col-price ${priceClass}">${formatPrice(coin.current_price)}</td>
      <td class="col-change ${changeClass}">${changeSign}${changeFormatted}%</td>
      <td class="col-cap">${formatLarge(coin.market_cap)}</td>
      <td class="col-volume">${formatLarge(coin.total_volume)}</td>
      <td class="col-supply">${formatSupply(coin.circulating_supply)} ${coin.symbol.toUpperCase()}</td>
    </tr>`;
  }).join('');
}

function updateStats() {
  if (!coinsData.length) return;

  const totalMcap = coinsData.reduce((s, c) => s + (c.market_cap || 0), 0);
  const totalVol = coinsData.reduce((s, c) => s + (c.total_volume || 0), 0);
  const btc = coinsData.find(c => c.symbol === 'btc');
  const btcDominance = btc && totalMcap ? ((btc.market_cap / totalMcap) * 100).toFixed(1) : '—';

  document.getElementById('totalMcap').textContent = formatLarge(totalMcap);
  document.getElementById('totalVolume').textContent = formatLarge(totalVol);
  document.getElementById('btcDominance').textContent = btcDominance !== '—' ? `${btcDominance}%` : '—';
}

function updateTime() {
  const now = new Date();
  const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  document.getElementById('updateTime').textContent = `🔄 ${time}`;
}

function filterCoins() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  if (!query) {
    renderTable(coinsData);
    return;
  }
  const filtered = coinsData.filter(c =>
    c.name.toLowerCase().includes(query) ||
    c.symbol.toLowerCase().includes(query)
  );
  renderTable(filtered);
}

function formatPrice(price) {
  if (price == null) return '—';
  if (price >= 1) return '$' + price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (price >= 0.01) return '$' + price.toFixed(4);
  return '$' + price.toFixed(6);
}

function formatLarge(num) {
  if (num == null) return '—';
  if (num >= 1e12) return '$' + (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return '$' + (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return '$' + (num / 1e6).toFixed(2) + 'M';
  return '$' + num.toLocaleString('en-US');
}

function formatSupply(num) {
  if (num == null) return '—';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  return num.toLocaleString('en-US');
}

fetchData();
setInterval(fetchData, 30000);