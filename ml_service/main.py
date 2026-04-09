import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    model = joblib.load('model.joblib')
except Exception as e:
    print("Warning: Model could not be loaded. Please run 'python train.py' first.")
    model = None

class PatientData(BaseModel):
    fever: int
    cough: int
    fatigue: int
    headache: int
    shortness_of_breath: int
    chest_pain: int
    temperature: float
    bp_systolic: float
    bp_diastolic: float

@app.post("/predict")
def predict_disease(data: PatientData):
    if not model:
        return {"error": "Model not trained"}
        
    input_df = pd.DataFrame([data.dict()])
    
    # Get probabilities
    probs = model.predict_proba(input_df)[0]
    classes = model.classes_
    
    results = []
    for cls, prob in zip(classes, probs):
        if prob > 0:
            results.append({"condition": cls, "confidence": float(prob) * 100})
            
    results.sort(key=lambda x: x["confidence"], reverse=True)
    
    # Enrichment
    enriched = []
    for r in results:
        risk = "Low"
        alert = False
        recs = "Monitor symptoms."
        explanation = "Based on symptom overlaps and statistical probability."
        
        c = r["condition"]
        if c == "Myocardial Infarction":
            risk = "Critical"
            alert = True
            recs = "Immediate ER admission, ECG, Trop levels."
            explanation = "Presence of chest pain and shortness of breath strongly suggests a cardiac event."
        elif c == "COVID-19":
            risk = "High"
            recs = "Isolate immediately. Perform PCR test."
            explanation = "Constellation of fever, cough, and shortness of breath."
        elif c == "Flu":
            risk = "Medium"
            recs = "Rest, hydration. Consider an antiviral if early."
            explanation = "Systemic symptoms like fever and fatigue suggest viral infection."
        elif c == "Hypertension":
            risk = "Medium"
            alert = False
            if data.bp_systolic > 180 or data.bp_diastolic > 120:
                risk = "High"
                alert = True
                recs = "Hypertensive crisis. Immediate medication."
                explanation = "Dangerously elevated blood pressure."
            else:
                recs = "Lifestyle modifications, consult for antihypertensives."
                explanation = "Elevated blood pressure readings."
        elif c == "Common Cold":
            risk = "Low"
            recs = "Over the counter symptom relief."
            explanation = "Mild upper respiratory symptoms without significant systemic involvement."
        elif c == "Normal":
            risk = "Low"
            recs = "No acute intervention needed."
            explanation = "Vitals and symptoms are within normal ranges."
            
        r["riskLevel"] = risk
        r["alert"] = alert
        r["recommendations"] = recs
        r["explanation"] = explanation
        enriched.append(r)
        
    return {"predictions": enriched}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
