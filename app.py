from flask import Flask, jsonify, render_template, request
import pandas as pd
import io
from lead_scoring_model import LeadScoringModel

app = Flask(__name__)

# Initialize AI
print("Initializing AI System for Frontend...")
ai_system = LeadScoringModel()
ai_system.load_model("real_crm_ai")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file:
        # Read the uploaded CSV
        try:
            data = pd.read_csv(file)
        except Exception as e:
            return jsonify({"error": f"Invalid CSV file: {str(e)}"}), 400
        
        # Basic cleaning of column names
        data.columns = [col.strip().replace(' ', '_') for col in data.columns]
        
        # Store original data for display
        display_data = data.copy()
        
        # Prepare data for prediction (dropping columns the AI doesn't need)
        # Identity/Metadata columns to drop before training
        predict_data = display_data.copy()
        cols_to_drop = ['created_at', 'company_name', 'email', 'mobile_number'] # lead_id is handled in preprocess_data
        for col in cols_to_drop:
            if col in predict_data.columns:
                predict_data.drop(col, axis=1, inplace=True)
        
        # Predict using the loaded model
        try:
            scored_leads = ai_system.predict_leads(predict_data)
        except Exception as e:
            return jsonify({"error": f"Prediction failed. Ensure CSV columns match model requirements. Detail: {str(e)}"}), 500
        
        # Re-attach scores to original display data
        display_data['AI_Lead_Score'] = scored_leads['AI_Lead_Score']
        display_data['AI_Priority'] = scored_leads['AI_Priority']
        
        # Sort by Score (Priority)
        display_data = display_data.sort_values(by='AI_Lead_Score', ascending=False)
        
        # Fix NaN or Infinity issues for JSON serialization
        display_data = display_data.fillna("")
        
        results = display_data.to_dict(orient='records')
        return jsonify(results)

    return jsonify({"error": "File processing failed"}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
