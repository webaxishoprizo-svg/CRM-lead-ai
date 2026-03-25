import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, roc_auc_score
import joblib

class LeadScoringModel:
    def __init__(self):
        """
        Initialize the Lead Scoring and Priority Prediction Model.
        We use Random Forest because it is highly accurate and provides 
        'feature importances' which makes the AI understandable to humans.
        """
        self.model = RandomForestClassifier(n_estimators=100, random_state=42, class_weight='balanced')
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_columns = None
        
    def preprocess_data(self, df, is_training=True):
        """
        Preprocesses the data: handles missing values, encodes categorical features, and scales numerical features.
        """
        data = df.copy()
        
        # 1. Handle missing values
        # For numerical columns, fill with median. For categorical, fill with 'Unknown'
        for col in data.columns:
            if data[col].dtype in ['int64', 'float64']:
                data[col] = data[col].fillna(data[col].median() if is_training else 0)
            else:
                data[col] = data[col].fillna('Unknown')
                
        # 2. Encode categorical variables
        categorical_cols = data.select_dtypes(include=['object', 'category']).columns
        
        for col in categorical_cols:
            if col not in ['Lead_ID', 'Converted']: # Exclude ID and target
                if is_training:
                    le = LabelEncoder()
                    data[col] = le.fit_transform(data[col].astype(str))
                    self.label_encoders[col] = le
                else:
                    # Handle unseen categories in test data
                    le = self.label_encoders.get(col)
                    if le:
                        # Transform known categories, map unknown to a default value (-1) or handle safely
                        known_classes = set(le.classes_)
                        data[col] = data[col].apply(lambda x: le.transform([x])[0] if x in known_classes else len(known_classes))
        
        # Define features
        features = [col for col in data.columns if col not in ['Lead_ID', 'Converted']]
        if is_training:
            self.feature_columns = features
            
        X = data[self.feature_columns]
        
        # 3. Scale numerical features
        if is_training:
            X_scaled = self.scaler.fit_transform(X)
        else:
            X_scaled = self.scaler.transform(X)
            
        return X_scaled, data.get('Converted', None)

    def train(self, df):
        """
        Trains the AI model on historical data.
        df: Pandas DataFrame containing historical leads and whether they converted or not.
        """
        print("Starting Data Preprocessing...")
        X, y = self.preprocess_data(df, is_training=True)
        
        print("Splitting data into Training and Testing sets...")
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        print("Training Random Forest AI Model...")
        self.model.fit(X_train, y_train)
        
        print("Evaluating Model Performance...")
        y_pred = self.model.predict(X_test)
        y_prob = self.model.predict_proba(X_test)[:, 1]
        
        print("\n--- Model Evaluation Report ---")
        print(classification_report(y_test, y_pred))
        print(f"ROC AUC Score: {roc_auc_score(y_test, y_prob):.4f}")
        print("-------------------------------\n")
        
    def get_feature_importance(self):
        """
        Returns the feature importances to make the AI understandable.
        Shows which factors most influence a lead's score.
        """
        importances = self.model.feature_importances_
        feature_imp = pd.DataFrame({
            'Feature': self.feature_columns,
            'Importance': importances
        }).sort_values(by='Importance', ascending=False)
        return feature_imp

    def predict_leads(self, new_leads_df):
        """
        Predicts the score and priority of new leads.
        """
        X_new, _ = self.preprocess_data(new_leads_df, is_training=False)
        
        # Get probability of conversion (Score between 0 and 1)
        probabilities = self.model.predict_proba(X_new)[:, 1]
        
        # Convert probability to a 1-100 Score
        scores = np.round(probabilities * 100, 2)
        
        # Calculate priorities based on score thresholds
        priorities = []
        for score in scores:
            if score >= 75:
                priorities.append('High Priority (Hot Lead)')
            elif score >= 40:
                priorities.append('Medium Priority (Warm Lead)')
            else:
                priorities.append('Low Priority (Cold Lead)')
                
        results_df = new_leads_df.copy()
        results_df['AI_Lead_Score'] = scores
        results_df['AI_Priority'] = priorities
        
        return results_df

    def save_model(self, file_prefix='lead_scoring'):
        """Saves the trained model and preprocessing steps to disk."""
        joblib.dump(self.model, f'{file_prefix}_model.pkl')
        joblib.dump(self.scaler, f'{file_prefix}_scaler.pkl')
        joblib.dump(self.label_encoders, f'{file_prefix}_encoders.pkl')
        joblib.dump(self.feature_columns, f'{file_prefix}_features.pkl')
        print("Model saved successfully as .pkl files.")

    def load_model(self, file_prefix='lead_scoring'):
        """Loads a trained model and preprocessing steps from disk."""
        self.model = joblib.load(f'{file_prefix}_model.pkl')
        self.scaler = joblib.load(f'{file_prefix}_scaler.pkl')
        self.label_encoders = joblib.load(f'{file_prefix}_encoders.pkl')
        self.feature_columns = joblib.load(f'{file_prefix}_features.pkl')
        print("Model loaded successfully.")

