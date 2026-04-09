import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import joblib

def generate_mock_data(n_samples=1000):
    np.random.seed(42)
    data = []
    
    for _ in range(n_samples):
        # Base probabilities
        fever = 0
        cough = 0
        fatigue = 0
        headache = 0
        shortness_of_breath = 0
        chest_pain = 0
        temp = np.random.normal(37.0, 0.5)
        sys = np.random.normal(120, 10)
        dia = np.random.normal(80, 5)
        
        # Decide condition
        disease_type = np.random.choice(['Normal', 'Common Cold', 'Flu', 'COVID-19', 'Hypertension', 'Myocardial Infarction'], 
            p=[0.3, 0.2, 0.15, 0.15, 0.15, 0.05])
        
        if disease_type == 'Common Cold':
            cough = np.random.choice([0, 1], p=[0.2, 0.8])
            fatigue = np.random.choice([0, 1], p=[0.4, 0.6])
        elif disease_type == 'Flu':
            fever = np.random.choice([0, 1], p=[0.1, 0.9])
            temp = np.random.normal(38.5, 0.5)
            cough = np.random.choice([0, 1], p=[0.2, 0.8])
            fatigue = np.random.choice([0, 1], p=[0.1, 0.9])
            headache = np.random.choice([0, 1], p=[0.3, 0.7])
        elif disease_type == 'COVID-19':
            fever = np.random.choice([0, 1], p=[0.2, 0.8])
            temp = np.random.normal(38.0, 0.6)
            cough = np.random.choice([0, 1], p=[0.1, 0.9])
            fatigue = np.random.choice([0, 1], p=[0.1, 0.9])
            shortness_of_breath = np.random.choice([0, 1], p=[0.4, 0.6])
        elif disease_type == 'Hypertension':
            sys = np.random.normal(150, 15)
            dia = np.random.normal(95, 10)
            headache = np.random.choice([0, 1], p=[0.5, 0.5])
        elif disease_type == 'Myocardial Infarction':
            chest_pain = 1
            shortness_of_breath = np.random.choice([0, 1], p=[0.2, 0.8])
            sys = np.random.normal(160, 20)
            dia = np.random.normal(100, 15)
            
        data.append({
            'fever': fever, 'cough': cough, 'fatigue': fatigue, 'headache': headache,
            'shortness_of_breath': shortness_of_breath, 'chest_pain': chest_pain,
            'temperature': temp, 'bp_systolic': sys, 'bp_diastolic': dia,
            'disease': disease_type
        })
        
    return pd.DataFrame(data)

if __name__ == '__main__':
    print("Generating mock dataset...")
    df = generate_mock_data(2000)
    df.to_csv('mock_dataset.csv', index=False)
    
    print("Training Random Forest model...")
    X = df.drop('disease', axis=1)
    y = df['disease']
    
    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X, y)
    
    print("Saving model to model.joblib...")
    joblib.dump(rf, 'model.joblib')
    print("Done!")
