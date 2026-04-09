lucide.createIcons();

// --- Form & Inference Logic ---
document.getElementById('patientForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('submitBtn');
    btn.textContent = 'Processing via NLP & ML...';
    btn.disabled = true;

    const outputPanel = document.getElementById('output-panel');
    outputPanel.innerHTML = `
        <div class="empty-state">
            <div style="width: 40px; height: 40px; border-radius: 50%; border: 3px solid var(--border); border-top-color: var(--primary-color); animation: spin 1s linear infinite; margin-bottom: 1rem;"></div>
            <style>@keyframes spin { 100% { transform: rotate(360deg); } }</style>
            <p>Running NLP on Medical History and Labs...</p>
        </div>
    `;

    setTimeout(() => {
        runInference();
        btn.textContent = 'Run AI Diagnosis';
        btn.disabled = false;
    }, 1500); 
});

function runInference() {
    const data = {
        fever: document.getElementById('sym_fever').checked,
        cough: document.getElementById('sym_cough').checked,
        fatigue: document.getElementById('sym_fatigue').checked,
        headache: document.getElementById('sym_headache').checked,
        sob: document.getElementById('sym_sob').checked,
        chest_pain: document.getElementById('sym_chest_pain').checked,
        temp: parseFloat(document.getElementById('vit_temp').value) || 37.0,
        sys: parseFloat(document.getElementById('vit_sys').value) || 120,
        dia: parseFloat(document.getElementById('vit_dia').value) || 80,
        hr: parseFloat(document.getElementById('vit_hr').value) || 75,
        historyText: document.getElementById('med_history').value.toLowerCase(),
        labText: document.getElementById('lab_reports').value.toLowerCase()
    };

    let results = [];
    let unstructuredNotes = [];

    // --- NLP Keyword Extraction Simulation ---
    if (data.historyText.includes('penicillin') || data.historyText.includes('allergy')) {
        unstructuredNotes.push("NLP Alert: Patient history mentions potential allergies (e.g. penicillin). Avoid beta-lactams unless verified.");
    }
    
    if (data.labText.includes('fracture') || data.labText.includes('broken')) {
        results.push({
            condition: "Bone Fracture",
            confidence: 96.0,
            riskLevel: "High",
            alert: false,
            recs: "Orthopedic consult, immobilization.",
            expl: "NLP analysis of imaging report indicates fracture."
        });
    }

    if (data.labText.includes('wbc') || data.labText.includes('leukocytes') || data.labText.includes('infection')) {
        results.push({
            condition: "Bacterial Infection / Sepsis Risk",
            confidence: 88.5,
            riskLevel: "Critical",
            alert: true,
            recs: "Broad-spectrum antibiotics, blood cultures immediately.",
            expl: "NLP detected elevated WBC or infection markers in lab results."
        });
    }

    // --- Core Vitals & Rules ---
    if (data.chest_pain && data.sob) {
        results.push({
            condition: "Myocardial Infarction",
            confidence: 94.0,
            riskLevel: "Critical",
            alert: true,
            recs: "Immediate ER admission, ECG, Trop levels. PCI if STEMI.",
            expl: "Presence of chest pain and shortness of breath."
        });
    } else if (data.chest_pain) {
        results.push({
            condition: "Angina / Ischemic Heart Disease",
            confidence: 72.0,
            riskLevel: "High",
            alert: false,
            recs: "Cardiology follow up, stress test, prescribe nitrates.",
            expl: "Reported isolated chest pain."
        });
    }

    if (data.hr > 120) {
        results.push({
            condition: "Tachycardia",
            confidence: 85.0,
            riskLevel: "High",
            alert: true,
            recs: "12-lead ECG, check electrolytes and thyroid function.",
            expl: `Heart rate explicitly elevated at ${data.hr} BPM.`
        });
    }
    
    if (data.fever && data.cough && data.sob) {
        results.push({
            condition: "COVID-19 / Pneumonia",
            confidence: 89.0,
            riskLevel: "High",
            alert: false,
            recs: "Isolate immediately. Perform PCR test. Monitor spO2.",
            expl: "Constellation of fever, cough, and shortness of breath."
        });
    }
    
    if (data.sys > 140 || data.dia > 90) {
        let risk = (data.sys > 180 || data.dia > 120) ? "Critical" : "Medium";
        results.push({
            condition: "Hypertension",
            confidence: 95.0,
            riskLevel: risk,
            alert: risk === "Critical",
            recs: risk === "Critical" ? "Hypertensive urgency. IV antihypertensives." : "Lifestyle modifications, consult for oral antihypertensives.",
            expl: `Elevated blood pressure readings: ${data.sys}/${data.dia}.`
        });
    }
    
    if (data.fever && data.fatigue && !data.sob) {
        results.push({
            condition: "Influenza / Viral Syndrome",
            confidence: 76.0,
            riskLevel: "Medium",
            alert: false,
            recs: "Rest, hydration. Consider an antiviral if <48 hours duration.",
            expl: "Systemic symptoms like fever and fatigue suggest viral etiology."
        });
    }
    
    // Fallback if nothing matched
    if (results.length === 0) {
        results.push({
            condition: "Unspecified Viral Illness or Healthy",
            confidence: 55.5,
            riskLevel: "Low",
            alert: false,
            recs: "Monitor symptoms. Order basic metabolic panel if symptoms worsen.",
            expl: "Vitals and structure data do not strongly map to severe conditions."
        });
    }

    // Sort by confidence
    results.sort((a,b) => b.confidence - a.confidence);

    renderResults(results, unstructuredNotes);
}

