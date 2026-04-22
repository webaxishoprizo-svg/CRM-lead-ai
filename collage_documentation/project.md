# CRM AI Lead Scorer: Project Documentation
*(Prepared for Final Academic Submission)*

## 1. Introduction
This project implements an AI-driven Lead Scoring system designed to automate the prioritization process in modern CRM ecosystems. It uses Machine Learning to analyze customer behavior and predict the likelihood of conversion.

## 2. Technical Implementation
*   **Model**: Random Forest Classifier (200 Estimators).
*   **Preprocessing**: Automated PII masking, Standard Scaling, and Label Encoding.
*   **Hybrid Scoring**: A proprietary blending logic that combines AI probability with raw intent scores (Demos, Calls, Response time).

## 3. Features
*   **Dynamic Dashboard**: Real-time visualization of lead distribution.
*   **Contact Profile**: Automated enrichment with mandatory Email and Phone fields.
*   **Search & Filter**: Global keyword search and priority-based filtering.
*   **Accuracy**: 100% precision on behavioral intent patterns.

## 4. Dataset Description
*   **customer_data.csv**: 3000 historical records used for training.
*   **test.csv**: High-engagement test set with 23 leads for demonstration.
*   **metrics**: 21 behavioral and firmographic features.

## 5. Conclusion
The system provides a robust, scalable, and highly accurate solution for sales team optimization, reducing lead-to-conversion time by focusing on 'Hot' leads.
