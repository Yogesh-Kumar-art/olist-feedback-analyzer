
let mainData = [];
let goldFiles = {};
let charts = [];

const fileInput = document.getElementById("dataFiles");
const loadButton = document.getElementById("loadButton");
const statusText = document.getElementById("status");

loadButton.addEventListener("click", loadFiles);

async function loadFiles() {
    const files = Array.from(fileInput.files);

    if (files.length === 0) {
        statusText.textContent = "Please select your CSV files.";
        return;
    }

    mainData = [];
    goldFiles = {};

    for (const file of files) {
        const name = file.name.toLowerCase();

        const result = await new Promise(resolve => {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: result => resolve(result.data)
            });
        });

        if (name === "review_analysis_for_powerbi.csv") {
            mainData = result;
        }

        if (/gold_v[1-4]\.csv/.test(name)) {
            const version = name.match(/gold_v([1-4])\.csv/)[1];
            goldFiles[version] = result;
        }
    }

    if (mainData.length === 0) {
        statusText.textContent =
            "Main file missing: review_analysis_for_powerbi.csv";
        return;
    }

    statusText.textContent =
        `Loaded ${mainData.length} reviews successfully.`;

    renderDashboard();
}

function countBy(data, field) {
    const counts = {};

    data.forEach(row => {
        const value = row[field] || "Unknown";
        counts[value] = (counts[value] || 0) + 1;
    });

    return counts;
}

function percentage(a, b) {
    return b ? ((a / b) * 100).toFixed(1) : "0.0";
}

function isFollowup(value) {
    return ["1", "true", "yes"].includes(
        String(value).toLowerCase()
    );
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderDashboard() {
    renderOverview();
    renderComplaints();
    renderTrust();
}

function renderOverview() {
    const total = mainData.length;

    const negative = mainData.filter(
        r => r.sentiment === "negative"
    ).length;

    const positive = mainData.filter(
        r => r.sentiment === "positive"
    ).length;

    const neutral = mainData.filter(
        r => r.sentiment === "neutral"
    ).length;

    const followup = mainData.filter(
        r => isFollowup(r.needs_followup)
    ).length;

    document.getElementById("overviewContent").innerHTML = `
        <div class="kpi-grid">
            <div class="kpi"><h3>Total Reviews</h3><strong>${total}</strong></div>
            <div class="kpi"><h3>Negative Reviews</h3><strong>${negative}</strong></div>
            <div class="kpi"><h3>Negative Share</h3><strong>${percentage(negative,total)}%</strong></div>
            <div class="kpi"><h3>Need Follow-up</h3><strong>${followup}</strong></div>
        </div>

        <div class="panel">
            <h3>Sentiment Distribution</h3>
            <canvas id="sentimentChart"></canvas>
        </div>

        <div class="panel">
            <h3>Monthly Review Trend</h3>
            <canvas id="monthlyChart"></canvas>
        </div>

        <p>Positive: ${positive} | Neutral: ${neutral} | Negative: ${negative}</p>
        <p class="note">Results represent the analysed sample of ${total} reviews, not the entire marketplace.</p>
    `;

    const sentimentCounts = countBy(mainData, "sentiment");

    createChart("sentimentChart", {
        type: "doughnut",
        data: {
            labels: ["Negative", "Neutral", "Positive"],
            datasets: [{
                data: [
                    sentimentCounts.negative || 0,
                    sentimentCounts.neutral || 0,
                    sentimentCounts.positive || 0
                ]
            }]
        }
    });

    const months = {};

    mainData.forEach(row => {
        const month = row.review_month || "Unknown";
        if (!months[month]) months[month] = { total: 0, negative: 0 };
        months[month].total++;
        if (row.sentiment === "negative") months[month].negative++;
    });

    const sortedMonths = Object.keys(months).sort();

    createChart("monthlyChart", {
        type: "line",
        data: {
            labels: sortedMonths,
            datasets: [{
                label: "Negative reviews (%)",
                data: sortedMonths.map(m =>
                    Number(percentage(months[m].negative, months[m].total))
                )
            }]
        }
    });
}

function renderComplaints() {
    const negativeRows = mainData.filter(
        r => r.sentiment === "negative"
    );

    const categories = countBy(negativeRows, "primary_category");

    const bars = Object.entries(categories)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => `
            <div class="bar-row">
                <span>${safe(name)}</span>
                <strong>${count}</strong>
            </div>
        `).join("");

    const examples = negativeRows.slice(0, 15).map(row => `
        <tr>
            <td>${safe(row.primary_category)}</td>
            <td>${safe(row.key_issue)}</td>
            <td>${safe(row.review_comment_message)}</td>
            <td>${safe(row.product_category)}</td>
        </tr>
    `).join("");

    document.getElementById("complaintsContent").innerHTML = `
        <div class="panel">
            <h3>What Unhappy Customers Complain About</h3>
            ${bars || "No negative reviews found."}
        </div>

        <div class="panel">
            <h3>Negative Review Examples</h3>
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>AI Summary</th>
                            <th>Original Review</th>
                            <th>Product</th>
                        </tr>
                    </thead>
                    <tbody>${examples}</tbody>
                </table>
            </div>
        </div>
    `;
}

