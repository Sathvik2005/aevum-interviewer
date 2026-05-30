export interface JobOpening {
  id: string;
  title: string;
  department: string;
  description: string;
  experienceLevel: 'Junior' | 'Mid' | 'Senior' | 'Lead';
  skills: string[];
  duration: number; // in minutes
  personaIds: string[]; // multi-agent support
  evaluationCriteria: string[];
  integritySettings: {
    antiCheating: boolean; // detect tab switch, mic anomalies, etc.
    warningsThreshold: number;
    hardTerminate: boolean;
  };
  createdAt: string;
}

export interface InterviewPersona {
  id: string;
  name: string;
  role: string;
  avatar: string;
  accentColor: string;
  tone: string;
  description: string;
  questioningStyle: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  experienceYears: number;
  resumeText?: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Report Generated';
  scheduledAt: string;
  jobId: string;
  integrityWarnings: number;
  integrityScore: number; // 0 - 100
  cheatingFlags: string[];
}

export interface InterviewSession {
  id: string;
  candidateId: string;
  jobId: string;
  status: 'Active' | 'Paused' | 'Terminated' | 'Finished';
  transcript: {
    speaker: 'Interviewer' | 'Candidate' | 'System';
    text: string;
    timestamp: string;
    personaId?: string; // which agent asked it
    speechTone?: string; // analyzed tone e.g., Confident, Hesitant, Clear
    integrityStatus?: 'Normal' | 'Flagged';
  }[];
  integrityLogs: {
    type: string;
    description: string;
    timestamp: string;
  }[];
  activePersonaId: string;
  currentQuestionIndex: number;
  totalTimeSeconds: number;
}

export interface ScoreCategory {
  score: number; // 0-10
  sentiment: string;
  evidence: string;
  reasoning: string;
}

export interface RecruiterReport {
  overallRecommendation: 'Strong Hire' | 'Hire' | 'Borderline' | 'Reject';
  hiringDecisionExplanation: string;
  candidateSummary: string;
  scores: {
    communication: ScoreCategory;
    technicalKnowledge: ScoreCategory;
    domainExpertise: ScoreCategory;
    analyticalThinking: ScoreCategory;
    behavioralSkills: ScoreCategory;
    integrityScore: number; // 0 - 100
  };
  strengths: string[];
  weaknesses: string[];
  redFlags: string[];
  improvementSuggestions: string[];
  durationMinutes: number;
  transcriptAnalysis: string;
}
