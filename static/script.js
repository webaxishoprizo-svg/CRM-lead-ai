let globalLeads = [];

document.addEventListener("DOMContentLoaded", () => {
    const uploadBtn = document.getElementById("upload-btn");
    const fileInput = document.getElementById("csv-upload");

    if (uploadBtn && fileInput) {
        uploadBtn.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", (e) => {
            if (e.target.files.length > 0) {
                performUpload(e.target.files[0]);
            }
        });
    }

    document.getElementById("export-excel-btn").addEventListener("click", () => {
        exportToExcel(globalLeads);
    });

    // Navigation Logic
    const viewLeads = document.getElementById("view-leads");
    const viewContacts = document.getElementById("view-contacts");
    const viewAnalytics = document.getElementById("view-analytics");

    const navLeads = document.getElementById("nav-leads");
    const navContacts = document.getElementById("nav-contacts");
    const navAnalytics = document.getElementById("nav-analytics");

    if (navLeads && navContacts && navAnalytics) {
        navLeads.addEventListener("click", (e) => {
            e.preventDefault();
            viewLeads.style.display = "block";
            viewContacts.style.display = "none";
            viewAnalytics.style.display = "none";
            navLeads.classList.add("active");
            navContacts.classList.remove("active");
            navAnalytics.classList.remove("active");
        });

        navContacts.addEventListener("click", (e) => {
            e.preventDefault();
            viewLeads.style.display = "none";
            viewContacts.style.display = "block";
            viewAnalytics.style.display = "none";
            navLeads.classList.remove("active");
            navContacts.classList.add("active");
            navAnalytics.classList.remove("active");
            renderContacts(globalLeads);
        });

        navAnalytics.addEventListener("click", (e) => {
            e.preventDefault();
            viewLeads.style.display = "none";
            viewContacts.style.display = "none";
            viewAnalytics.style.display = "block";
            navLeads.classList.remove("active");
            navContacts.classList.remove("active");
            navAnalytics.classList.add("active");
        });
    }

    // Search & Filter Logic
    const searchInput = document.getElementById("global-search");
    const filterBtns = document.querySelectorAll(".filter-btn");

    if (searchInput) {
        searchInput.addEventListener("input", () => updateDashboardView());
    }

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            updateDashboardView();
        });
    });
});

function updateDashboardView() {
    const searchVal = document.getElementById("global-search").value.toLowerCase();
    const activeFilter = document.querySelector(".filter-btn.active").dataset.filter;

    let filtered = [...globalLeads];

    // Priority Filter
    if (activeFilter === "hot") {
        filtered = filtered.filter(l => parseFloat(l.AI_Lead_Score) >= 60);
    } else if (activeFilter === "warm") {
        filtered = filtered.filter(l => parseFloat(l.AI_Lead_Score) >= 30 && parseFloat(l.AI_Lead_Score) < 60);
    } else if (activeFilter === "cold") {
        filtered = filtered.filter(l => parseFloat(l.AI_Lead_Score) < 30);
    } else if (activeFilter === "all") {
        // Sort by priority order: Hot -> Warm -> Cold
        filtered.sort((a, b) => parseFloat(b.AI_Lead_Score) - parseFloat(a.AI_Lead_Score));
    }

    // Search Filter
    if (searchVal) {
        filtered = filtered.filter(l => 
            l.company_name.toLowerCase().includes(searchVal) ||
            l.industry.toLowerCase().includes(searchVal) ||
            l.job_title.toLowerCase().includes(searchVal) ||
            l.AI_Priority.toLowerCase().includes(searchVal) ||
            l.email.toLowerCase().includes(searchVal)
        );
    }

    renderTable(filtered);
    renderCharts(filtered); // Update charts dynamically with the search/filter
}

async function performUpload(file) {
    const uploadBtn = document.getElementById("upload-btn");
    const originalText = uploadBtn.innerHTML;

    uploadBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Scoring Leads...";
    uploadBtn.disabled = true;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || "Prediction failed");
        }

        const leads = await response.json();
        globalLeads = leads;

        // Reset UI State
        const searchInput = document.getElementById("global-search");
        if (searchInput) searchInput.value = "";
        
        const filterBtns = document.querySelectorAll(".filter-btn");
        filterBtns.forEach(btn => {
            btn.classList.remove("active");
            if (btn.dataset.filter === "all") btn.classList.add("active");
        });

        renderTable(leads);
        updateKPIs(leads);
        renderCharts(leads);

        document.getElementById("export-excel-btn").style.display = "flex";

    } catch (error) {
        console.error("Error during upload:", error);
        alert("Upload failed: " + error.message);
    } finally {
        uploadBtn.innerHTML = originalText;
        uploadBtn.disabled = false;
    }
}

