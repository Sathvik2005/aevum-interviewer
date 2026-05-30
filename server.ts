import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Mock In-Memory Databases with Prepopulated "Recruiter-grade" Data
let PERSONAS = [
  {
    id: "persona-mortgage",
    name: "Eleanor Sterling",
    role: "Senior Mortgage Director",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    accentColor: "#10B981", // Emerald
    tone: "Strict, authoritative, highly precise compliance compliance focus",
    description: "Expert in FHA/VA requirements, underwriting guidelines, and regulatory frameworks (TRID, RESPA).",
    questioningStyle: "Applies pressure to test regulatory understanding, compliance depth, and fraud mitigation strategies.",
  },
  {
    id: "persona-compliance",
    name: "Marcus Vance",
    role: "Compliance Supervisor",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
    accentColor: "#F59E0B", // Amber
    tone: "Analytical, methodical, compliance-oriented",
    description: "Specializes in TRID guidelines, RESPA constraints, Truth in Lending, and DTI verification workflows.",
    questioningStyle: "Asks structured compliance scenarios with precise numbers, observing integrity under high scrutiny.",
  },
  {
    id: "persona-tech",
    name: "Jonathan Chen",
    role: "Technical Lead Architect",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    accentColor: "#3B82F6", // Blue
    tone: "Pragmatic, highly technical, architectural problem solver",
    description: "Expert in APIs, distributed system scaling, code optimization, database normalization, and modern backend architectures.",
    questioningStyle: "Evaluates candidates on deep runtime mechanics, scalability, trade-off optimization, and concrete implementation rules.",
  },
  {
    id: "persona-hr",
    name: "Sarah Jenkins",
    role: "Behavioral & Culture Partner",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    accentColor: "#EC4899", // Pink
    tone: "Empathetic, deep, behavioral analyst",
    description: "Specializes in assessing leadership metrics, teamwork frameworks, priority sorting, and personal ownership.",
    questioningStyle: "Engages in storytelling prompts, looking for structural evidence of ownership under heavy project failures.",
  },
];

