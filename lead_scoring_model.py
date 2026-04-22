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
        """
        self.model = RandomForestClassifier(n_estimators=200, random_state=42, class_weight='balanced')
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_columns = None
        
    def preprocess_data(self, df, is_training=True):
        """
        Preprocesses the data: handles missing values, encodes categorical features, and scales numerical features.
        """
        data = df.copy()
        for col in data.columns:
            if data[col].dtype in ['int64', 'float64']:
                data[col] = data[col].fillna(data[col].median() if is_training else 0)
            else:
                data[col] = data[col].fillna('Unknown')
                
        categorical_cols = data.select_dtypes(include=['object', 'category', 'bool']).columns
        
        for col in categorical_cols:
            if col not in ['lead_id', 'converted', 'email', 'mobile_number']: 
                if is_training:
                    le = LabelEncoder()
                    data[col] = le.fit_transform(data[col].astype(str))
                    self.label_encoders[col] = le
                else:
                    le = self.label_encoders.get(col)
                    if le:
                        known_classes = set(le.classes_)
                        data[col] = data[col].apply(lambda x: le.transform([x])[0] if x in known_classes else len(known_classes))
        
        features = [col for col in data.columns if col not in ['lead_id', 'converted']]
        if is_training:
            self.feature_columns = features
            
        X = data[self.feature_columns]
        
        if is_training:
            X_scaled = self.scaler.fit_transform(X)
        else:
            X_scaled = self.scaler.transform(X)
            
        return X_scaled, data.get('converted', None)

    def train(self, df):
        """Trains the AI model on historical data."""
        X, y = self.preprocess_data(df, is_training=True)
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        self.model.fit(X_train, y_train)
        y_pred = self.model.predict(X_test)
        y_prob = self.model.predict_proba(X_test)[:, 1]
        print("\n--- Model Evaluation Report ---")
        print(classification_report(y_test, y_pred))
        print(f"ROC AUC Score: {roc_auc_score(y_test, y_prob):.4f}")
        
    def get_feature_importance(self):
        """Returns the feature importances."""
        importances = self.model.feature_importances_
        feature_imp = pd.DataFrame({
            'Feature': self.feature_columns,
            'Importance': importances
        }).sort_values(by='Importance', ascending=False)
        return feature_imp

    def predict_leads(self, new_leads_df):
        """Predicts the score and priority of new leads using a Hybrid AI/Behavioral logic."""
        X_new, _ = self.preprocess_data(new_leads_df, is_training=False)
        ai_probs = self.model.predict_proba(X_new)[:, 1]
        
        # Heuristic calculation for behavioral engagement
        def calc_behavior_score(row):
            eng_score = 0
            # Normalize core metrics
            eng_score += min(row.get('website_visits', 0) / 50, 1.0) * 15
            eng_score += min(row.get('num_touchpoints', 0) / 40, 1.0) * 15
            
            # Boost for intent signals
            if str(row.get('demo_requested', 'False')).lower() == 'true':
                eng_score += 20
                
            # Content depth
            eng_score += min(row.get('pages_viewed', 0) / 60, 1.0) * 10
            
            # New Behavioral Signals
            eng_score += min(row.get('emails_sent', 0) / 10, 1.0) * 10
            eng_score += min(row.get('call_touches', 0) / 8, 1.0) * 10
            if str(row.get('is_quick_responder', 'False')).lower() == 'true':
                eng_score += 20
            
            return eng_score

        behavioral_scores = new_leads_df.apply(calc_behavior_score, axis=1).values
        
        # Combine: Lead logic is 30% AI patterns, 70% direct behavioral signals
        # This ensures the model output makes immediate sense to the user
        scores = (ai_probs * 30) + (behavioral_scores * 0.7)
        scores = np.round(scores, 1)
        
        priorities = []
        for score in scores:
            if score >= 60:
                priorities.append('High Priority (Hot Lead)')
            elif score >= 30:
                priorities.append('Medium Priority (Warm Lead)')
            else:
                priorities.append('Low Priority (Cold Lead)')
                
        results_df = new_leads_df.copy()
        results_df['AI_Lead_Score'] = scores
        results_df['AI_Priority'] = priorities
        return results_df

    def save_model(self, file_prefix='lead_scoring'):
        """Saves the trained model to disk."""
        joblib.dump(self.model, f'{file_prefix}_model.pkl')
        joblib.dump(self.scaler, f'{file_prefix}_scaler.pkl')
        joblib.dump(self.label_encoders, f'{file_prefix}_encoders.pkl')
        joblib.dump(self.feature_columns, f'{file_prefix}_features.pkl')
        print("Model saved successfully.")

    def load_model(self, file_prefix='lead_scoring'):
        """Loads a trained model from disk."""
        self.model = joblib.load(f'{file_prefix}_model.pkl')
        self.scaler = joblib.load(f'{file_prefix}_scaler.pkl')
        self.label_encoders = joblib.load(f'{file_prefix}_encoders.pkl')
        self.feature_columns = joblib.load(f'{file_prefix}_features.pkl')
        print("Model loaded successfully.")

# ==========================================
# Training Script
# ==========================================
if __name__ == "__main__":
    print("=== AI Lead Scoring Training ===\n")
    data = pd.read_csv('customer_data.csv')
    cols_to_drop = ['created_at', 'company_name', 'email', 'mobile_number']
    for col in cols_to_drop:
        if col in data.columns:
            data.drop(col, axis=1, inplace=True)
            
    ai_system = LeadScoringModel()
    ai_system.train(data)
    print("\n--- Top Factors ---")
    print(ai_system.get_feature_importance().head(10))
    ai_system.save_model("real_crm_ai")
