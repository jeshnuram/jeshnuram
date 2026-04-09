const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Main diagnostic endpoint
app.post('/api/diagnose', async (req, res) => {
    const data = req.body;
    
    // In a full environment, this would proxy to the Python FastAPI via:
    // const response = await axios.post('http://localhost:8000/predict', data);
    // return res.json(response.data);
    
    // Fallback Mock Logic to guarantee a working prototype:
    const sys = parseFloat(data.bp_systolic) || 120;
    const dia = parseFloat(data.bp_diastolic) || 80;
    const temp = parseFloat(data.temperature) || 37.0;
    
    let results = [];
    
    if (data.chest_pain === 1 && data.shortness_of_breath === 1) {
        results.push({
            condition: "Myocardial Infarction",
            confidence: 92.5,
            riskLevel: "Critical",
            alert: true,
            recommendations: "Immediate ER admission, ECG, Trop levels.",
            explanation: "Presence of chest pain and shortness of breath strongly suggests a cardiac event."
        });
    }
    
    if (data.fever === 1 && data.cough === 1 && data.shortness_of_breath === 1) {
        results.push({
            condition: "COVID-19",
            confidence: 85.0,
            riskLevel: "High",
            alert: false,
            recommendations: "Isolate immediately. Perform PCR test.",
            explanation: "Constellation of fever, cough, and shortness of breath."
        });
    }
    
    if (sys > 140 || dia > 90) {
        let risk = sys > 180 || dia > 120 ? "High" : "Medium";
        results.push({
            condition: "Hypertension",
            confidence: 95.0,
            riskLevel: risk,
            alert: risk === "High",
            recommendations: risk === "High" ? "Hypertensive crisis. Immediate medication." : "Lifestyle modifications, consult for antihypertensives.",
            explanation: `Elevated blood pressure readings: ${sys}/${dia}.`
        });
    }
    
    if (data.fever === 1 && data.fatigue === 1) {
        results.push({
            condition: "Flu",
            confidence: 78.0,
            riskLevel: "Medium",
            alert: false,
            recommendations: "Rest, hydration. Consider an antiviral if early.",
            explanation: "Systemic symptoms like fever and fatigue suggest viral infection."
        });
    }
    
    if (results.length === 0) {
        results.push({
            condition: (data.cough || data.headache) ? "Common Cold" : "Normal",
            confidence: 60.5,
            riskLevel: "Low",
            alert: false,
            recommendations: "Monitor symptoms.",
            explanation: "Symptoms are mild or standard."
        });
    }

    res.json({ predictions: results });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