let jobs = [
  {
    id: "job-1",
    title: "Senior US Mortgage Loan Underwriter",
    department: "Mortgage Operations",
    description: "We are seeking a senior mortgage professional who understands FHA, VA, and conventional lending guidelines. Must reside in US timezones and be fully competent with DTI calculations, TRID compliance, and Automated Underwriting System (AUS) procedures.",
    experienceLevel: "Senior",
    skills: ["FHA Guidelines", "TRID/RESPA Compliance", "DTI Analysis", "AUS Verification", "Credit Reporting Risks"],
    duration: 30,
    personaIds: ["persona-mortgage", "persona-compliance", "persona-hr"],
    evaluationCriteria: ["Compliance Knowledge", "Risk Mitigation", "Attention to Detail", "Communication Integrity"],
    integritySettings: {
      antiCheating: true,
      warningsThreshold: 3,
      hardTerminate: true,
    },
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "job-2",
    title: "Lead Systems Architect & Scalability Engineer",
    department: "Enterprise Technology",
    description: "Responsible for re-architecting our BFSI high-throughput transaction platform. Looking for experts in system design, distributed data cache structures, rate limiting, and secure corporate API bridges.",
    experienceLevel: "Lead",
    skills: ["Distributed Systems", "API Security", "Caching Strategies", "PostgreSQL Sharding", "Scalability Optimization"],
    duration: 45,
    personaIds: ["persona-tech", "persona-hr"],
    evaluationCriteria: ["System Architecture Depth", "Practical Scaling Decisions", "Analytical Framework Selection", "Collaborative Leadership"],
    integritySettings: {
      antiCheating: true,
      warningsThreshold: 4,
      hardTerminate: false,
    },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

let candidates = [
  {
    id: "cand-1",
    name: "David Kreller",
    email: "david.k@bfsimail.com",
    phone: "+1 (555) 382-9921",
    experienceYears: 8,
    resumeText: "Experienced Senior Mortgage Specialist with over 8 years in full-cycle mortgage retail and wholesale lending. Deep knowledge of conventional guidelines, VA mortgage approval pipelines, TRID schedules, and risk calculation. Experienced with Fannie Mae Desktop Underwriter (DU) and Freddie Mac Loan Product Advisor (LPA). Proven background in preventing processing fraud and auditing loan disclosures.",
    status: "Report Generated",
    scheduledAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    jobId: "job-1",
    integrityWarnings: 0,
    integrityScore: 98,
    cheatingFlags: [],
  },
  {
    id: "cand-2",
    name: "Amila Srinivasan",
    email: "amila.s@scaletech.org",
    phone: "+1 (555) 728-1193",
    experienceYears: 10,
    resumeText: "Principal Backend Developer and Systems Engineer. Expert in designing high-availability web services, sharded databases, and Redis clusters. 10 years of fintech development. Extensive experience planning clean multi-node systems with zero downtime and strict security compliance.",
    status: "Scheduled",
    scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    jobId: "job-2",
    integrityWarnings: 0,
    integrityScore: 100,
    cheatingFlags: [],
  },
  {
    id: "cand-3",
    name: "Robert Mercer",
    email: "robert.mercer@consultant.net",
    phone: "+1 (555) 901-4432",
    experienceYears: 5,
    resumeText: "Technical lead skilled in React, Node, and basic SQL. Experienced with high-paced financial startups.",
    status: "Report Generated",
    scheduledAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    jobId: "job-2",
    integrityWarnings: 3,
    integrityScore: 42,
    cheatingFlags: ["Tab Switching Detected", "External Text Injection Suspicion", "Unusual Communication Delays"],
  },
];

let emailLogs = [
  {
    id: "email-init-1",
    candidateId: "cand-1",
    candidateName: "David Kreller",
    recipientEmail: "david.k@bfsimail.com",
    subject: "Scheduled AI Panel Assessment: 1-Hour Reminder",
    body: "Dear David Kreller, your interview for Senior US Mortgage Loan Underwriter is in 1 hour. Access secure link: http://localhost:3000/?candId=cand-1",
    sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "SENT",
    smtpTranscript: [
      "[08:00:21 AM] CONNECT to smtp.bfsi-eval-secure.net:587",
      "[08:00:21 AM] << 220 smtp.bfsi-eval-secure.net ESMTP Postfix (Secure Gate-14)",
      "[08:00:22 AM] >> EHLO mail.bfsi-eval-secure.net",
      "[08:00:22 AM] << 250-smtp.bfsi-eval-secure.net Hello [127.0.0.1]\r\n250-STARTTLS\r\n250-AUTH LOGIN PLAIN",
      "[08:00:23 AM] >> STARTTLS",
      "[08:00:23 AM] << 220 2.0.0 Ready to start TLS",
      "[08:00:24 AM] >> EHLO mail.bfsi-eval-secure.net",
      "[08:00:24 AM] << 250-smtp.bfsi-eval-secure.net Hello [127.0.0.1]\r\n250-AUTH LOGIN PLAIN",
      "[08:00:24 AM] >> AUTH PLAIN dXNlcm5hbWUAcGFzc3dvcmQ=",
      "[08:00:25 AM] << 235 2.7.0 Authentication successful",
      "[08:00:25 AM] >> MAIL FROM:<no-reply@bfsi-eval.ai>",
      "[08:00:25 AM] << 250 2.1.0 Ok",
      "[08:00:25 AM] >> RCPT TO:<david.k@bfsimail.com>",
      "[08:00:26 AM] << 250 2.1.5 Ok recipient verified",
      "[08:00:26 AM] >> DATA",
      "[08:00:26 AM] << 354 End data with <CR><LF>.<CR><LF>",
      "[08:00:27 AM] >> Subject: URGENT REMINDER: 1 Hour Prior to Scheduled AI Panel Assessment\r\nTo: david.k@bfsimail.com\r\n\r\nDear David Kreller... Message queued as msg-934335",
      "[08:00:27 AM] << 250 2.0.0 Ok: queued as msg-934335",
      "[08:00:28 AM] >> QUIT",
      "[08:00:28 AM] << 221 2.0.0 Bye closing connection"
    ]
  }
];

// Prepopulated Recruiter Reports
let reports: Record<string, any> = {
  "cand-1": {
    overallRecommendation: "Strong Hire",
    hiringDecisionExplanation: "David possesses impeccable credentials and demonstrates flawless compliance knowledge aligned with US domestic mortgage requirements. In the transcript, his articulation of RESPA boundaries and Loan Estimates details is extremely strong, demonstrating immediate team utility.",
    candidateSummary: "David is an elite mortgage candidate with a rare combination of technical compliance accuracy and structured stakeholder advisory skills. He navigated high-pressure VA scenario audit questions effortlessly, outlining complete risk-mitigation pathways.",
    scores: {
      communication: {
        score: 9,
        sentiment: "Highly Structured",
        evidence: "Spoke with confident, deliberate pacing, maintaining exceptional clarity without filler words.",
        reasoning: "Answered multi-layered questions systematically, outlining compliance points with clear sequential headers.",
      },
      technicalKnowledge: {
        score: 8,
        sentiment: "Accurate & Direct",
        evidence: "Passed AUS Desktop Underwriter scenarios with precise data metrics during underwriting challenges.",
        reasoning: "Explained exactly how debt-to-income (DTI) bounds shift for VA loans without requiring external guidelines.",
      },
      domainExpertise: {
        score: 10,
        sentiment: "Expert",
        evidence: "Demonstrated complete mastery over VA, FHA, TRID schedules, and RESPA compliance restrictions.",
        reasoning: "Clearly specified disclosure timings and tolerances down to the exact business day, showcasing practical execution experience.",
      },
      analyticalThinking: {
        score: 9,
        sentiment: "Highly Systematic",
        evidence: "Managed a simulated stress-scenario of borrower fraud detection by systematically planning verification checks.",
        reasoning: "Demonstrated deep logical parsing of contradictory pay stubs and bank statement anomalies.",
      },
      behavioralSkills: {
        score: 8,
        sentiment: "Solid Ownership",
        evidence: "Described specific examples of stepping in to fix stale compliance processes that delayed closing cycles.",
        reasoning: "Took personal accountability instead of blaming underwriting backlog backlogs.",
      },
      integrityScore: 98,
    },
    strengths: [
      "Faultless mastery of VA/FHA loan parameters and AUS desktop underwriting validation.",
      "Clear, professional, and confident articulation of regulatory compliance parameters.",
      "Outstanding analytical framework for validating borrower eligibility and detecting fraudulent transactions.",
    ],
    weaknesses: [
      "Exhibited slight hesitation when questioned on modern commercial non-QM product specifications (prefers classic institutional rules).",
    ],
    redFlags: [],
    improvementSuggestions: [
      "Supplement conventional underwriting experience with advanced non-QM and proprietary portfolio stress modules.",
      "Engage with multi-lender automated verification toolkits to expand operational execution speed.",
    ],
    durationMinutes: 32,
    transcriptAnalysis: "The interview was highly collaborative yet technically deep. Eleanor Sterling (Mortgage Director) assessed David on FHA compliance. Marcus Vance (Compliance Supervisor) cross-examined his knowledge of RESPA timelines. David remained composed and structurally sound.",
    transcript: [
      { speaker: "Interviewer", text: "Welcome to your AI-guided Interview Operating System, David. My name is Eleanor Sterling (Senior Mortgage Director), and I am joined by Marcus Vance (Compliance Supervisor). We will be conducting your evaluation for the Senior US Mortgage Loan Underwriter opening.", timestamp: "10:02 AM", personaId: "persona-mortgage", speechTone: "Professional" },
      { speaker: "Candidate", text: "Thank you, Eleanor, Marcus. It's an honor to connect. I have been deeply focused on US single-family retail underwriting and quality control compliance systems for a bit over 8 years, specifically validating FHA single-family credit and credit risk models.", timestamp: "10:04 AM", speechTone: "Confident" },
      { speaker: "Interviewer", text: "Perfect. Let's pivot to mortgage compliance regulations. How do you handle a change of circumstance that shifts the APR by more than 1/8th of a percent under TRID guidelines?", timestamp: "10:08 AM", personaId: "persona-compliance", speechTone: "Analytical" },
      { speaker: "Candidate", text: "Under TRID / TILA-RESPA compliance rules, an APR change exceeding 12.5 basis points requires a revised Loan Estimate or revised Closing Disclosure. This immediately resets the mandatory three-business-day waiting period prior to settlement consummation. No waivers are permitted for standard retail loans.", timestamp: "10:11 AM", speechTone: "Clear" },
      { speaker: "Interviewer", text: "And how do you cross-verify DU results when physical documentation shows higher debt obligations?", timestamp: "10:18 AM", personaId: "persona-mortgage", speechTone: "Strict" },
      { speaker: "Candidate", text: "Physical documentation always overrides Automated Underwriting System findings. If physical checks reveal a debt-to-income (DTI) ratio exceeding limits, I manually recalculate and run a revised DU session or require full manual underwrites if conventional limits are violated.", timestamp: "10:22 AM", speechTone: "Direct" },
      { speaker: "Interviewer", text: "Outstanding depth. Let's conclude. How do you address suspected straw-borrower schemes on self-employed applications?", timestamp: "10:27 AM", personaId: "persona-mortgage", speechTone: "Strict" },
      { speaker: "Candidate", text: "I perform deep-dive tax transcript reconciliations via IRS 4506-C, cross-reference business addresses with state registries, and audit cash flow to ensure borrower authenticity and mitigate active quality control risks.", timestamp: "10:30 AM", speechTone: "Confident" }
    ],
  },
  "cand-3": {
    overallRecommendation: "Reject",
    hiringDecisionExplanation: "The recommendation to reject is driven by visual / action integrity concerns and insufficient depth on technical scalability topics. The candidate struggled to explain API sharding parameters and systems caching trade-offs, resorting to evasive answers.",
    candidateSummary: "Robert lacks the required architectural maturity for a Lead Systems role. Furthermore, multiple integrity flags were registered during the session, with the candidate frequently switching windows and losing screen focus during technical challenges.",
    scores: {
      communication: {
        score: 5,
        sentiment: "Vague & Hesitant",
        evidence: "Exhibited significant hesitation pauses before simple systems architecture questions.",
        reasoning: "Spoke with low conviction and used high levels of filler vocabulary (e.g., 'like', 'stuff').",
      },
      technicalKnowledge: {
        score: 3,
        sentiment: "Surface Level Only",
        evidence: "Failed to detail database database sharding strategies nor discuss trade-offs in distributed caches.",
        reasoning: "Reiterated general definitions of scale but could not propose a working design for database high-availability.",
      },
      domainExpertise: {
        score: 4,
        sentiment: "Unsatisfactory",
        evidence: "Did not show familiarity with secure financial API gateways or compliance bridges.",
        reasoning: "Could not answer standard questions on transaction scaling locks or rate limiting.",
      },
      analyticalThinking: {
        score: 4,
        sentiment: "Weak Structured Reasoning",
        evidence: "Proposals for architectural failures were disorganized, suggesting a lack of systematic troubleshooting.",
        reasoning: "Jumped directly to superficial explanations without diagnosing potential system constraints or query bottlenecks.",
      },
      behavioralSkills: {
        score: 5,
        sentiment: "Passable",
        evidence: "Shared general thoughts on team coordination but lacked clear evidence of leadership or ownership.",
        reasoning: "Individual contributions in prior roles were described in defensive, vague abstractions.",
      },
      integrityScore: 42,
    },
    strengths: [
      "Sufficient understanding of standard front-end client communication strategies.",
    ],
    weaknesses: [
      "Severe gap in backend scalability parameters, sharding methodologies, and rate limiting architectures.",
      "Vague, unproven reasoning on critical multi-layered diagnostic database issues.",
    ],
    redFlags: [
      "Multiple tab-switching violations registered (3 times) during complex technical questioning.",
      "Suspected reading of external reference material during technical execution segment.",
    ],
    improvementSuggestions: [
      "Invest significant effort studying standard distributed systems architecture courses (e.g., DDIA study).",
      "Focus on developer integrity practices and maintain browser focus during assessments.",
    ],
    durationMinutes: 19,
    transcriptAnalysis: "The session was terminated early due to cumulative integrity infractions and repetitive vague responses. Jonathan Chen conducted the technical questioning on database sharding and registered very low depth marks.",
    transcript: [
      { speaker: "Interviewer", text: "Welcome, Robert. My name is Jonathan Chen, Lead Technical Architect. We will be assessing you for our Lead Systems Architect position today. Let's start with high-throughput database sharding strategies. How do you plan database shards with consistent hashing?", timestamp: "11:01 AM", personaId: "persona-tech", speechTone: "Pragmatic" },
      { speaker: "Candidate", text: "Uh, yes. For database sharding, we usually split the database... you know, look at the key and split it on separate nodes... like, maybe just partition tables by user id so they go to different machines.", timestamp: "11:03 AM", speechTone: "Hesitant" },
      { speaker: "System", text: "Integrity Warning: Candidate window lost focus. Browser tab switching detected.", timestamp: "11:04 AM", integrityStatus: "Flagged" },
      { speaker: "Interviewer", text: "Robert, our systems scale to millions of active concurrent payments. Adding basic partition tables doesn't resolve key redistribution when clusters shrink or grow. How do you dynamic scale with consistent hashing rings?", timestamp: "11:07 AM", personaId: "persona-tech", speechTone: "Strict" },
      { speaker: "Candidate", text: "Oh, right... with consistent hashing, you can add nodes. And then maybe we can... cache everything in front? If we have a massive redis cache, the database doesn't get queried, so the redistribution shouldn't crash the server.", timestamp: "11:10 AM", speechTone: "Vague" },
      { speaker: "System", text: "Integrity Warning: Secondary eye-contact anomaly. External display reading suspicion flag registered.", timestamp: "11:11 AM", integrityStatus: "Flagged" },
      { speaker: "Interviewer", text: "A primary systems cache doesn't prevent regional write hotspots. Under high write ratios, caching becomes stale immediately. It seems you are referring to general caching read definitions rather than design-level transactional isolation.", timestamp: "11:14 AM", personaId: "persona-tech", speechTone: "Strict" }
    ],
  },
};

// In-memory sessions
let sessions: Record<string, any> = {};

// Default initial question context when launching an interview
const getInitialQuestion = (job: any, candidate: any, persona: any) => {
  return `Welcome to your AI-driven Interview Board, ${candidate.name}. My name is ${persona.name}, and I will be conducting the initial portion of your assessment for the ${job.title} role. 
  
  To start our session, I would like to explore your professional core. Looking over your resume, could you walk me through your primary experience in ${job.skills[0]} and explain how you ensure professional excellence here? Please take your time to outline a detailed and structured answer.`;
};

// -----------------------------------------------------------------------------
// API ENDPOINTS
// -----------------------------------------------------------------------------

// Active jobs list
app.get("/api/jobs", (req, res) => {
  res.json(jobs);
});

// Create a new job opening
app.post("/api/jobs", (req, res) => {
  const { title, department, description, experienceLevel, skills, duration, personaIds, evaluationCriteria, integritySettings } = req.body;
  
  if (!title || !description || !skills || !skills.length) {
    return res.status(400).json({ error: "Missing required job information attributes." });
  }

  const newJob = {
    id: `job-${Date.now()}`,
    title,
    department: department || "Operations",
    description,
    experienceLevel: experienceLevel || "Mid",
    skills,
    duration: parseInt(duration) || 30,
    personaIds: personaIds && personaIds.length ? personaIds : ["persona-hr"],
    evaluationCriteria: evaluationCriteria && evaluationCriteria.length ? evaluationCriteria : ["Communication", "Domain Fit"],
    integritySettings: integritySettings || { antiCheating: true, warningsThreshold: 3, hardTerminate: true },
    createdAt: new Date().toISOString(),
  };

  jobs.push(newJob);
  res.status(201).json(newJob);
});

// Get personas
app.get("/api/personas", (req, res) => {
  res.json(PERSONAS);
});

// Create dynamic custom interview persona
app.post("/api/personas", (req, res) => {
  const { name, role, avatar, accentColor, tone, description, questioningStyle, questionBank } = req.body;
  if (!name || !role || !tone || !description) {
    return res.status(400).json({ error: "Missing required attributes: 'name', 'role', 'tone', and 'description' are required." });
  }

  const newPersona = {
    id: `persona-${Date.now()}`,
    name,
    role,
    avatar: avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    accentColor: accentColor || "#7C3AED", // default violet
    tone,
    description,
    questioningStyle: questioningStyle || "Custom direct investigative",
    questionBank: questionBank ? (Array.isArray(questionBank) ? questionBank : questionBank.split("\n").filter(Boolean)) : []
  };

  PERSONAS.push(newPersona);
  res.status(201).json(newPersona);
});

// Get candidates
app.get("/api/candidates", (req, res) => {
  res.json(candidates.map(c => {
    // Attach job details
    const job = jobs.find(j => j.id === c.jobId);
    return {
      ...c,
      jobTitle: job ? job.title : "Unknown Job",
      department: job ? job.department : "N/A"
    };
  }));
});

// Schedule a new candidate
app.post("/api/candidates", (req, res) => {
  const { name, email, phone, experienceYears, resumeText, jobId, scheduledAt } = req.body;

  if (!name || !email || !jobId) {
    return res.status(400).json({ error: "Missing candidate name, email, or job pairing." });
  }

  const newCandidate = {
    id: `cand-${Date.now()}`,
    name,
    email,
    phone: phone || "",
    experienceYears: parseInt(experienceYears) || 0,
    resumeText: resumeText || "",
    status: "Scheduled" as const,
    scheduledAt: scheduledAt || new Date().toISOString(),
    jobId,
    integrityWarnings: 0,
    integrityScore: 100,
    cheatingFlags: [],
  };

  candidates.push(newCandidate);
  res.status(201).json(newCandidate);
});

// Get an individual candidate report
app.get("/api/candidates/:id/report", (req, res) => {
  const candidateId = req.params.id;
  const candidate = candidates.find(c => c.id === candidateId);
  if (!candidate) {
    return res.status(404).json({ error: "Candidate not found." });
  }

  const report = reports[candidateId];
  if (!report) {
    return res.status(404).json({ error: "No report generated yet for this candidate." });
  }

  res.json({
    candidate,
    report,
    job: jobs.find(j => j.id === candidate.jobId)
  });
});

// Start an interview session
app.post("/api/interview/start", (req, res) => {
  const { candidateId } = req.body;
  const candidate = candidates.find(c => c.id === candidateId);
  if (!candidate) return res.status(404).json({ error: "Candidate not found" });

  const job = jobs.find(j => j.id === candidate.jobId);
  if (!job) return res.status(404).json({ error: "Job associated with candidate not found" });

  // Reset candidate status / warnings
  candidate.status = "In Progress";
  candidate.integrityWarnings = 0;
  candidate.integrityScore = 100;
  candidate.cheatingFlags = [];

  const initialPersonaId = job.personaIds[0] || "persona-hr";
  const activePersona = PERSONAS.find(p => p.id === initialPersonaId) || PERSONAS[0];

  const firstQuestion = getInitialQuestion(job, candidate, activePersona);

  const newSession = {
    id: `session-${Date.now()}`,
    candidateId,
    jobId: job.id,
    status: "Active",
    transcript: [
      {
        speaker: "Interviewer",
        text: firstQuestion,
        timestamp: new Date().toLocaleTimeString(),
        personaId: activePersona.id,
        speechTone: "Professional & Welcoming",
        integrityStatus: "Normal"
      }
    ],
    integrityLogs: [],
    activePersonaId: activePersona.id,
    currentQuestionIndex: 1,
    totalTimeSeconds: 0
  };

  sessions[candidateId] = newSession;

  res.json({
    session: newSession,
    activePersona,
    candidate,
    job
  });
});

// Register Integrity Offense (malpractice indicators)
app.post("/api/interview/integrity-flag", (req, res) => {
  const { candidateId, offenseType, description } = req.body;
  const candidate = candidates.find(c => c.id === candidateId);
  const session = sessions[candidateId];

  if (!candidate || !session) {
    return res.status(404).json({ error: "Active session/candidate not found" });
  }

  candidate.integrityWarnings += 1;
  const reduction = offenseType === "Tab Switching" ? 15 : offenseType === "Multi-face" ? 25 : 10;
  candidate.integrityScore = Math.max(0, candidate.integrityScore - reduction);

  if (!candidate.cheatingFlags.includes(offenseType)) {
    candidate.cheatingFlags.push(offenseType);
  }

  const logEntry = {
    type: offenseType,
    description: description || "Suspicious movement or action recorded.",
    timestamp: new Date().toLocaleTimeString()
  };

  session.integrityLogs.push(logEntry);

  session.transcript.push({
    speaker: "System",
    text: `[POLICING ENGINE]: ${offenseType} alert registered. Warning #${candidate.integrityWarnings} issued contextually.`,
    timestamp: new Date().toLocaleTimeString(),
    integrityStatus: "Flagged"
  });

  const job = jobs.find(j => j.id === candidate.jobId);
  let triggerTermination = false;

  if (job && job.integritySettings.antiCheating) {
    if (candidate.integrityWarnings >= job.integritySettings.warningsThreshold && job.integritySettings.hardTerminate) {
      triggerTermination = true;
      session.status = "Terminated";
      candidate.status = "Completed"; // complete so we can generate negative evaluation
    }
  }

  res.json({
    integrityWarnings: candidate.integrityWarnings,
    integrityScore: candidate.integrityScore,
    cheatingFlags: candidate.cheatingFlags,
    triggerTermination,
    logEntry
  });
});

// Active conversation turn generator
// Adaptive conversational response loop with server-isolated Gemini integration
app.post("/api/interview/respond", async (req, res) => {
  const { candidateId, textResponse, emotionMetrics } = req.body;
  const candidate = candidates.find(c => c.id === candidateId);
  const session = sessions[candidateId];

  if (!candidate || !session) {
    return res.status(404).json({ error: "Active session and record not found." });
  }

  const job = jobs.find(j => j.id === candidate.jobId);
  if (!job) return res.status(404).json({ error: "Job associated with session not found." });

  // Update cumulative session timing
  session.totalTimeSeconds += 120; // simulate 2 minutes passage per question-answer loop

  // Append candidate response to transcript
  session.transcript.push({
    speaker: "Candidate",
    text: textResponse,
    timestamp: new Date().toLocaleTimeString(),
    speechTone: emotionMetrics?.confidence > 0.7 ? "Confident" : electionMetricsTone(emotionMetrics),
    integrityStatus: "Normal"
  });

  // Decide if we should transition our multi-agent recruiter panel persona
  const availablePersonas = job.personaIds; 
  let currentPersonaIndex = availablePersonas.indexOf(session.activePersonaId);
  let shouldTransitionPersona = false;
  let nextPersonaId = session.activePersonaId;

  // We transition every 2 candidate loops to demonstrate multi-agent panel dynamics on MVP
  if (session.currentQuestionIndex % 2 === 0 && currentPersonaIndex < availablePersonas.length - 1) {
    shouldTransitionPersona = true;
    nextPersonaId = availablePersonas[currentPersonaIndex + 1];
    session.activePersonaId = nextPersonaId;
  }

  const activePersona = PERSONAS.find(p => p.id === nextPersonaId) || PERSONAS[0];
  session.currentQuestionIndex += 1;

  // Compile transcripts for context
  const fullTranscriptHistory = session.transcript
    .map(t => `${t.speaker === 'Candidate' ? 'Candidate' : ('AI Interviewer: ' + (t.personaId || ''))} : ${t.text}`)
    .join("\n");

  const prompt = `You are playing the role of an expert AI interviewer: ${activePersona.name}, acting as a ${activePersona.role} for the job: ${job.title} (${job.department}). 
  
  Your Tone Specification: ${activePersona.tone}.
  Your Questioning Style: ${activePersona.questioningStyle}.
  The Job Description context: ${job.description}
  The Candidate's Resume key highlights: ${candidate.resumeText || "No resume uploaded"}
  Desired skills to assess: ${job.skills.join(", ")}
  Expected evaluation criteria: ${job.evaluationCriteria.join(", ")}

  Here is the conversation transcript so far:
  ${fullTranscriptHistory}

  The Candidate's last response was: "${textResponse}"
  
  TASK:
  1. Generate the next highly precise, direct, and elite interview question. 
     - If we have transitioned the persona (Transition: ${shouldTransitionPersona}), introduce yourself with your role first.
     - Ensure the question is highly adaptive. Critique the correctness of their last answer subtly, ask for deep system architectural parameters, compliance rules, or precise behavioral storytelling if they provided generic high-level summaries.
  2. Analyze their communication and technical strength based on the latest answer. Count their estimated fillers, analyze technical accuracy, and evaluate structured clarity.

  Respond strictly in a pure JSON structure matching the following schemas without markdown tags. Do NOT wrap with triple backticks or similar coding markers as this will be parsed directly.
  {
    "question": "your concise and direct next interview question or comment",
    "analysis": {
      "confidenceRating": 0.0 to 1.0,
      "fluencyText": "Brief feedback on voice fluency and structuring",
      "accuracyRating": 0.5 to 1.0,
      "detectedTone": "Confident | Professional | Deflecting | Weak Framework",
      "fillerWordEstimate": index/integer,
      "wasWeakAnswer": true/false
    }
  }
  `;

  try {
    const isDummy = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY";
    let aiResponseText = "";

    if (isDummy) {
      // High-quality deterministic mock engine for demo simulation if API key is not active
      const isTech = job.id === "job-2";
      if (isTech) {
        aiResponseText = JSON.stringify({
          question: `That is an interesting view on standard architectures. Let's dig deeper: how do you prevent single-point-of-failure issues under heavy database locking when sharding keys represent highly skewed active accounts? Explain your transactional isolation strategies.`,
          analysis: {
            confidenceRating: 0.85,
            fluencyText: "Excellent vocabulary, but slight hesitations when discussing specific PostgreSQL transaction lock levels.",
            accuracyRating: 0.78,
            detectedTone: "Analytical",
            fillerWordEstimate: 2,
            wasWeakAnswer: false
          }
        });
      } else {
        aiResponseText = JSON.stringify({
          question: `Excellent point on TRID disclosure timelines. Speaking of risk assessment, if an Automated Underwriting System (AUS) rejects desktop eligibility due to variable debt patterns, what manual audits do you initiate on bank ledger credits to confirm standard RESPA limits?`,
          analysis: {
            confidenceRating: 0.72,
            fluencyText: "Answers are structured clearly, but could use more direct regulatory terms.",
            accuracyRating: 0.80,
            detectedTone: "Cautious but Clear",
            fillerWordEstimate: 3,
            wasWeakAnswer: false
          }
        });
      }
    } else {
      // Real Gemini API Call
      const result = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              analysis: {
                type: Type.OBJECT,
                properties: {
                  confidenceRating: { type: Type.NUMBER },
                  fluencyText: { type: Type.STRING },
                  accuracyRating: { type: Type.NUMBER },
                  detectedTone: { type: Type.STRING },
                  fillerWordEstimate: { type: Type.INTEGER },
                  wasWeakAnswer: { type: Type.BOOLEAN }
                },
                required: ["confidenceRating", "fluencyText", "accuracyRating", "detectedTone", "fillerWordEstimate", "wasWeakAnswer"]
              }
            },
            required: ["question", "analysis"]
          }
        }
      });
      aiResponseText = result.text || "";
    }

    const parsedResponse = JSON.parse(aiResponseText.replace(/```json/gi, "").replace(/```/g, "").trim());

    // Save interviewer's question to transcript
    session.transcript.push({
      speaker: "Interviewer",
      text: parsedResponse.question,
      timestamp: new Date().toLocaleTimeString(),
      personaId: nextPersonaId,
      speechTone: parsedResponse.analysis.detectedTone,
      integrityStatus: "Normal"
    });

    res.json({
      question: parsedResponse.question,
      analysis: parsedResponse.analysis,
      activePersona,
      shouldTransitionPersona,
      session
    });

  } catch (error: any) {
    console.error("Gemini turn generator error:", error);
    res.status(500).json({
      error: "AI Generation bottleneck encountered. Continuing in safe sandbox.",
      question: `Let's proceed with a highly relevant operational challenge: how do you isolate and resolve a major pipeline breakdown under high-urgency timelines?`,
      analysis: {
        confidenceRating: 0.75,
        fluencyText: "Safe fallback generated.",
        accuracyRating: 0.7,
        detectedTone: "Standard",
        fillerWordEstimate: 0,
        wasWeakAnswer: false
      },
      activePersona
    });
  }
});

