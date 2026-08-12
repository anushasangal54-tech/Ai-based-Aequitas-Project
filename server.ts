import express from "express";
import path from "path";
import { fileURLToPath } from 'url';
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Gemini AI Client if API Key is present
let aiClient: any = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
  try {
    const { GoogleGenAI } = require("@google/genai");
    aiClient = new GoogleGenAI({ apiKey });
    console.log("Gemini AI Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI client:", err);
  }
} else {
  console.log("Gemini API key not configured or using default. Running in mock/fallback AI mode.");
}

// In-Memory Governance Platform State (for demo persistence)
let approvalStatus = "Pending Review";
let notificationsList = [
  { id: "not-1", type: "error", message: "🔴 High Bias Detected in Credit Score Classifier v2.4 (Gender correlation proxy)", time: "10m ago" },
  { id: "not-2", type: "warning", message: "🟡 Compliance Review Needed for NIST AI RMF Article 5 mapping", time: "1h ago" },
  { id: "not-3", type: "success", message: "🟢 Live monitoring: KS-drift index check passed for Zip Code", time: "2h ago" }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Simulated Authentication ---
  app.post("/api/auth/login", (req, res) => {
    const { username, role } = req.body;
    res.json({
      success: true,
      user: {
        username: username || "Governance Officer",
        role: role || "CISO",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
      }
    });
  });

  // --- Dataset Library (Requirement 20) ---
  app.get("/api/datasets", (req, res) => {
    res.json({
      success: true,
      library: [
        {
          id: "loan_approval",
          name: "Loan Approval Dataset",
          task: "Credit Risk Classification",
          profile: {
            rows: 50000,
            columns: 24,
            missingValues: "2.3%",
            duplicates: 115,
            protectedAttributes: ["Gender", "Age"],
            targetVariable: "Loan Approval"
          },
          preview: {
            headers: ["ID", "Age", "Gender", "Income", "CreditHistory", "Approved"],
            rows: [
              ["L-001", "34", "Male", "$72,000", "Good", "Yes"],
              ["L-002", "22", "Female", "$48,000", "Fair", "No"],
              ["L-003", "45", "Male", "$110,000", "Good", "Yes"],
              ["L-004", "29", "Female", "$65,000", "Good", "Yes"],
              ["L-005", "38", "Female", "$54,000", "Poor", "No"]
            ]
          }
        },
        {
          id: "hiring_resume",
          name: "Hiring Screening Dataset",
          task: "Resume Quality Assessment",
          profile: {
            rows: 35000,
            columns: 18,
            missingValues: "1.1%",
            duplicates: 42,
            protectedAttributes: ["Gender", "Ethnicity"],
            targetVariable: "Shortlisted"
          },
          preview: {
            headers: ["ID", "Experience", "Gender", "Ethnicity", "Education", "Shortlisted"],
            rows: [
              ["H-001", "8 yrs", "Female", "Asian", "Masters", "Yes"],
              ["H-002", "2 yrs", "Male", "Caucasian", "Bachelors", "No"],
              ["H-003", "12 yrs", "Male", "African American", "Bachelors", "Yes"],
              ["H-004", "5 yrs", "Female", "Hispanic", "PhD", "Yes"],
              ["H-005", "1 yr", "Male", "Caucasian", "Bachelors", "No"]
            ]
          }
        },
        {
          id: "healthcare_access",
          name: "Healthcare Access Dataset",
          task: "Resource Allocation Allocation",
          profile: {
            rows: 42000,
            columns: 30,
            missingValues: "0.8%",
            duplicates: 12,
            protectedAttributes: ["Age", "Zip Code"],
            targetVariable: "Priority Access"
          },
          preview: {
            headers: ["ID", "Age", "ZipCode", "PreExisting", "Insurance", "Admitted"],
            rows: [
              ["M-001", "72", "94103", "Yes", "Medicare", "Yes"],
              ["M-002", "18", "90210", "No", "Private", "No"],
              ["M-003", "55", "30301", "Yes", "Medicaid", "Yes"],
              ["M-004", "63", "60601", "Yes", "Private", "Yes"],
              ["M-005", "29", "10001", "No", "Employer", "No"]
            ]
          }
        }
      ]
    });
  });

  // --- Audit Approvals (Requirement 16) ---
  app.post("/api/audit/approve", (req, res) => {
    const { status } = req.body;
    if (status && ["Approved", "Rejected", "Pending Review"].includes(status)) {
      approvalStatus = status;
      if (status === "Approved") {
        notificationsList.unshift({
          id: "not-" + Date.now(),
          type: "success",
          message: `🟢 Audit Approved: Model v2.4 signed off by Authorized Compliance Auditor`,
          time: "Just now"
        });
      } else if (status === "Rejected") {
        notificationsList.unshift({
          id: "not-" + Date.now(),
          type: "error",
          message: `🔴 Audit Rejected: Compliance failure flag raised on Model v2.4`,
          time: "Just now"
        });
      }
      return res.json({ success: true, approvalStatus });
    }
    res.status(400).json({ error: "Invalid approval status specified." });
  });

  // --- Dashboard Summary ---
  app.get("/api/dashboard", (req, res) => {
    res.json({
      success: true,
      stats: {
        modelsAudited: 12,
        highRiskModels: 3,
        complianceScore: 92,
        biasReductionAchieved: 84,
        lastAuditDate: "2026-06-03",
        activeAlerts: [
          { id: "alt-1", message: "Protected attribute (Gender) highly correlated with target variable (Loan Approval)", severity: "high" },
          { id: "alt-2", message: "NIST AI RMF compliance verification requires manual oversight documentation", severity: "medium" },
          { id: "alt-3", message: "Model drift detected in Zip Code feature predictions", severity: "low" }
        ],
        approvalStatus,
        notifications: notificationsList
      },
      auditHistory: [
        { date: "03 Jun 2026", modelName: "Credit Score Classifier v2.4", score: "92%", status: "Pass", type: "Full Audit" },
        { date: "25 May 2026", modelName: "Loan Approval Model v2.3", score: "88%", status: "Pass", type: "Scheduled Check" },
        { date: "10 May 2026", modelName: "Loan Approval Model v2.2", score: "72%", status: "Warning", type: "Re-Audit" },
        { date: "18 Apr 2026", modelName: "Income Predictor v1.0", score: "95%", status: "Pass", type: "Full Audit" },
        { date: "02 Apr 2026", modelName: "Risk Scoring Model v1.2", score: "54%", status: "Fail", type: "Initial Ingest" }
      ]
    });
  });

  // Mock Upload Ingestion
  app.post("/api/upload", (req, res) => {
    res.json({
      success: true,
      message: "Dataset uploaded successfully.",
      profile: {
        rows: 50000,
        columns: 24,
        missingValues: "2.3%",
        duplicates: 115,
        protectedAttributes: ["Gender", "Age"],
        targetVariable: "Loan Approval"
      }
    });
  });

  // Bias Analysis Endpoint (Expanded for Predictive Parity and Matrix)
  app.get("/api/bias", (req, res) => {
    res.json({
      biasLevel: "High",
      biasScore: 0.72,
      overallRiskScore: 82,
      groupA: { name: "Male", percentage: 85, metricVal: 0.92 },
      groupB: { name: "Female", percentage: 15, metricVal: 0.81 },
      metrics: [
        { name: "Demographic Parity Difference", value: 0.11, limit: "0.05", status: "Fail", formula: "P(Y_hat=1 | Gender=Male) - P(Y_hat=1 | Gender=Female)" },
        { name: "Equal Opportunity Difference", value: 0.15, limit: "0.05", status: "Fail", formula: "TPR(Gender=Male) - TPR(Gender=Female)" },
        { name: "Equalized Odds Difference", value: 0.14, limit: "0.05", status: "Fail", formula: "Average(FPR_diff, TPR_diff)" },
        { name: "Predictive Parity Difference", value: 0.08, limit: "0.05", status: "Fail", formula: "PPV(Gender=Male) - PPV(Gender=Female)" },
        { name: "Disparate Impact Ratio", value: 0.65, limit: "0.80 - 1.25", status: "Fail", formula: "P(Y_hat=1 | Gender=Female) / P(Y_hat=1 | Gender=Male)" }
      ],
      heatmap: [
        { feature: "Gender", correlation: 0.85, risk: "High", color: "red" },
        { feature: "Age", correlation: 0.42, risk: "Medium", color: "yellow" },
        { feature: "Income", correlation: 0.15, risk: "Low", color: "green" },
        { feature: "Zip Code", correlation: 0.78, risk: "High", color: "red" }
      ],
      matrix: {
        labels: ["Gender", "Zip Code", "Age", "Income"],
        values: [
          [1.00, 0.78, 0.35, 0.12],
          [0.78, 1.00, 0.42, 0.18],
          [0.35, 0.42, 1.00, 0.28],
          [0.12, 0.18, 0.28, 1.00]
        ]
      }
    });
  });

  // Mitigation Lab Endpoint
  app.get("/api/mitigate", (req, res) => {
    res.json({
      before: { biasScore: 0.72, accuracy: 0.92, fairnessScore: 0.68, riskScore: 82 },
      after: { biasScore: 0.12, accuracy: 0.89, fairnessScore: 0.91, riskScore: 28 },
      strategy: "Adversarial Debiasing + Reweighing Constraints",
      details: "Applied pre-processing re-weighting to offset representation imbalances and trained a minimax adversary neural network targeting the protected Gender attribute. This successfully brought Disparate Impact and Demographic Parity differences within regulatory safety boundaries while retaining 89% accuracy."
    });
  });

  // Explainability Endpoint
  app.get("/api/explain", (req, res) => {
    res.json({
      topFeatures: [
        { feature: "Income", impact: 0.45, description: "Direct measure of repayment capability" },
        { feature: "Age", impact: 0.32, description: "Correlation with credit history length" },
        { feature: "Zip Code", impact: 0.28, description: "Strong socioeconomic proxy risk" },
        { feature: "Gender", impact: 0.20, description: "Direct demographic influence (High Proxy)" }
      ],
      contributors: [
        { name: "Income", percentage: 35, risk: "Low" },
        { name: "Zip Code", percentage: 25, risk: "High" },
        { name: "Age", percentage: 18, risk: "Medium" },
        { name: "Gender", percentage: 12, risk: "High" },
        { name: "Credit History", percentage: 10, risk: "Low" }
      ]
    });
  });

  // Compliance Standards Endpoint
  app.get("/api/report", (req, res) => {
    res.json({
      summary: "The audit identified significant bias in the 'Male' vs 'Female' outcomes (Disparate Impact of 0.65). Mitigation via Adversarial Debiasing successfully reduced the overall Bias Score from 0.72 to 0.12 with a minimal accuracy trade-off of 3%. The tool recommends monitoring 'Zip Code' as a high-impact proxy feature.",
      compliance: "NIST AI RMF & EU AI Act aligned",
      generatedAt: new Date().toISOString(),
      auditId: "AUD-2026-98X4",
      standards: [
        { id: "gdpr", name: "GDPR Article 22", progress: 100, status: "Compliant" },
        { id: "soc2", name: "SOC2 Type II (CC6.1)", progress: 95, status: "Compliant" },
        { id: "iso27001", name: "ISO 27001 (A.8.2)", progress: 90, status: "Compliant" },
        { id: "nist", name: "NIST AI RMF 1.0 (TE&V)", progress: 85, status: "Action Required" },
        { id: "euai", name: "EU AI Act (Title III)", progress: 80, status: "Action Required" }
      ]
    });
  });

  // Real-Time Monitoring Data Endpoint
  app.get("/api/monitoring", (req, res) => {
    res.json({
      timestamp: new Date().toISOString(),
      metrics: {
        biasScore: 0.12,
        driftScore: 0.08,
        complianceScore: 92,
        accuracyScore: 0.91,
        predictionsPerSecond: Math.floor(Math.random() * 30) + 120,
        recentViolation: Math.random() > 0.85
      }
    });
  });

  // AI Chatbot Assistant Endpoint
  app.post("/api/chat", async (req, res) => {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const cleanMessage = message.toLowerCase().trim();

    const mockResponses: { [key: string]: string } = {
      "why is gender biased?": 
        "Gender shows a high bias risk in our audit due to a Demographic Parity difference of 11% and Disparate Impact ratio of 0.65 (violating the 80% rule). Historically, the loan approval training data has a disproportionately higher approval rate for male candidates. Additionally, 'Zip Code' behaves as a strong geographical proxy feature, propagating and reinforcing this demographic bias.",
      "why is gender high risk?": 
        "Gender shows a high bias risk in our audit due to a Demographic Parity difference of 11% and Disparate Impact ratio of 0.65 (violating the 80% rule). Historically, the loan approval training data has a disproportionately higher approval rate for male candidates. Additionally, 'Zip Code' behaves as a strong geographical proxy feature, propagating and reinforcing this demographic bias.",
      
      "explain this compliance violation.": 
        "The compliance overview flags 'NIST AI RMF 1.0' (85%) and 'EU AI Act' (80%) as 'Action Required'. Specifically: \n1. **EU AI Act Article 10**: High-risk AI systems must implement strict data governance, but the correlation of Zip Code and Gender shows proxy vulnerability. \n2. **NIST AI RMF TE&V Function**: The system lacks fully documented human oversight triggers for cases where prediction uncertainty exceeds 25%. Ensure a CISO/Compliance Officer signs off on the manual bypass rules.",
      
      "suggest mitigation strategies.": 
        "Based on Model v2.4's profile, we recommend three mitigation techniques:\n1. **Pre-processing (Reweighing)**: Modify sample weights in the training set so that underserved groups have equal representation before model training.\n2. **In-processing (Adversarial Debiasing)**: Train the predictor concurrently with an adversary network that tries to predict the protected attribute (Gender). This forces the predictor to find representations free of Gender information.\n3. **Feature Selection**: Remove high-correlation proxies like 'Zip Code' which act as proxy variables.",
      "how can i reduce bias?": 
        "Based on Model v2.4's profile, we recommend three mitigation techniques:\n1. **Pre-processing (Reweighing)**: Modify sample weights in the training set so that underserved groups have equal representation before model training.\n2. **In-processing (Adversarial Debiasing)**: Train the predictor concurrently with an adversary network that tries to predict the protected attribute (Gender). This forces the predictor to find representations free of Gender information.\n3. **Feature Selection**: Remove high-correlation proxies like 'Zip Code' which act as proxy variables.",
      
      "generate report summary.": 
        "### Executive Audit Summary - Model v2.4 (Pass with Action Items)\n\n* **Compliance Alignment**: 92% overall compliance score. Currently passing SOC2, GDPR, and ISO 27001 standards. Actions required for EU AI Act compliance.\n* **Audit Metrics**: Initial Bias Score was 0.72 (High Risk). After applying Adversarial Debiasing, the Bias Score dropped to 0.12 (84% reduction).\n* **Performance Impact**: Global accuracy shifted from 94% to 91% (a minor 3% utility trade-off).\n* **Governance Recommendation**: Immediately proceed with masking Zip Code inputs and formalize the human-in-the-loop review board before shipping to production."
    };

    // Check matches for canned queries
    let matchedResponse = "";
    for (const key of Object.keys(mockResponses)) {
      if (cleanMessage.includes(key) || key.includes(cleanMessage)) {
        matchedResponse = mockResponses[key];
        break;
      }
    }

    if (matchedResponse) {
      return res.json({ response: matchedResponse });
    }

    // Try Gemini if client is initialized
    if (aiClient) {
      try {
        console.log("Sending prompt to Gemini API...");
        const response = await aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `You are Aequitas AI, an expert AI Governance, Fair-Machine-Learning, and Compliance Assistant.
You are assisting an audit user on the Aequitas platform.
Current context of the auditor dashboard:
- Model Audited: Credit Score Classifier v2.4
- Active protected attributes: Gender (high correlation / bias risk) and Zip Code (high proxy risk).
- Overall Compliance Score: 92% (Pass with minor actions for NIST AI RMF and EU AI Act).
- Pre-mitigation Bias: 0.72 (High). Post-mitigation Bias: 0.12 (Low, via Adversarial Debiasing + Reweighing).
- Pre-mitigation Accuracy: 94%. Post-mitigation Accuracy: 91%.

User's chat history: ${JSON.stringify(history || [])}
User's message: ${message}

Provide a concise, helpful, and technically professional answer. Use markdown if helpful.`,
        });
        
        if (response && response.text) {
          return res.json({ response: response.text });
        }
      } catch (err) {
        console.error("Gemini API call failed, falling back to rule engine:", err);
      }
    }

    // Custom fallback responses
    let fallbackText = "";
    if (cleanMessage.includes("help") || cleanMessage.includes("canned") || cleanMessage.includes("questions")) {
      fallbackText = "I can help you audit model bias and trace compliance violations. Try asking:\n- *Why is Gender biased?*\n- *Explain this compliance violation.*\n- *Suggest mitigation strategies.*\n- *Generate executive summary.*";
    } else if (cleanMessage.includes("gdpr") || cleanMessage.includes("privacy")) {
      fallbackText = "Under GDPR Article 22, users have the 'right not to be subject to a decision based solely on automated processing.' Since our mitigations ensure fairness checks and manual override alerts are triggered, GDPR compliance stands at 100%.";
    } else if (cleanMessage.includes("drift") || cleanMessage.includes("monitor")) {
      fallbackText = "Our real-time monitoring streams assess prediction distribution drift using the Kolmogorov-Smirnov test. Currently, the drift score is stable at 0.08, which is well below the warning threshold of 0.15.";
    } else if (cleanMessage.includes("risk") || cleanMessage.includes("score")) {
      fallbackText = "The Overall Risk Score (82/100) is classified as High. It integrates features correlation, disparate impact violations, and compliance gaps. Once you apply the mitigation strategy, the risk score drops to 28/100 (Low Risk).";
    } else {
      fallbackText = `Thank you for asking about "${message}". As Aequitas AI Governance advisor, I can confirm that Model v2.4 has successfully completed its audit cycle. We detected a bias score of 0.72, which was mitigated down to 0.12 using Adversarial Debiasing. Compliance alignment is at 92%. Let me know if you would like me to explain the specific metrics or suggest steps to address the NIST AI RMF warning.`;
    }

    return res.json({ response: fallbackText });
  });

  // Serve static files from root
  app.use(express.static(__dirname));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();