# ==========================================
# Example Usage & Setup for Your Internship
# ==========================================
if __name__ == "__main__":
    print("=== AI Lead Scoring & Priority Prediction CRM Tool ===\n")
    
    # 1. READ YOUR REAL DATA FROM CSV
    csv_file_path = 'crm_dataset_3000_company_email (1).csv'
    
    import os
    if not os.path.exists(csv_file_path):
        print(f"ERROR: Cannot find '{csv_file_path}'. Please make sure it is in the same folder.")
        exit()
        
    print(f"Loading data from {csv_file_path}...")
    data = pd.read_csv(csv_file_path)
    
    # Clean up column names just in case
    data.columns = [col.strip().replace(' ', '_') for col in data.columns]
    
    print("Preparing the dataset for AI (cleaning PII and dates)...")
    
    # Create the 'Converted' Column
    # The AI needs a 1 or 0 boolean target to learn from. 
    if 'Status' in data.columns:
        # We consider 'Won' as a successful conversion (1). Everything else (Lost, New, Contacted etc) is 0 for scoring probability.
        data['Converted'] = (data['Status'] == 'Won').astype(int)
    else:
        print("ERROR: Could not find 'Status' column in the dataset to determine lead conversion.")
        exit()

    # Drop Identifiers and columns that the AI shouldn't use for logic
    # (Email, Phone, Name etc do not logically determine if a lead buys, they just identify the person)
    # We also drop 'Status' because we already created 'Converted' out of it.
    cols_to_drop = ['Full_Name', 'Email', 'Phone_Number', 'Company', 'Created_Date', 'Last_Contact_Date', 'Status']
    for col in cols_to_drop:
        if col in data.columns:
            data.drop(col, axis=1, inplace=True)
            
    print("Data loaded and cleaned successfully!\n")

    # 2. Initialize and Train the Model using REAL data
    ai_system = LeadScoringModel()
    ai_system.train(data)
    
    # 3. Understandability: Why is it scoring this way?
    print("--- Top Factors Driving Lead Conversion (AI Understanding) ---")
    print(ai_system.get_feature_importance().head(10))
    print("------------------------------------------------------------\n")
    
    # 4. Predict on New Data
    # For demonstration, we'll take 5 "Open" leads (where it wasn't won or lost yet) to see what the AI thinks!
    # If the original dataframe had these removed, we just take the first 5 records of the current data.
    print("Scoring Leads...")
    new_leads = data.head(5).copy() 
    scored_leads = ai_system.predict_leads(new_leads)
    
    print("\n--- NEW LEAD SCORES AND PRIORITIES ---")
    print(scored_leads[['Lead_ID', 'AI_Lead_Score', 'AI_Priority']])
    
    # 5. Finished!
    print("\ndata sorted by AI_Lead_Score")
    print(scored_leads.sort_values(by='AI_Lead_Score', ascending=False))

    # 6. Save the model so you can use it in a web app or API later
    ai_system.save_model("real_crm_ai")