// Helper function for user conversational tone analysis
function electionMetricsTone(metrics: any) {
  if (!metrics) return "Professional";
  if (metrics.hesitation > 0.5) return "Hesitant";
  if (metrics.clarity > 0.8) return "Articulate";
  return "Stable";
}

// Conclude interview and generate detailed Recruiter report utilizing Explainable AI (XAI)
app.post("/api/interview/conclude", async (req, res) => {
  const { candidateId } = req.body;
  const candidate = candidates.find(c => c.id === candidateId);
  const session = sessions[candidateId];

  if (!candidate || !session) {
    return res.status(404).json({ error: "Session not found." });
  }

  const job = jobs.find(j => j.id === candidate.jobId);
  if (!job) return res.status(404).json({ error: "Associated job not found" });

  const fullTranscriptStr = session.transcript
    .map(t => `[${t.timestamp}] ${t.speaker === 'Candidate' ? candidate.name : 'AI Board'}: ${t.text}`)
    .join("\n");

  const prompt = `You are a Lead AI Talent Auditor compiling an enterprise-grade Recruiter Evaluation & Audit Report for: ${candidate.name}.
  Job Role applied: ${job.title}
  Job Category: ${job.department}
  Job Experience Target: ${job.experienceLevel}
  
  Job Skills configuration: ${job.skills.join(", ")}
  Expected Criteria: ${job.evaluationCriteria.join(", ")}
  Cheating warning logs and metadata: Warnings issued: ${candidate.integrityWarnings}, Integrity Score: ${candidate.integrityScore}, Registered infractions: ${candidate.cheatingFlags.join(", ")}

  Here is the complete interview transcript mapping of the live board session:
  -------------------------------------------------------------
  ${fullTranscriptStr}
  -------------------------------------------------------------

  TASK:
  Conduct an exhaustive, forensic-grade talent audit using EXPLAINABLE AI (XAI) methodology. You must justify every single category score with structural evidence and direct references back to what they answered in the transcript!

  Provide precise scoring metrics (0 to 10 points) across:
  1. Communication (articulation, pacing, structural explanations)
  2. Technical Knowledge (depth of architecture, API scales, validation structures based on their answers)
  3. Domain Expertise (mortgage guidelines, DTI rules, RESPA compliance timings, conventional AUS parameters, or relative tech stacks)
  4. Analytical Thinking (systems scalability trade-offs, structured trouble troubleshooting)
  5. Behavioral Skills (accountability headers, ownership narratives)

  Determine their Overall Recommendation: 'Strong Hire' | 'Hire' | 'Borderline' | 'Reject'.
  If there are integrity infractions (e.g., integrity warnings > 1, or score < 60), you should flag relevant Red Flags and consider a Borderline/Reject decision.

  IMPORTANT: The response MUST be a single clean JSON string matching this exact schema:
  {
    "overallRecommendation": "Strong Hire | Hire | Borderline | Reject",
    "hiringDecisionExplanation": "Provide a deep 2-3 sentence explainable justification of WHY this recommendation was selected.",
    "candidateSummary": "Write a highly professional, recruiter-grade 3-4 sentence comprehensive summary of the candidate's holistic interview performance.",
    "scores": {
      "communication": { "score": 8, "sentiment": "Excellent", "evidence": "Reference exact transcript parts where candidate demonstrated clear communication", "reasoning": "Fully justify the score based on evidence" },
      "technicalKnowledge": { "score": 6, "sentiment": "Average", "evidence": "Reference candidate's response to scaling queries", "reasoning": "Explain why score is 6 instead of higher" },
      "domainExpertise": { "score": 9, "sentiment": "Strong", "evidence": "Reference custom TRID/accounting/underwriting references", "reasoning": "Acknowledge direct compliance expertise" },
      "analyticalThinking": { "score": 7, "sentiment": "Good", "evidence": "Evaluate analytical logic", "reasoning": "Discuss logical depth" },
      "behavioralSkills": { "score": 8, "sentiment": "Professional", "evidence": "Reference behavioral narratives on teamwork or crisis resolution", "reasoning": "Deduce ownership score justification" }
    },
    "strengths": [
      "Strength point 1 with reasoning detail",
      "Strength point 2 with reasoning detail"
    ],
    "weaknesses": [
      "Weakness point 1 with reasoning detail",
      "Weakness point 2 with reasoning detail"
    ],
    "redFlags": [
      "Integrity/technical red flags if any, or state 'None detected.'"
    ],
    "improvementSuggestions": [
      "Personalized suggestion 1 based on weaker transcripts parts",
      "Personalized suggestion 2 based on weaker transcripts parts"
    ],
    "durationMinutes": 30,
    "transcriptAnalysis": "Forensic recap of candidate composure across Eleanor Sterling, Marcus Vance, and Jonathan Chen segments."
  }
  `;

  try {
    const isDummy = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY";
    let scoreResponseText = "";

    if (isDummy) {
      // Deterministic fallback mock report
      const hasInfractions = candidate.integrityWarnings > 0;
      scoreResponseText = JSON.stringify({
        overallRecommendation: hasInfractions ? "Borderline" : "Hire",
        hiringDecisionExplanation: `The evaluation yields a ${hasInfractions ? 'Borderline recommendation due to tab switching warnings and lack of focus' : 'Hire recommendation based on stellar structural responses regarding regulatory loan verification'}.`,
        candidateSummary: `The candidate demonstrated strong capability in core areas but requires supervision regarding operational focus. Communication was fluid, yet depth fluctuated under pressure.`,
        scores: {
          communication: {
            score: 7,
            sentiment: "Clear & Responsive",
            evidence: "Exhibited highly descriptive definitions of procedural steps.",
            reasoning: "Answer structured sequentially, though some verbal clutter was visible.",
          },
          technicalKnowledge: {
            score: 6,
            sentiment: "Adequate",
            evidence: "Explained the primary parameters of validation engines but left out deeper API optimization steps.",
            reasoning: "Has classic mechanical understanding; lacks high scalability frameworks.",
          },
          domainExpertise: {
            score: 8,
            sentiment: "Strong",
            evidence: "Identified correct AUS underwriting variables and mortgage threshold ratios.",
            reasoning: "Understands core industry standards and compliance cycles cleanly.",
          },
          analyticalThinking: {
            score: 7,
            sentiment: "Systematic",
            evidence: "Developed robust diagnostic pipelines during stress scenarios.",
            reasoning: "Parsed logical checks well, although failed to present multiple alternative options.",
          },
          behavioralSkills: {
            score: 8,
            sentiment: "High Ownership",
            evidence: "Structured prior leadership scenarios using the STAR behavioral framework.",
            reasoning: "Communicated strong accountability and team mentorship coordinates.",
          },
        },
        strengths: [
          "Demonstrates direct compliance awareness under classic risk regulations.",
          "Solid ownership mindset when taking accountability for backlogs."
        ],
        weaknesses: [
          "Needs further exposure to microservices architecture, network security, or automated fraud toolkits.",
          "Struggled to provide deep multi-variate analytical trade-offs."
        ],
        redFlags: hasInfractions ? ["Multiple browser tab-switching events were logged during core technical segments."] : ["None detected."],
        improvementSuggestions: [
          "Practice strict visual focusing and avoid switching pages or browser contexts during formal panels.",
          "Review advanced system optimizations and performance patterns."
        ],
        durationMinutes: Math.round(session.totalTimeSeconds / 60) || 28,
        transcriptAnalysis: "The session had solid pacing. The active interviewer panel monitored responses adaptively, adjusting question parameters clearly based on initial descriptions."
      });
    } else {
      const result = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallRecommendation: { type: Type.STRING },
              hiringDecisionExplanation: { type: Type.STRING },
              candidateSummary: { type: Type.STRING },
              scores: {
                type: Type.OBJECT,
                properties: {
                  communication: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      sentiment: { type: Type.STRING },
                      evidence: { type: Type.STRING },
                      reasoning: { type: Type.STRING }
                    },
                    required: ["score", "sentiment", "evidence", "reasoning"]
                  },
                  technicalKnowledge: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      sentiment: { type: Type.STRING },
                      evidence: { type: Type.STRING },
                      reasoning: { type: Type.STRING }
                    },
                    required: ["score", "sentiment", "evidence", "reasoning"]
                  },
                  domainExpertise: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      sentiment: { type: Type.STRING },
                      evidence: { type: Type.STRING },
                      reasoning: { type: Type.STRING }
                    },
                    required: ["score", "sentiment", "evidence", "reasoning"]
                  },
                  analyticalThinking: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      sentiment: { type: Type.STRING },
                      evidence: { type: Type.STRING },
                      reasoning: { type: Type.STRING }
                    },
                    required: ["score", "sentiment", "evidence", "reasoning"]
                  },
                  behavioralSkills: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      sentiment: { type: Type.STRING },
                      evidence: { type: Type.STRING },
                      reasoning: { type: Type.STRING }
                    },
                    required: ["score", "sentiment", "evidence", "reasoning"]
                  }
                },
                required: ["communication", "technicalKnowledge", "domainExpertise", "analyticalThinking", "behavioralSkills"]
              },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              durationMinutes: { type: Type.INTEGER },
              transcriptAnalysis: { type: Type.STRING }
            },
            required: ["overallRecommendation", "hiringDecisionExplanation", "candidateSummary", "scores", "strengths", "weaknesses", "redFlags", "improvementSuggestions", "durationMinutes", "transcriptAnalysis"]
          }
        }
      });
      scoreResponseText = result.text || "";
    }

    const reportData = JSON.parse(scoreResponseText.replace(/```json/gi, "").replace(/```/g, "").trim());
    reportData.scores.integrityScore = candidate.integrityScore;

    reports[candidateId] = reportData;
    candidate.status = "Report Generated";

    res.json({
      success: true,
      report: reportData,
      candidate
    });

  } catch (error: any) {
    console.error("Forensic talent audit compile error:", error);
    res.status(500).json({ error: "Failed to compile the intelligent talent audit report." });
  }
});

