import React, { useState } from 'react';
import { Activity, Stethoscope, AlertTriangle, ChevronRight, Dna } from 'lucide-react';

export default function App() {
  const [formData, setFormData] = useState({
    fever: false,
    cough: false,
    fatigue: false,
    headache: false,
    shortness_of_breath: false,
    chest_pain: false,
    temperature: 37.0,
    bp_systolic: 120,
    bp_diastolic: 80
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleCheckbox = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.checked });
  };

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: parseFloat(e.target.value) || e.target.value });
  };

  const analyzeData = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const payload = {
        ...formData,
        fever: formData.fever ? 1 : 0,
        cough: formData.cough ? 1 : 0,
        fatigue: formData.fatigue ? 1 : 0,
        headache: formData.headache ? 1 : 0,
        shortness_of_breath: formData.shortness_of_breath ? 1 : 0,
        chest_pain: formData.chest_pain ? 1 : 0,
    };

    try {
        const response = await fetch('http://localhost:5000/api/diagnose', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        setResults(data.predictions);
    } catch (error) {
        console.error("Failed to fetch diagnostics", error);
        alert("Failed to connect to backend API. Ensure the Node server is running on port 5000.");
    } finally {
        setLoading(false);
    }
  };

  const hasAlert = results?.some(r => r.alert);

  return (
    <div className="dashboard">
      <header className="header">
        <Stethoscope size={32} color="#3b82f6" />
        <h1>AI Clinical Decision Support</h1>
      </header>

      {/* Input Panel */}
      <div className="card">
        <h2><Activity size={24} /> Patient Data Input</h2>
        <form onSubmit={analyzeData}>
          
          <div className="form-group">
            <label>Symptoms (Check all that apply)</label>
            <div className="checkbox-grid">
              {['fever', 'cough', 'fatigue', 'headache', 'shortness_of_breath', 'chest_pain'].map(sym => (
                <label className="checkbox-label" key={sym}>
                  <input type="checkbox" name={sym} checked={formData[sym]} onChange={handleCheckbox} />
                  <span>{sym.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Vital Signs</label>
            <div className="input-grid">
              <div>
                <label>Temperature (°C)</label>
                <input type="number" step="0.1" name="temperature" className="input-field" value={formData.temperature} onChange={handleInput} />
              </div>
              <div>
                <label>BP Systolic</label>
                <input type="number" name="bp_systolic" className="input-field" value={formData.bp_systolic} onChange={handleInput} />
              </div>
              <div>
                <label>BP Diastolic</label>
                <input type="number" name="bp_diastolic" className="input-field" value={formData.bp_diastolic} onChange={handleInput} />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Analyzing Data...' : 'Run AI Diagnosis'}
          </button>
        </form>
      </div>

      {/* Output Panel */}
      <div className="card">
        <h2><Dna size={24} /> AI Diagnostics Engine</h2>
        
        {hasAlert && (
            <div className="alert-banner">
                <AlertTriangle size={24} />
                CRITICAL ALERT: Life-threatening condition predicted. Immediate intervention recommended!
            </div>
        )}

        {!results && !loading && (
            <div className="empty-state">
                <Activity size={48} />
                <p>Awaiting Patient Data</p>
                <p style={{fontSize: '0.875rem', marginTop: '0.5rem'}}>Enter symptoms and vitals to generate ranked diagnoses.</p>
            </div>
        )}

        {loading && (
            <div className="empty-state">
                <div style={{width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--primary-color)', animation: 'spin 1s linear infinite', marginBottom: '1rem'}} />
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                <p>Processing via ML Models...</p>
            </div>
        )}

        {results && !loading && (
            <div className="results-list">
                {results.map((res, idx) => (
                    <div key={idx} className={`result-item ${res.riskLevel}`}>
                        <div className="result-header">
                            <span className="condition-name">{res.condition}</span>
                            <span className={`risk-badge ${res.riskLevel}`}>{res.riskLevel} Risk</span>
                        </div>
                        
                        <div style={{fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-muted)'}}>
                            Confidence Score: <span style={{color: 'white', fontWeight: 600}}>{res.confidence.toFixed(1)}%</span>
                        </div>
                        <div className="confidence-bar-bg">
                            <div className="confidence-bar-fill" style={{width: `${res.confidence}%`, animation: 'width 1s ease-out'}}></div>
                        </div>

                        <div className="detail-row">
                            <span className="detail-label">Explanation: </span>
                            <span className="detail-value">{res.explanation}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Recommendations: </span>
                            <span className="detail-value">{res.recommendations}</span>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