function renderTable(leads) {
    const tbody = document.getElementById("table-body");
    tbody.innerHTML = "";

    leads.forEach((lead, index) => {
        const score = parseFloat(lead.AI_Lead_Score);
        let badgeClass = "cold";
        if (score >= 60) {
            badgeClass = "hot";
        } else if (score >= 30) {
            badgeClass = "warm";
        }

        const dealSize = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(lead.estimated_deal_size || 0);
        const demoIcon = lead.demo_requested ? "<i class='bx bx-check-circle' style='color: var(--hot-color)'></i>" : "<i class='bx bx-minus' style='color: var(--text-secondary)'></i>";

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><span class="score-badge" style="color: var(--${badgeClass}-color)">${score.toFixed(1)}</span></td>
            <td><span class="priority-badge ${badgeClass}">${lead.AI_Priority.split('(')[0].trim()}</span></td>
            <td style="color: var(--text-primary); font-size: 13px;">${lead.email}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.mobile_number}</td>
            <td style="font-weight: 500">${lead.company_name}</td>
            <td style="color: var(--text-secondary)">${lead.industry}</td>
            <td style="color: var(--text-secondary)">${lead.country}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.job_title}</td>
            <td style="font-weight: 600; text-align: center;">${lead.website_visits}</td>
            <td style="color: var(--text-secondary); text-align: center;">${lead.pages_viewed}</td>
            <td style="text-align: center;">${demoIcon}</td>
            <td style="font-weight: 600; text-align: center;">${lead.num_touchpoints}</td>
            <td style="font-family: monospace; font-size: 14px;">${dealSize}</td>
            <td><button class="btn-action">Review</button></td>
        `;

        tr.style.opacity = "0";
        tr.style.transform = "translateY(10px)";
        tr.style.transition = "all 0.4s ease";
        tbody.appendChild(tr);

        setTimeout(() => {
            tr.style.opacity = "1";
            tr.style.transform = "translateY(0)";
        }, index * 20);
    });
}

function updateKPIs(leads) {
    let hot = 0, warm = 0, cold = 0;
    leads.forEach(lead => {
        const score = parseFloat(lead.AI_Lead_Score);
        if (score >= 60) hot++;
        else if (score >= 30) warm++;
        else cold++;
    });
    animateValue(document.getElementById("hot-count"), 0, hot, 1000);
    animateValue(document.getElementById("warm-count"), 0, warm, 1000);
    animateValue(document.getElementById("cold-count"), 0, cold, 1000);
}

function renderContacts(leads) {
    const container = document.getElementById("contacts-container");
    container.innerHTML = "";

    const hotLeads = leads.filter(lead => parseFloat(lead.AI_Lead_Score) >= 60);
    hotLeads.sort((a, b) => parseFloat(b.AI_Lead_Score) - parseFloat(a.AI_Lead_Score));

    hotLeads.forEach((lead, index) => {
        const card = document.createElement("div");
        card.className = "contact-card glass";
        card.innerHTML = `
            <div class="contact-header">
                <div>
                    <h3 class="contact-company">${lead.company_name}</h3>
                    <p class="contact-name">${lead.industry} | ${lead.job_title}</p>
                </div>
                <div class="contact-score">${parseFloat(lead.AI_Lead_Score).toFixed(1)} AI</div>
            </div>
            <div class="contact-details">
                <div class="contact-detail-row"><i class='bx bx-envelope'></i><span>${lead.email}</span></div>
                <div class="contact-detail-row"><i class='bx bx-phone'></i><span>${lead.mobile_number}</span></div>
                <div class="contact-detail-row"><i class='bx bx-globe'></i><span>Source: ${lead.source} | Country: ${lead.country}</span></div>
            </div>
            <button class="btn-primary" style="margin-top: auto; justify-content: center; width: 100%;"><i class='bx bx-bullseye'></i> Engagement Strategy</button>
        `;
        card.style.opacity = "0";
        card.style.transform = "translateY(20px)";
        card.style.transition = "all 0.5s ease";
        container.appendChild(card);
        setTimeout(() => {
            card.style.opacity = "1";
            card.style.transform = "translateY(0)";
        }, index * 40);
    });
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}

let myPriorityChart = null, myIndustryChart = null, myRevenueChart = null, myCallDurationChart = null;

function renderCharts(leads) {
    if (!leads || leads.length === 0) {
        // Option: clear charts or show empty state. 
        // For now, we'll just not update them or let them be empty
        // but it's better to reset counters.
    }
    
    let hotCount = 0, warmCount = 0, coldCount = 0;
    let hotDealSize = 0, warmDealSize = 0, coldDealSize = 0;
    let hotVisits = 0, warmVisits = 0, coldVisits = 0;
    let industryScores = {}, industryCounts = {};

    leads.forEach(lead => {
        const score = parseFloat(lead.AI_Lead_Score);
        const dealSize = parseFloat(lead.estimated_deal_size) || 0;
        const visits = parseFloat(lead.website_visits) || 0;

        if (score >= 60) { hotCount++; hotDealSize += dealSize; hotVisits += visits; }
        else if (score >= 30) { warmCount++; warmDealSize += dealSize; warmVisits += visits; }
        else { coldCount++; coldDealSize += dealSize; coldVisits += visits; }

        const ind = lead.industry || 'Unknown';
        if (!industryScores[ind]) { industryScores[ind] = 0; industryCounts[ind] = 0; }
        industryScores[ind] += score;
        industryCounts[ind]++;
    });

    const indLabels = Object.keys(industryScores);
    const indDataRaw = indLabels.map(ind => ({ ind, avg: (industryScores[ind] / industryCounts[ind]) })).sort((a, b) => b.avg - a.avg).slice(0, 10);
    const commonOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }, x: { grid: { display: false }, ticks: { color: '#94a3b8' } } }
    };

    const ctxPriority = document.getElementById('priorityChart');
    if (ctxPriority) {
        if (myPriorityChart) myPriorityChart.destroy();
        myPriorityChart = new Chart(ctxPriority.getContext('2d'), {
            type: 'doughnut',
            data: { labels: ['Hot', 'Warm', 'Cold'], datasets: [{ data: [hotCount, warmCount, coldCount], backgroundColor: ['#ff7b72', '#d2a8ff', '#79c0ff'], borderWidth: 0 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } } }
        });
    }

    const ctxRev = document.getElementById('revenueChart');
    if (ctxRev) {
        if (myRevenueChart) myRevenueChart.destroy();
        myRevenueChart = new Chart(ctxRev.getContext('2d'), {
            type: 'bar',
            data: { labels: ['Hot', 'Warm', 'Cold'], datasets: [{ data: [hotDealSize, warmDealSize, coldDealSize], backgroundColor: ['#ff7b72', '#d2a8ff', '#79c0ff'], borderRadius: 4 }] },
            options: { ...commonOptions, plugins: { tooltip: { callbacks: { label: (ctx) => '$' + ctx.raw.toLocaleString() } }, legend: { display: false } } }
        });
    }

    const ctxCall = document.getElementById('callDurationChart');
    if (ctxCall) {
        if (myCallDurationChart) myCallDurationChart.destroy();
        myCallDurationChart = new Chart(ctxCall.getContext('2d'), {
            type: 'bar',
            data: { labels: ['Hot', 'Warm', 'Cold'], datasets: [{ data: [hotVisits, warmVisits, coldVisits], backgroundColor: '#58a6ff', borderRadius: 4 }] },
            options: { ...commonOptions, plugins: { tooltip: { callbacks: { label: (ctx) => ctx.raw + ' avg visits' } }, legend: { display: false } } }
        });
    }

    const ctxInd = document.getElementById('industryChart');
    if (ctxInd) {
        if (myIndustryChart) myIndustryChart.destroy();
        myIndustryChart = new Chart(ctxInd.getContext('2d'), {
            type: 'bar',
            data: { labels: indDataRaw.map(i => i.ind), datasets: [{ data: indDataRaw.map(i => i.avg.toFixed(1)), backgroundColor: '#d2a8ff', borderRadius: 4 }] },
            options: { ...commonOptions, indexAxis: 'y' }
        });
    }
}

function exportToExcel(leadsData) {
    if (leadsData.length === 0) { alert("No data available to export."); return; }
    const worksheet = XLSX.utils.json_to_sheet(leadsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AI Scored Leads");
    XLSX.writeFile(workbook, "AI_Lead_Scores.xlsx");
}