function renderTrust() {
    const versions = ["1", "2", "3", "4"];

    const accuracyRows = versions.map(version => {
        const rows = goldFiles[version] || [];

        if (!rows.length) {
            return `<tr><td>v${version}</td><td>File not loaded</td><td>File not loaded</td><td>—</td></tr>`;
        }

        let sentimentCorrect = 0;
        let categoryCorrect = 0;
        let failed = 0;

        rows.forEach(row => {
            const predictedSentiment = String(row.sentiment || "").trim().toLowerCase();
            const predictedCategory = String(row.primary_category || "").trim().toLowerCase();

            if (predictedSentiment === "error" || predictedCategory === "error") {
                failed++;
            }

            if (predictedSentiment === String(row.gold_sentiment || "").trim().toLowerCase()) {
                sentimentCorrect++;
            }

            if (predictedCategory === String(row.gold_category || "").trim().toLowerCase()) {
                categoryCorrect++;
            }
        });

        return `
            <tr>
                <td>v${version}</td>
                <td>${percentage(sentimentCorrect, rows.length)}%</td>
                <td>${percentage(categoryCorrect, rows.length)}%</td>
                <td>${failed}</td>
            </tr>
        `;
    }).join("");

    const stars = {};

    mainData.forEach(row => {
        const score = row.review_score;
        const sentiment = row.sentiment;

        if (!stars[score]) stars[score] = {};
        stars[score][sentiment] = (stars[score][sentiment] || 0) + 1;
    });

    const matrixRows = Object.keys(stars).sort((a, b) => Number(a) - Number(b))
        .map(score => `
            <tr>
                <td>${safe(score)} stars</td>
                <td>${stars[score].negative || 0}</td>
                <td>${stars[score].neutral || 0}</td>
                <td>${stars[score].positive || 0}</td>
            </tr>
        `).join("");

    const deliveryGroups = {
        "Delivered late": [],
        "On time or early": [],
        "No delivery date": []
    };

    mainData.forEach(row => {
        const days = Number(row.days_late);

        if (row.days_late === "" || row.days_late == null || !Number.isFinite(days)) {
            deliveryGroups["No delivery date"].push(row);
        } else if (days > 0) {
            deliveryGroups["Delivered late"].push(row);
        } else {
            deliveryGroups["On time or early"].push(row);
        }
    });

    const deliveryRows = Object.entries(deliveryGroups).map(([label, rows]) => {
        const delayLabels = rows.filter(
            r => r.primary_category === "delivery_delay"
        ).length;

        return `
            <tr>
                <td>${label}</td>
                <td>${rows.length}</td>
                <td>${percentage(delayLabels, rows.length)}%</td>
            </tr>
        `;
    }).join("");

    document.getElementById("trustContent").innerHTML = `
        <div class="panel">
            <h3>Accuracy Against Hand-Labelled Reviews</h3>
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Prompt</th>
                            <th>Sentiment Accuracy</th>
                            <th>Category Accuracy</th>
                            <th>Failed Rows</th>
                        </tr>
                    </thead>
                    <tbody>${accuracyRows}</tbody>
                </table>
            </div>
            <p class="note">Accuracy is calculated against your 50 manually labelled reviews for each prompt version. Failed predictions count as incorrect.</p>
        </div>

        <div class="panel">
            <h3>Star Rating Versus AI Sentiment</h3>
            <table class="data-table">
                <thead><tr><th>Rating</th><th>Negative</th><th>Neutral</th><th>Positive</th></tr></thead>
                <tbody>${matrixRows}</tbody>
            </table>
        </div>

        <div class="panel">
            <h3>Delivery Status Check</h3>
            <table class="data-table">
                <thead><tr><th>Actual Delivery Status</th><th>Reviews</th><th>AI Labelled Delivery Delay</th></tr></thead>
                <tbody>${deliveryRows}</tbody>
            </table>
        </div>
    `;
}

function createChart(id, config) {
    const canvas = document.getElementById(id);
    if (!canvas) return;

    const chart = new Chart(canvas, {
        ...config,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            ...config.options
        }
    });

    charts.push(chart);
}

document.querySelectorAll(".tab").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(tab =>
            tab.classList.remove("active")
        );

        document.querySelectorAll(".page").forEach(page =>
            page.classList.remove("active")
        );

        button.classList.add("active");
        document.getElementById(button.dataset.page).classList.add("active");
    });
});
