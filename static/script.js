let globalLeads = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchLeads();

    // Export Logic
    document.getElementById("export-excel-btn").addEventListener("click", () => {
        exportToExcel(globalLeads);
    });

    // Navigation Logic
    const viewLeads = document.getElementById("view-leads");
    const viewContacts = document.getElementById("view-contacts");
    const navLeads = document.getElementById("nav-leads");
    const navContacts = document.getElementById("nav-contacts");

    navLeads.addEventListener("click", (e) => {
        e.preventDefault();
        viewLeads.style.display = "block";
        viewContacts.style.display = "none";
        navLeads.classList.add("active");
        navContacts.classList.remove("active");
    });

    navContacts.addEventListener("click", (e) => {
        e.preventDefault();
        viewLeads.style.display = "none";
        viewContacts.style.display = "block";
        navLeads.classList.remove("active");
        navContacts.classList.add("active");
        
        // Render High Priority Contacts
        renderContacts(globalLeads);
    });
});

async function fetchLeads() {
    try {
        const response = await fetch('/api/leads');
        const leads = await response.json();

        globalLeads = leads; // Store globally for export

        renderTable(leads);
        updateKPIs(leads);
    } catch (error) {
        console.error("Error fetching leads:", error);
    }
}

function exportToExcel(leadsData) {
    if (leadsData.length === 0) {
        alert("No data available to export.");
        return;
    }

    // Create a new workbook and worksheet from the array of JSON objects
    const worksheet = XLSX.utils.json_to_sheet(leadsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AI Scored Leads");

    // Auto-size columns slightly
    const colWidths = [
        { wch: 15 }, // Lead_ID
        { wch: 25 }, // Full_Name
    ];
    worksheet['!cols'] = colWidths;

    // Generate the Excel file and prompt download
    XLSX.writeFile(workbook, "AI_Lead_Scores.xlsx");
}

function renderTable(leads) {
    const tbody = document.getElementById("table-body");
    tbody.innerHTML = ""; // Clear shimmer

    leads.forEach(lead => {
        // AI Logic parsing
        const score = parseFloat(lead.AI_Lead_Score);

        // Priority Color styling
        let badgeClass = "cold";
        let icon = "<i class='bx bx-snowflake'></i>";

        if (score >= 75) {
            badgeClass = "hot";
            icon = "<i class='bx bxs-hot'></i>";
        } else if (score >= 40) {
            badgeClass = "warm";
            icon = "<i class='bx bx-sun'></i>";
        }

        // Format budget dynamically
        const budget = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(lead.Budget_USD || 0);

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <span class="score-badge" style="color: var(--${badgeClass}-color)">${score.toFixed(1)}</span>
            </td>
            <td>
                <span class="priority-badge ${badgeClass}">
                    ${icon} ${lead.AI_Priority.split('(')[0].trim()}
                </span>
            </td>
            <td style="color: var(--text-secondary)">${lead.Lead_ID}</td>
            <td style="color: var(--text-primary); font-weight: 500;">${lead.Full_Name}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.Email}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.Phone_Number}</td>
            <td style="font-weight: 500">${lead.Company}</td>
            <td style="font-family: monospace; font-size: 14px;">${budget}</td>
            <td style="color: var(--text-secondary)">${lead.Industry}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.Sales_Rep}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.Status}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.Created_Date}</td>
            <td style="color: var(--text-secondary); font-size: 13px;">${lead.Last_Contact_Date}</td>
            <td><button class="btn-action">Review</button></td>
        `;


        // Add subtle staggered animation
        tr.style.opacity = "0";
        tr.style.transform = "translateY(10px)";
        tr.style.transition = "all 0.4s ease";

        tbody.appendChild(tr);

        // Trigger reflow for animation
        setTimeout(() => {
            tr.style.opacity = "1";
            tr.style.transform = "translateY(0)";
        }, tbody.children.length * 30);
    });
}

function updateKPIs(leads) {
    let hot = 0;
    let warm = 0;
    let cold = 0;

    leads.forEach(lead => {
        const score = parseFloat(lead.AI_Lead_Score);
        if (score >= 75) hot++;
        else if (score >= 40) warm++;
        else cold++;
    });

    // Animate numbers
    animateValue(document.getElementById("hot-count"), 0, hot, 1000);
    animateValue(document.getElementById("warm-count"), 0, warm, 1000);
    animateValue(document.getElementById("cold-count"), 0, cold, 1000);
}

function renderContacts(leads) {
    const container = document.getElementById("contacts-container");
    container.innerHTML = "";
    
    // Filter only High Priority
    const hotLeads = leads.filter(lead => parseFloat(lead.AI_Lead_Score) >= 75);
    
    // Sort by highest score first
    hotLeads.sort((a,b) => parseFloat(b.AI_Lead_Score) - parseFloat(a.AI_Lead_Score));
    
    hotLeads.forEach((lead, index) => {
        const card = document.createElement("div");
        card.className = "contact-card glass";
        
        card.innerHTML = `
            <div class="contact-header">
                <div>
                    <h3 class="contact-company">${lead.Company}</h3>
                    <p class="contact-name">${lead.Full_Name}</p>
                </div>
                <div class="contact-score">${parseFloat(lead.AI_Lead_Score).toFixed(1)} AI</div>
            </div>
            
            <div class="contact-details">
                <div class="contact-detail-row">
                    <i class='bx bx-phone'></i>
                    <span>${lead.Phone_Number}</span>
                </div>
                <div class="contact-detail-row">
                    <i class='bx bx-envelope'></i>
                    <span>${lead.Email}</span>
                </div>
                 <div class="contact-detail-row">
                    <i class='bx bx-pie-chart-alt'></i>
                    <span>Industry: ${lead.Industry}</span>
                </div>
            </div>
            
            <button class="btn-primary" style="margin-top: auto; justify-content: center; width: 100%;">
                <i class='bx bx-paper-plane'></i> Auto-Draft Email
            </button>
        `;
        
        // Add subtle staggered animation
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
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}