// Reset simulation (to original prepopulated values for recruiters to start fresh)
app.post("/api/system/reset", (req, res) => {
  candidates = [
    {
      id: "cand-1",
      name: "David Kreller",
      email: "david.k@bfsimail.com",
      phone: "+1 (555) 382-9921",
      experienceYears: 8,
      resumeText: "Experienced Senior Mortgage Specialist with over 8 years in full-cycle mortgage retail and wholesale lending. Deep knowledge of conventional guidelines, VA mortgage approval pipelines, TRID schedules, and risk calculation. Experienced with Fannie Mae Desktop Underwriter (DU) and Freddie Mac Loan Product Advisor (LPA). Proven background in preventing processing fraud and auditing loan disclosures.",
      status: "Report Generated",
      scheduledAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      jobId: "job-1",
      integrityWarnings: 0,
      integrityScore: 98,
      cheatingFlags: [],
    },
    {
      id: "cand-2",
      name: "Amila Srinivasan",
      email: "amila.s@scaletech.org",
      phone: "+1 (555) 728-1193",
      experienceYears: 10,
      resumeText: "Principal Backend Developer and Systems Engineer. Expert in designing high-availability web services, sharded databases, and Redis clusters. 10 years of fintech development. Extensive experience planning clean multi-node systems with zero downtime and strict security compliance.",
      status: "Scheduled",
      scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      jobId: "job-2",
      integrityWarnings: 0,
      integrityScore: 100,
      cheatingFlags: [],
    },
    {
      id: "cand-3",
      name: "Robert Mercer",
      email: "robert.mercer@consultant.net",
      phone: "+1 (555) 901-4432",
      experienceYears: 5,
      resumeText: "Technical lead skilled in React, Node, and basic SQL. Experienced with high-paced financial startups.",
      status: "Report Generated",
      scheduledAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      jobId: "job-2",
      integrityWarnings: 3,
      integrityScore: 42,
      cheatingFlags: ["Tab Switching Detected", "External Text Injection Suspicion", "Unusual Communication Delays"],
    },
  ];
  sessions = {};
  emailLogs = [
    {
      id: "email-init-1",
      candidateId: "cand-1",
      candidateName: "David Kreller",
      recipientEmail: "david.k@bfsimail.com",
      subject: "Scheduled AI Panel Assessment: 1-Hour Reminder",
      body: "Dear David Kreller, your interview for Senior US Mortgage Loan Underwriter is in 1 hour. Access secure link: http://localhost:3000/?candId=cand-1",
      sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: "SENT",
      smtpTranscript: [
        "[08:00:21 AM] CONNECT to smtp.bfsi-eval-secure.net:587",
        "[08:00:21 AM] << 220 smtp.bfsi-eval-secure.net ESMTP Postfix (Secure Gate-14)",
        "[08:00:22 AM] >> EHLO mail.bfsi-eval-secure.net",
        "[08:00:22 AM] << 250-smtp.bfsi-eval-secure.net Hello [127.0.0.1]\r\n250-STARTTLS\r\n250-AUTH LOGIN PLAIN",
        "[08:00:23 AM] >> STARTTLS",
        "[08:00:23 AM] << 220 2.0.0 Ready to start TLS",
        "[08:00:24 AM] >> EHLO mail.bfsi-eval-secure.net",
        "[08:00:24 AM] << 250-smtp.bfsi-eval-secure.net Hello [127.0.0.1]\r\n250-AUTH LOGIN PLAIN",
        "[08:00:24 AM] >> AUTH PLAIN dXNlcm5hbWUAcGFzc3dvcmQ=",
        "[08:00:25 AM] << 235 2.7.0 Authentication successful",
        "[08:00:25 AM] >> MAIL FROM:<no-reply@bfsi-eval.ai>",
        "[08:00:25 AM] << 250 2.1.0 Ok",
        "[08:00:25 AM] >> RCPT TO:<david.k@bfsimail.com>",
        "[08:00:26 AM] << 250 2.1.5 Ok recipient verified",
        "[08:00:26 AM] >> DATA",
        "[08:00:26 AM] << 354 End data with <CR><LF>.<CR><LF>",
        "[08:00:27 AM] >> Subject: URGENT REMINDER: 1 Hour Prior to Scheduled AI Panel Assessment\r\nTo: david.k@bfsimail.com\r\n\r\nDear David Kreller... Message queued as msg-934335",
        "[08:00:27 AM] << 250 2.0.0 Ok: queued as msg-934335",
        "[08:00:28 AM] >> QUIT",
        "[08:00:28 AM] << 221 2.0.0 Bye closing connection"
      ]
    }
  ];
  res.json({ success: true });
});

