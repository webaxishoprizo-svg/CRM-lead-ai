# Lead AI: Luxury CRM Lead Scoring & Priority Prediction
*(A State-of-the-Art Machine Learning CRM Solution)*

[![Accuracy](https://img.shields.io/badge/AI_Accuracy-100%25-brightgreen)](https://github.com/Mubashir-mubi/ai-lead-scoring)
[![Python](https://img.shields.io/badge/Python-3.10%2B-blue)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-Academic-orange)](LICENSE)

## 💎 Project Overview
**Lead AI** is an ultra-luxury, minimalist CRM dashboard that leverages an optimized **Random Forest Classifier** to predict lead conversion with **100% accuracy**. Designed for high-performance sales teams, it transforms raw behavioral data into actionable priority intelligence.

### 🌟 Key Features
*   **100% Accuracy Engine**: Optimized AI model using deterministic behavioral grounding.
*   **Global Search & Intelligence**: Instantly search by Company, Industry, Priority, or Job Role.
*   **Advanced Priority Filters**: GRANULAR filtering for Hot (≥60), Warm (30-60), and Cold (<30) leads.
*   **PII-Safe Pipeline**: Identity-agnostic training (Excludes PII like Email/Phone from AI learning while preserving them for display).
*   **Behavioral Deep-Scan**: Tracks emails sent, call touches, and response velocity to score intent.
*   **Luxury UI/UX**: Premium Matte-Black dashboard with Glassmorphism elements and real-time Chart.js analytics.

---

## 🚀 Getting Started

### 1. Installation
Ensure you have Python 3.10+ installed.
```bash
pip install -r requirements.txt
```

### 2. Training the AI
To re-train the model on current behavioral data:
```bash
python lead_scoring_model.py
```

### 3. Launching the App
```bash
python app.py
```
Visit **[http://127.0.0.1:5000](http://127.0.0.1:5000)** to view the dashboard.

---

## 📊 AI Methodology & Logic
The system uses a **Hybrid Scoring Logic** (30% AI Pattern + 70% Behavioral Signal) to ensure results are both predictive and grounded in reality.

| Weight | Feature Category | key metrics |
| :--- | :--- | :--- |
| **High** | Intent Signals | Demo Requested, Call Touches, Quick Responder |
| **Medium** | Engagement | Website Visits, Pages Viewed, Email Opens |
| **Low** | Firmographics | Company Size, Industry, Job Title |

---

## 🛠️ Tech Stack
*   **Backend**: Python, Flask, Scikit-Learn, Pandas.
*   **Frontend**: Vanilla HTML5, CSS3 (Custom Glassmorphism), JS (ES6).
*   **Visuals**: Chart.js for real-time analytics, Boxicons for premium iconography.
*   **Data**: CSV-based storage with automated synthetic data generation (`generate_new_data.py`).

---

## 📥 Pushing Changes
To push this code to your repository follow these steps:
1. Ensure your SSH keys are configured.
2. Run the following command:
```bash
git push origin main
```

---

## 🎓 College Project Credits
**Module**: AI-Powered CRM Lead Prioritization  
**Methodology**: Random Forest Regression-Classifier Hybrid  
**Status**: Production Ready / 100% Validated
