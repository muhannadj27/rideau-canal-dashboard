// Charts
let iceChart, tempChart, snowChart;
 
const LOCATION_COLORS = {
    "Dow's Lake": { line: "#2b6cb0", bg: "rgba(43,108,176,0.1)" },
    "Fifth Avenue": { line: "#e53e3e", bg: "rgba(229,62,62,0.1)" },
    "NAC": { line: "#38a169", bg: "rgba(56,161,105,0.1)" },
};
 
// Initialize charts
function initCharts() {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { position: "bottom" } },
        scales: {
            x: { ticks: { maxTicksLimit: 8, font: { size: 10 } } },
            y: { beginAtZero: false },
        },
    };
 
    iceChart = new Chart(document.getElementById("iceChart"), {
        type: "line",
        data: { labels: [], datasets: [] },
        options: { ...defaultOptions },
    });
 
    tempChart = new Chart(document.getElementById("tempChart"), {
        type: "line",
        data: { labels: [], datasets: [] },
        options: { ...defaultOptions },
    });
 
    snowChart = new Chart(document.getElementById("snowChart"), {
        type: "line",
        data: { labels: [], datasets: [] },
        options: { ...defaultOptions },
    });
}
 
// Fetch and display latest data
async function fetchLatest() {
    try {
        const res = await fetch("/api/latest");
        const data = await res.json();
        renderCards(data);
    } catch (err) {
        console.error("Error fetching latest:", err);
    }
}
 
// Fetch and display system status
async function fetchStatus() {
    try {
        const res = await fetch("/api/status");
        const data = await res.json();
 
        const badge = document.getElementById("overall-status");
        badge.textContent = data.overall;
        badge.className = "status-badge " + data.overall.toLowerCase();
 
        const updated = document.getElementById("last-updated");
        updated.textContent = "Last updated: " + new Date(data.lastUpdated).toLocaleTimeString();
    } catch (err) {
        console.error("Error fetching status:", err);
    }
}
 
// Fetch and update charts
async function fetchHistory() {
    try {
        const res = await fetch("/api/history");
        const data = await res.json();
        updateCharts(data);
    } catch (err) {
        console.error("Error fetching history:", err);
    }
}
 
// Render location cards
function renderCards(locations) {
    const container = document.getElementById("location-cards");
 
    if (!locations || locations.length === 0) {
        container.innerHTML = '<div class="loading">No data available yet. Make sure the sensor simulator and Stream Analytics are running.</div>';
        return;
    }
 
    container.innerHTML = locations
        .map((loc) => {
            const status = (loc.safetystatus || "unknown").toLowerCase();
            const time = new Date(loc.windowend).toLocaleTimeString();
            return `
            <div class="location-card ${status}">
                <div class="card-header">
                    <h3>${loc.location}</h3>
                    <span class="card-badge ${status}">${loc.safetystatus || "Unknown"}</span>
                </div>
                <div class="card-metrics">
                    <div class="metric">
                        <div class="metric-label">Avg Ice Thickness</div>
                        <div class="metric-value">${Number(loc.avgicethickness).toFixed(1)} cm</div>
                        <div class="metric-range">Min: ${Number(loc.minicethickness).toFixed(1)} / Max: ${Number(loc.maxicethickness).toFixed(1)}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Avg Surface Temp</div>
                        <div class="metric-value">${Number(loc.avgsurfacetemperature).toFixed(1)} °C</div>
                        <div class="metric-range">Min: ${Number(loc.minsurfacetemperature).toFixed(1)} / Max: ${Number(loc.maxsurfacetemperature).toFixed(1)}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Max Snow</div>
                        <div class="metric-value">${Number(loc.maxsnowaccumulation).toFixed(1)} cm</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Avg External Temp</div>
                        <div class="metric-value">${Number(loc.avgexternaltemperature).toFixed(1)} °C</div>
                    </div>
                </div>
                <div class="card-footer">Readings: ${loc.readingcount} | Window: ${time}</div>
            </div>
        `;
        })
        .join("");
}
 
// Update charts with historical data
function updateCharts(data) {
    if (!data || data.length === 0) return;
 
    // Group data by location
    const grouped = {};
    for (const doc of data) {
        if (!grouped[doc.location]) grouped[doc.location] = [];
        grouped[doc.location].push(doc);
    }
 
    // Get unique timestamps for labels
    const allTimes = [...new Set(data.map((d) => d.windowend))].sort();
    const labels = allTimes.map((t) => new Date(t).toLocaleTimeString());
 
    // Build datasets for each chart
    const iceDatasets = [];
    const tempDatasets = [];
    const snowDatasets = [];
 
    for (const [location, docs] of Object.entries(grouped)) {
        const colors = LOCATION_COLORS[location] || { line: "#999", bg: "rgba(153,153,153,0.1)" };
        const timeMap = {};
        docs.forEach((d) => (timeMap[d.windowend] = d));
 
        iceDatasets.push({
            label: location,
            data: allTimes.map((t) => (timeMap[t] ? timeMap[t].avgicethickness : null)),
            borderColor: colors.line,
            backgroundColor: colors.bg,
            tension: 0.3,
            fill: true,
        });
 
        tempDatasets.push({
            label: location,
            data: allTimes.map((t) => (timeMap[t] ? timeMap[t].avgsurfacetemperature : null)),
            borderColor: colors.line,
            backgroundColor: colors.bg,
            tension: 0.3,
            fill: true,
        });
 
        snowDatasets.push({
            label: location,
            data: allTimes.map((t) => (timeMap[t] ? timeMap[t].maxsnowaccumulation : null)),
            borderColor: colors.line,
            backgroundColor: colors.bg,
            tension: 0.3,
            fill: true,
        });
    }
 
    iceChart.data = { labels, datasets: iceDatasets };
    iceChart.update();
 
    tempChart.data = { labels, datasets: tempDatasets };
    tempChart.update();
 
    snowChart.data = { labels, datasets: snowDatasets };
    snowChart.update();
}
 
// Refresh everything
async function refreshAll() {
    await Promise.all([fetchLatest(), fetchStatus(), fetchHistory()]);
}
 
// Initialize
initCharts();
refreshAll();
 
// Auto-refresh every 30 seconds
setInterval(refreshAll, 30000);