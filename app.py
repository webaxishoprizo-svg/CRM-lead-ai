from flask import Flask, jsonify, render_template
import pandas as pd
from lead_scoring_model import LeadScoringModel

app = Flask(__name__)

# Initialize AI
print("Initializing AI System for Frontend...")
ai_system = LeadScoringModel()
ai_system.load_model("real_crm_ai")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/leads')
def get_leads():
    # Read the full actual dataset
    csv_file_path = 'crm_dataset_3000_company_email (1).csv'
    data = pd.read_csv(csv_file_path)
    
    # Store original data for display
    display_data = data.copy()
    display_data.columns = [col.strip().replace(' ', '_') for col in display_data.columns]
    
    # Prepare data for prediction (dropping PII just like during training)
    predict_data = display_data.copy()
    cols_to_drop = ['Full_Name', 'Email', 'Phone_Number', 'Company', 'Created_Date', 'Last_Contact_Date', 'Status']
    for col in cols_to_drop:
        if col in predict_data.columns:
            predict_data.drop(col, axis=1, inplace=True)
            
    # Predict
    scored_leads = ai_system.predict_leads(predict_data)
    
    # Re-attach scores to original display data
    display_data['AI_Lead_Score'] = scored_leads['AI_Lead_Score']
    display_data['AI_Priority'] = scored_leads['AI_Priority']
    
    # Sort by Score (Priority)
    display_data = display_data.sort_values(by='AI_Lead_Score', ascending=False)
    
    # Fix NaN or Infinity issues for JSON serialization
    display_data = display_data.fillna("")
    
    # Return ALL data for the dashboard (all 3000+ leads)
    results = display_data.to_dict(orient='records')
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