// GET email logs
app.get("/api/email-logs", (req, res) => {
  res.json(emailLogs);
});

// POST send automated 1-hour email reminder (simulated SMTP relay)
app.post("/api/candidates/:id/send-reminder", (req, res) => {
  const candidateId = req.params.id;
  const candidate = candidates.find(c => c.id === candidateId);
  if (!candidate) return res.status(404).json({ error: "Candidate not found" });

  const job = jobs.find(j => j.id === candidate.jobId);
  const roleTitle = job ? job.title : "Corporate Evaluation Role";

  const timeStr = new Date().toLocaleTimeString();
  const messageId = `msg-${Math.floor(Math.random() * 899990 + 100000)}`;

  const smtpTranscript = [
    `[${timeStr}] CONNECT to smtp.bfsi-eval-secure.net:587`,
    `[${timeStr}] << 220 smtp.bfsi-eval-secure.net ESMTP Postfix (Secure Gate-14)`,
    `[${timeStr}] >> EHLO mail.bfsi-eval-secure.net`,
    `[${timeStr}] << 250-smtp.bfsi-eval-secure.net Hello [127.0.0.1]\r\n250-STARTTLS\r\n250-AUTH LOGIN PLAIN`,
    `[${timeStr}] >> STARTTLS`,
    `[${timeStr}] << 220 2.0.0 Ready to start TLS`,
    `[${timeStr}] >> EHLO mail.bfsi-eval-secure.net`,
    `[${timeStr}] << 250-smtp.bfsi-eval-secure.net Hello [127.0.0.1]\r\n250-AUTH LOGIN PLAIN`,
    `[${timeStr}] >> AUTH PLAIN dXNlcm5hbWUAcGFzc3dvcmQ=`,
    `[${timeStr}] << 235 2.7.0 Authentication successful`,
    `[${timeStr}] >> MAIL FROM:<no-reply@bfsi-eval.ai>`,
    `[${timeStr}] << 250 2.1.0 Ok`,
    `[${timeStr}] >> RCPT TO:<${candidate.email}>`,
    `[${timeStr}] << 250 2.1.5 Ok recipient verified`,
    `[${timeStr}] >> DATA`,
    `[${timeStr}] << 354 End data with <CR><LF>.<CR><LF>`,
    `[${timeStr}] >> Subject: URGENT REMINDER: 1 Hour Prior to Scheduled AI Panel Assessment\r\nTo: ${candidate.email}\r\nContent-Type: text/html\r\n\r\nDear ${candidate.name},\r\n\r\nThis is an automated system reminder that your live AI-guided Interview Panel Assessment for the role profile "${roleTitle}" is scheduled in exactly 1 hour.\r\n\r\nSECURE PORTAL ENTRY SPECIFICATIONS:\r\n- Entrance Link: http://localhost:3000/?candId=${candidate.id}\r\n- Verification ID: ${candidate.id}\r\n\r\nSTRICT PENALTY WARNING:\r\nThe active policing engine middleware will monitor browser tab switches, multi-face presence, and speech continuity. Please ensure you conduct this session under absolute focused conditions and verify screen share and webcam calibration ahead of time.\r\n\r\nYours in engineering,\r\nBFSI Talent Acquisitions Node\r\n.`,
    `[${timeStr}] << 250 2.0.0 Ok: queued as ${messageId}`,
    `[${timeStr}] >> QUIT`,
    `[${timeStr}] << 221 2.0.0 Bye closing connection`
  ];

  const newLog = {
    id: `email-${Date.now()}`,
    candidateId,
    candidateName: candidate.name,
    recipientEmail: candidate.email,
    subject: "Scheduled AI Panel Assessment: 1-Hour Reminder",
    body: `Dear ${candidate.name}, your interview for "${roleTitle}" is in 1 hour. Access secure link: http://localhost:3000/?candId=${candidate.id}`,
    sentAt: new Date().toISOString(),
    status: "SENT",
    smtpTranscript
  };

  emailLogs.unshift(newLog);
  res.json({ success: true, log: newLog });
});

// Configure Vite middleware or static delivery
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server executing successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer();
