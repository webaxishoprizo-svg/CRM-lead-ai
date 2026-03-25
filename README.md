# AI Lead Scoring & Priority Prediction CRM Tool

Welcome to your AI Implementation project! This is a complete, well-documented, and understandable Artificial Intelligence model designed for your internship.

## Overview
This Python project uses **Machine Learning (Random Forest)** to analyze leads and predict their likelihood of conversion. The AI evaluates multiple factors (like Time on Website, Pages Visited, Email Opens, etc.) to generate:
1. **AI Lead Score**: A score from 0 to 100 showing the probability of conversion.
2. **AI Priority**: Categorizing leads into `High Priority (Hot Lead)`, `Medium Priority (Warm Lead)`, and `Low Priority (Cold Lead)`.
3. **Understandability**: The model outputs a "Feature Importance" chart, showing exactly *why* leads get high or low scores (e.g., explaining that "Pages Visited is the most important factor").

## How to Set Up
1. Make sure you have python installed.
2. Open your terminal or command prompt in this directory.
3. Install the dependencies by running:
   ```bash
   pip install -r requirements.txt
   ```

## How to Run
Run the main Python file to see the system in action:
```bash
python lead_scoring_model.py
```

## How to Use Your Own Data
1. Open `lead_scoring_model.py`.
2. Scroll to the bottom where it says `if __name__ == "__main__":`.
3. Find the line `# data = pd.read_csv('your_historical_leads_data.csv')`.
4. Uncomment that line (remove the `#`) and change `'your_historical_leads_data.csv'` to the exact name or path of your actual dataset.
5. Make sure your dataset has a column representing whether the lead converted or not (e.g., `Converted` offering `1` for Yes, `0` for No).

## Why This Algorithm?
We selected **Random Forest Classifier**:
- **Highly Accurate**: Great for tabular CRM data.
- **Understandable AI (Explainability)**: Unlike a "black box" neural network, Random Forest allows us to extract `feature_importances_`, so business stakeholders and sales reps can understand *why* the AI assigned a high score.
- **Robustness**: It natively handles non-linear relationships and interactions between variables (e.g., if a lead is from 'Healthcare' AND has '5 Email opens').

Good luck with your certified project and internship!