function renderResults(results, notes) {
    const outputPanel = document.getElementById('output-panel');
    let html = '';

    const hasAlert = results.some(r => r.alert);
    if (hasAlert) {
        html += `
            <div class="alert-banner" style="display:flex; align-items:center; gap:0.5rem">
                <i data-lucide="alert-triangle"></i>
                <div>
                    <div><strong>CRITICAL ALERT:</strong> Life-threatening condition predicted.</div>
                    <div style="font-size:0.875rem; opacity:0.9;">Ensure HIPAA compliant logging of this emergency flag.</div>
                </div>
            </div>
        `;
    }

    if (notes.length > 0) {
        notes.forEach(note => {
            html += `
                <div style="background: rgba(59, 130, 246, 0.1); border-left: 4px solid var(--primary-color); padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; font-size: 0.875rem;">
                    <strong><i data-lucide="info" style="width:16px;height:16px;vertical-align:middle;"></i> Clinical Note:</strong> ${note}
                </div>
            `;
        });
    }

    html += '<div class="results-list">';

    results.forEach(res => {
        html += `
            <div class="result-item ${res.riskLevel}">
                <div class="result-header">
                    <span class="condition-name">${res.condition}</span>
                    <span class="risk-badge ${res.riskLevel}">${res.riskLevel} Risk</span>
                </div>
                
                <div style="font-size: 0.875rem; margin-bottom: 0.25rem; color: var(--text-muted)">
                    AI Confidence Score: <span style="color: white; font-weight: 600">${res.confidence.toFixed(1)}%</span>
                </div>
                <div class="confidence-bar-bg">
                    <div class="confidence-bar-fill" style="width: ${res.confidence}%; animation: expand 1s ease-out"></div>
                </div>

                <div class="detail-row">
                    <span class="detail-label">Explanation (XAI): </span>
                    <span class="detail-value">${res.expl}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Guidance direction: </span>
                    <span class="detail-value">${res.recs}</span>
                </div>
            </div>
        `;
    });

    html += '</div>';
    
    // Add custom keyframes if needed
    const styleId = 'confidence-anim';
    if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `@keyframes expand { 0% { width: 0; } }`;
        document.head.appendChild(style);
    }
    
    outputPanel.innerHTML = html;
    lucide.createIcons();
}

// --- Chatbot Logic ---
let chatVisible = false;
document.getElementById('chatbot-toggle').addEventListener('click', () => {
    chatVisible = !chatVisible;
    document.getElementById('chatbot-content').style.display = chatVisible ? 'block' : 'none';
    document.getElementById('chatbot-icon').setAttribute('data-lucide', chatVisible ? 'chevron-down' : 'chevron-up');
    lucide.createIcons();
});

const chatInput = document.getElementById('chatbot-input');
const chatMsgs = document.getElementById('chatbot-messages');

function sendMsg() {
    const text = chatInput.value.trim();
    if(!text) return;
    
    chatMsgs.innerHTML += `<div class="chat-msg chat-user">${text}</div>`;
    chatInput.value = '';
    chatMsgs.scrollTop = chatMsgs.scrollHeight;

    setTimeout(() => {
        let aiResp = "I have noted this in the patient's record.";
        
        // Auto-check boxes based on chat intent
        if(text.toLowerCase().includes('fever')) {
            document.getElementById('sym_fever').checked = true;
            aiResp = "I have automatically checked 'Fever' in the structured symptom list.";
        } else if(text.toLowerCase().includes('chest pain')) {
            document.getElementById('sym_chest_pain').checked = true;
            aiResp = "I have flagged 'Chest Pain'. This is a high priority symptom.";
        } else if(text.toLowerCase().includes('blood pressure')) {
            aiResp = "For blood pressure, please enter the strict numerical values in the Vitals section.";
        }

        chatMsgs.innerHTML += `<div class="chat-msg chat-ai">${aiResp}</div>`;
        chatMsgs.scrollTop = chatMsgs.scrollHeight;
    }, 800);
}

document.getElementById('chatbot-send').addEventListener('click', sendMsg);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMsg(); });
