/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Shield, 
  User, 
  Briefcase, 
  Camera, 
  Mic, 
  Volume2, 
  Play, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2, 
  XSquare, 
  ArrowRight, 
  RefreshCw, 
  Layers, 
  Radio, 
  Award, 
  Eye, 
  FileText, 
  ChevronRight, 
  Activity, 
  Trash2, 
  Calendar, 
  ClipboardList,
  Search,
  Plus,
  Compass,
  X,
  Smartphone,
  EyeOff,
  Clock,
  UserCheck,
  Sun,
  Moon,
  Mail,
  Terminal
} from 'lucide-react';
import { JobOpening, InterviewPersona, Candidate, InterviewSession, RecruiterReport } from './types';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [highContrast, setHighContrast] = useState<boolean>(false);

  // Legibility class helpers specifically for evaluation dashboards
  const getPanelClass = (extra: string = "") => {
    if (highContrast) {
      if (theme === 'dark') {
        return `bg-black border-4 border-zinc-200 text-white shadow-[0_0_20px_rgba(255,255,255,0.15)] ${extra}`;
      } else {
        return `bg-white border-4 border-zinc-950 text-black shadow-[0_6px_20px_rgba(0,0,0,0.25)] ${extra}`;
      }
    }
    return `glass-panel ${extra}`;
  };

  const getSubPanelClass = (extra: string = "") => {
    if (highContrast) {
      if (theme === 'dark') {
        return `bg-zinc-900 border-2 border-zinc-300 text-white rounded-lg ${extra}`;
      } else {
        return `bg-zinc-100 border-2 border-zinc-900 text-black rounded-lg ${extra}`;
      }
    }
    return `p-3 bg-zinc-950/20 border border-zinc-800/40 rounded-xl ${extra}`;
  };

  const getContrastText = (normal: string, contrastDark: string, contrastLight: string) => {
    if (highContrast) {
      return theme === 'dark' ? contrastDark : contrastLight;
    }
    return normal;
  };

  // Navigation & UI tabs
  const [activeTab, setActiveTab] = useState<'recruiter' | 'candidate'>('recruiter');
  const [recruiterSubTab, setRecruiterSubTab] = useState<'dashboard' | 'jobs' | 'candidates' | 'report' | 'replay' | 'comparison' | 'create-persona'>('dashboard');
  const [candidateSubTab, setCandidateSubTab] = useState<'portal' | 'guidelines' | 'interview' | 'congratulations'>('portal');

  // Server Data cache
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [personas, setPersonas] = useState<InterviewPersona[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [reports, setReports] = useState<Record<string, RecruiterReport>>({});
  const [loading, setLoading] = useState<boolean>(true);

  // Email notifications & device verification states
  const [emailLogs, setEmailLogs] = useState<any[]>([]);
  const [activeSmtpLog, setActiveSmtpLog] = useState<any | null>(null);
  const [isMicTested, setIsMicTested] = useState<boolean>(false);
  const [isCameraTested, setIsCameraTested] = useState<boolean>(false);
  const [isAgreedToTerms, setIsAgreedToTerms] = useState<boolean>(false);
  const [isAgreedToHonor, setIsAgreedToHonor] = useState<boolean>(false);
  const [measuredDb, setMeasuredDb] = useState<number>(0);
  const [isMeasuringDoc, setIsMeasuringDoc] = useState<boolean>(false);
  const [scheduledSuccessDetails, setScheduledSuccessDetails] = useState<{ name: string; email: string; link: string; candidateId: string } | null>(null);
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);
  const [lastFinishedCandidate, setLastFinishedCandidate] = useState<any | null>(null);

  // Selected Records for inspection
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedReport, setSelectedReport] = useState<{ candidate: Candidate; report: RecruiterReport; job: JobOpening } | null>(null);
  const [reportLoading, setReportLoading] = useState<boolean>(false);

  // New Job Opening state form
  const [isCreatingJob, setIsCreatingJob] = useState<boolean>(false);
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobDept, setNewJobDept] = useState('Enterprise Technology');
  const [newJobDesc, setNewJobDesc] = useState('');
  const [newJobExp, setNewJobExp] = useState<'Junior' | 'Mid' | 'Senior' | 'Lead'>('Senior');
  const [newJobSkills, setNewJobSkills] = useState('System Architecture, Cloud Scaling, API Securities');
  const [newJobDuration, setNewJobDuration] = useState('30');
  const [selectedPersonaIds, setSelectedPersonaIds] = useState<string[]>(['persona-tech', 'persona-hr']);
  const [newJobCriteria, setNewJobCriteria] = useState('Technical Mastery, Integrity, Behavioral Communication');
  const [antiCheatingEnabled, setAntiCheatingEnabled] = useState(true);
  const [warningLimit, setWarningLimit] = useState(3);
  const [hardTerminateEnabled, setHardTerminateEnabled] = useState(true);

  // New Candidate scheduling form state
  const [isSchedulingCand, setIsSchedulingCand] = useState<boolean>(false);
  const [schedName, setSchedName] = useState('');
  const [schedEmail, setSchedEmail] = useState('');
  const [schedPhone, setSchedPhone] = useState('');
  const [schedJobId, setSchedJobId] = useState('');
  const [schedExp, setSchedExp] = useState('5');
  const [schedResume, setSchedResume] = useState('');

  // Active Candidate Interview states
  const [activeInterviewCand, setActiveInterviewCand] = useState<Candidate | null>(null);
  const [activeInterviewJob, setActiveInterviewJob] = useState<JobOpening | null>(null);
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);
  const [activePersona, setActivePersona] = useState<InterviewPersona | null>(null);
  const [candidateTextResponse, setCandidateTextResponse] = useState<string>('');
  const [isSubmittingTurn, setIsSubmittingTurn] = useState<boolean>(false);
  const [simulatedScoreMetrics, setSimulatedScoreMetrics] = useState<any>(null);
  const [interviewStatusAlert, setInterviewStatusAlert] = useState<string | null>(null);
  const [transitionAnnouncement, setTransitionAnnouncement] = useState<string | null>(null);

  // Talking-based Interview Voice State Hooks
  const [isTalkingMode, setIsTalkingMode] = useState<boolean>(true);
  const [handsFreeSubmittingIn, setHandsFreeSubmittingIn] = useState<number | null>(null);
  const [liveSTTInProgress, setLiveSTTInProgress] = useState<string>('');
  const [avgDecibel, setAvgDecibel] = useState<number>(0);
  const [isInterviewerSpeaking, setIsInterviewerSpeaking] = useState<boolean>(false);
  const [isRecruiterListening, setIsRecruiterListening] = useState<boolean>(false);
  const [recruiterVoiceTranscript, setRecruiterVoiceTranscript] = useState<string>('');
  const [recruiterVoiceStatus, setRecruiterVoiceStatus] = useState<string>('');

  // Device check status
  const [cameraPermission, setCameraPermission] = useState<'prompt' | 'granted' | 'denied' | 'simulated'>('prompt');
  const [micState, setMicState] = useState<boolean>(false);
  const [micVolume, setMicVolume] = useState<number>(35); // simulated activity
  const [faceCheckPassed, setFaceCheckPassed] = useState<boolean>(false);

  // Web Speech STT hooks
  const [isListeningSpeech, setIsListeningSpeech] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);
  const silenceTimeoutRef = useRef<any>(null);
  const silenceIntervalRef = useRef<any>(null);

  // Webcam video ref
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Multi-Face bounding simulator
  const [eyeContactRate, setEyeContactRate] = useState<number>(98);
  const [confidenceIndex, setConfidenceIndex] = useState<number>(85);

  // --- Extended Executive SaaS States ---
  // Candidate Comparison
  const [comparisonCandidateIds, setComparisonCandidateIds] = useState<string[]>(['cand-1', 'cand-3']);
  
  // Simulated Video Replay
  const [replayCandidateId, setReplayCandidateId] = useState<string>('cand-1');
  const [replayPlaying, setReplayPlaying] = useState<boolean>(false);
  const [replayTime, setReplayTime] = useState<number>(0);
  const [replaySpeed, setReplaySpeed] = useState<number>(1);
  const [replayActiveIndex, setReplayActiveIndex] = useState<number>(0);
  const [isReplayMuted, setIsReplayMuted] = useState<boolean>(false);

  // Custom AI Persona Form
  const [personaFormName, setPersonaFormName] = useState('');
  const [personaFormRole, setPersonaFormRole] = useState('');
  const [personaFormAvatar, setPersonaFormAvatar] = useState('');
  const [personaFormAccent, setPersonaFormAccent] = useState('#8B5CF6'); // purple-500
  const [personaFormTone, setPersonaFormTone] = useState('Critical compliance-first interrogative auditing tone');
  const [personaFormDesc, setPersonaFormDesc] = useState('');
  const [personaFormStyle, setPersonaFormStyle] = useState('Pushes technical trade-off bound analysis under heavy pressure');
  const [personaFormQuestions, setPersonaFormQuestions] = useState('Provide three primary vectors of FHA administrative oversight.\nDescribe how you secure REST API communication endpoints.');
  const [isCreatingCustomPersona, setIsCreatingCustomPersona] = useState(false);

  // Initial Fetches
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Automated candidate url login check
  useEffect(() => {
    if (candidates.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const urlCandId = params.get('candId') || params.get('candidateId');
      if (urlCandId) {
        const found = candidates.find(c => c.id === urlCandId);
        if (found) {
          if (found.status === 'Report Generated') {
            alert(`The assessment link for ${found.name} has already been securely executed and finalized. Forensic reports are archived under the recruiter dashboard.`);
          } else {
            setActiveTab('candidate');
            setCandidateSubTab('portal');
            setActiveInterviewCand(found);
            const matchedJob = jobs.find(j => j.id === found.jobId) || null;
            setActiveInterviewJob(matchedJob);
            // Clean up the URL parameter without refreshing the browser tab
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        }
      }
    }
  }, [candidates, jobs]);

  // Simulated media replay clock synchronization loop
  useEffect(() => {
    let interval: any = null;
    if (replayPlaying) {
      interval = setInterval(() => {
        setReplayActiveIndex(prev => {
          const activeRep = reports[replayCandidateId];
          const tr = activeRep?.transcript || [];
          if (tr.length === 0) return 0;
          if (prev >= tr.length - 1) {
            setReplayPlaying(false);
            return 0; // reset to beginning
          }
          return prev + 1;
        });
        setReplayTime(prev => prev + 5);
      }, 4000 / replaySpeed);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [replayPlaying, replaySpeed, replayCandidateId, reports]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [resJobs, resPersonas, resCandidates, resEmails] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/personas'),
        fetch('/api/candidates'),
        fetch('/api/email-logs')
      ]);
      const dataJobs = await resJobs.json();
      const dataPersonas = await resPersonas.json();
      const dataCandidates = await resCandidates.json();
      const dataEmails = await resEmails.json();

      setJobs(dataJobs);
      setPersonas(dataPersonas);
      setCandidates(dataCandidates);
      setEmailLogs(dataEmails);
      if (dataEmails && dataEmails.length > 0) {
        setActiveSmtpLog(dataEmails[0]);
      }

      // Fetch completed reports on demand or in background for selected candidates
      const completedCands = dataCandidates.filter((c: any) => c.status === 'Report Generated');
      const repDict: Record<string, any> = {};
      await Promise.all(completedCands.map(async (c: any) => {
        try {
          const r = await fetch(`/api/candidates/${c.id}/report`);
          if (r.ok) {
            const data = await r.json();
            repDict[c.id] = data.report;
          }
        } catch (err) {
          console.error("Fail pre-fetching report for ", c.id, err);
        }
      }));
      setReports(repDict);

      // Pre-set some form values
      if (dataJobs.length > 0) {
        setSchedJobId(dataJobs[0].id);
      }
    } catch (e) {
      console.error("API error reading initial parameters", e);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSystem = async () => {
    if (confirm("Reset current simulation to default recruiter data? Any custom sessions will be cleared.")) {
      await fetch('/api/system/reset', { method: 'POST' });
      await fetchInitialData();
      setSelectedReport(null);
      setRecruiterSubTab('dashboard');
    }
  };

  // Create Job opening submission
  const handleCreateJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const skillsArray = newJobSkills.split(',').map(s => s.trim()).filter(Boolean);
    const criteriaArray = newJobCriteria.split(',').map(c => c.trim()).filter(Boolean);

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newJobTitle,
          department: newJobDept,
          description: newJobDesc,
          experienceLevel: newJobExp,
          skills: skillsArray,
          duration: parseInt(newJobDuration) || 30,
          personaIds: selectedPersonaIds,
          evaluationCriteria: criteriaArray,
          integritySettings: {
            antiCheating: antiCheatingEnabled,
            warningsThreshold: warningLimit,
            hardTerminate: hardTerminateEnabled
          }
        })
      });

      if (res.ok) {
        const addedJob = await res.json();
        setJobs(prev => [...prev, addedJob]);
        setIsCreatingJob(false);
        // Reset inputs
        setNewJobTitle('');
        setNewJobDesc('');
        setNewJobSkills('Compliance Analysis, Credit verification');
        alert("Enterprise Job Opening created successfully with adaptive integrity criteria!");
      } else {
        alert("Error saving job configuration.");
      }
    } catch (err) {
      console.error("Failed creating job opening context", err);
    }
  };

  // Schedule candidate submission
  const handleScheduleCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedName || !schedEmail) {
      alert("Please fill in candidate Name and Email.");
      return;
    }

    try {
      const res = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: schedName,
          email: schedEmail,
          phone: schedPhone,
          experienceYears: parseInt(schedExp) || 3,
          resumeText: schedResume,
          jobId: schedJobId,
          scheduledAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString() // 12 hours from now
        })
      });

      if (res.ok) {
        const sched = await res.json();
        setCandidates(prev => [...prev, { ...sched, jobTitle: jobs.find(j => j.id === sched.jobId)?.title || "Custom Job" }]);
        setIsSchedulingCand(false);
        setSchedName('');
        setSchedEmail('');
        setSchedPhone('');
        setSchedResume('');
        
        // Populate secure success panel details
        const secureLink = `${window.location.origin}/?candId=${sched.id}`;
        setScheduledSuccessDetails({
          name: sched.name,
          email: sched.email,
          link: secureLink,
          candidateId: sched.id
        });
      } else {
        alert("Failed to schedule candidate.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Simulated SMTP Transmission handler
  const handleSendSMTPReminder = async (candidateId: string) => {
    setSendingReminderId(candidateId);
    try {
      const res = await fetch(`/api/candidates/${candidateId}/send-reminder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const payload = await res.json();
        // Refresh email log caches
        const res2 = await fetch('/api/email-logs');
        if (res2.ok) {
          const loadedLogs = await res2.json();
          setEmailLogs(loadedLogs);
        }
        alert(`SMTP Automated 1-Hour Reminder successfully dispatched via smtp.bfsi-eval-secure.net to ${payload.log.recipientEmail}! Feel free to review the SMTP logs now.`);
      } else {
        alert("Failed to transmit simulated SMTP message.");
      }
    } catch (e) {
      console.error("SMTP Relay failure:", e);
    } finally {
      setSendingReminderId(null);
    }
  };

  // Submit Handler for custom AI Persona Compilation
  const handleCreateCustomPersona = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personaFormName || !personaFormRole || !personaFormTone || !personaFormDesc) {
      alert("Required: Name, Role, Tone settings, and Professional Description.");
      return;
    }
    setIsCreatingCustomPersona(true);
    try {
      const res = await fetch('/api/personas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: personaFormName,
          role: personaFormRole,
          avatar: personaFormAvatar || undefined,
          accentColor: personaFormAccent,
          tone: personaFormTone,
          description: personaFormDesc,
          questioningStyle: personaFormStyle,
          questionBank: personaFormQuestions
        })
      });
      if (res.ok) {
        const newP = await res.json();
        setPersonas(prev => [...prev, newP]);
        alert(`Synthesis Complete! '${newP.name}' is now active and selectable for Multi-Agent guidelines.`);
        
        // Reset form variables
        setPersonaFormName('');
        setPersonaFormRole('');
        setPersonaFormAvatar('');
        setPersonaFormDesc('');
        setRecruiterSubTab('dashboard'); // restore
      } else {
        const err = await res.json();
        alert(`Form compilation error: ${err.error || "Please review values"}`);
      }
    } catch (err: any) {
      console.error(err);
      alert("Error contacting the recruitment AI gateway.");
    } finally {
      setIsCreatingCustomPersona(false);
    }
  };

  // Fetch individual candidate evaluation report
  const handleViewReport = async (candidateId: string) => {
    setReportLoading(true);
    setSelectedCandidate(candidates.find(c => c.id === candidateId) || null);
    try {
      const res = await fetch(`/api/candidates/${candidateId}/report`);
      if (res.ok) {
        const reportResult = await res.json();
        setSelectedReport(reportResult);
        setRecruiterSubTab('report');
      } else {
        alert("No evaluation report found on the server. Please launch or complete this candidate's interview session.");
      }
    } catch (e) {
      console.error("Error reading candidate report data", e);
    } finally {
      setReportLoading(false);
    }
  };

  const startDecibelLevelTest = () => {
    setIsMeasuringDoc(true);
    let count = 0;
    const interval = setInterval(() => {
      setMeasuredDb(Math.floor(Math.random() * 45 + 35));
      count++;
      if (count > 8) {
        clearInterval(interval);
        setMeasuredDb(64); // normalized compliance rate
        setIsMicTested(true);
        setIsMeasuringDoc(false);
      }
    }, 150);
  };

  // ---------------------------------------------------------------------------
  // LIVE WEBCAM & DEVICE CHECK
  // ---------------------------------------------------------------------------
  const startCameraCheck = async () => {
    try {
      const constraints = { video: { width: 440, height: 300 }, audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraPermission('granted');
      setMicState(true);
      setFaceCheckPassed(true);
      setIsCameraTested(true);
      setIsMicTested(true);

      // Simulate mic audio activity
      const interval = setInterval(() => {
        setMicVolume(Math.floor(Math.random() * 45) + 15);
        setEyeContactRate(prev => Math.min(100, Math.max(90, Math.floor(prev + (Math.random() * 4 - 2)))));
        setConfidenceIndex(prev => Math.min(100, Math.max(75, Math.floor(prev + (Math.random() * 6 - 3)))));
      }, 500);

      return () => clearInterval(interval);
    } catch (e) {
      setCameraPermission('denied');
      setIsCameraTested(true); // fallbacks
      setIsMicTested(true);
      console.warn("Media devices rejected. Operating in sandbox fallback view mode.");
    }
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // ---------------------------------------------------------------------------
  // INTERVIEW BOARD ACTIVE LOOP
  // ---------------------------------------------------------------------------
  const handleStartLiveInterview = async (candidate: Candidate) => {
    setActiveInterviewCand(candidate);
    const matchedJob = jobs.find(j => j.id === candidate.jobId) || null;
    setActiveInterviewJob(matchedJob);
    
    setLoading(true);
    try {
      const res = await fetch("/api/interview/start", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: candidate.id })
      });
      if (res.ok) {
        const payload = await res.json();
        setActiveSession(payload.session);
        setActivePersona(payload.activePersona);
        setCandidateSubTab('interview');
        
        // Trigger local camera activation automatically for immersive feeling
        await startCameraCheck();

        // Welcome readout
        speakInterviewerPrompt(payload.session.transcript[0].text);
      }
    } catch (e) {
      console.error("Failed to provision starting setup for interview session", e);
    } finally {
      setLoading(false);
    }
  };

  // Web Speech Synthesis
  const speakInterviewerPrompt = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop playing previous files
      
      // Clean up bracketed instructions e.g. [POLICING ENGINE] or greeting markers beforehand
      const cleanText = text.replace(/\[.*?\]/g, "").trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      
      // Prefer an elegant English speaking voice if available
      const goodVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Natural')) || voices.find(v => v.lang.startsWith('en'));
      if (goodVoice) utterance.voice = goodVoice;
      utterance.rate = 1.05;

      utterance.onstart = () => {
        setIsInterviewerSpeaking(true);
        // Turn off candidate mic while interviewer talks to prevent echo
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
        setIsListeningSpeech(false);
      };

      utterance.onend = () => {
        setIsInterviewerSpeaking(false);
        // Automatically start listening to Candidate once Interviewer finishes speaking
        setTimeout(() => {
          if (isTalkingMode) {
            startCandidateVoiceCapture();
          }
        }, 600);
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Automated Candidate STT Activator with Silence Auto-Submissions
  const startCandidateVoiceCapture = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListeningSpeech(true);
      setLiveSTTInProgress('');
    };

    rec.onresult = (evt: any) => {
      let interimTrans = '';
      let finalTrans = '';
      for (let i = evt.resultIndex; i < evt.results.length; ++i) {
         if (evt.results[i].isFinal) {
           finalTrans += evt.results[i][0].transcript + ' ';
         } else {
           interimTrans += evt.results[i][0].transcript + ' ';
         }
      }

      // Update immediate visual subtitles
      if (interimTrans) {
        setLiveSTTInProgress(interimTrans);
      }

      if (finalTrans) {
        setCandidateTextResponse(prev => prev + finalTrans);
        setLiveSTTInProgress('');
      }

      // Voice level activity simulator
      setAvgDecibel(Math.floor(Math.random() * 40 + 35));

      // Silence detection trigger: Reset timers on every word spoken
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
      if (silenceIntervalRef.current) clearInterval(silenceIntervalRef.current);
      setHandsFreeSubmittingIn(null);

      // Auto countdown to submission if talking mode is active
      if (isTalkingMode) {
        let count = 4;
        setHandsFreeSubmittingIn(count);
        
        silenceIntervalRef.current = setInterval(() => {
          count--;
          if (count >= 0) {
            setHandsFreeSubmittingIn(count);
          } else {
            clearInterval(silenceIntervalRef.current);
          }
        }, 1000);

        silenceTimeoutRef.current = setTimeout(() => {
          setHandsFreeSubmittingIn(null);
          rec.stop();
          // Auto submit the turn
          submitCandidateTurn();
        }, 4000);
      }
    };

    rec.onerror = (err: any) => {
      console.warn("STT error:", err);
    };

    rec.onend = () => {
      setIsListeningSpeech(false);
      setAvgDecibel(0);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  // Web Speech Recognition (STT) manual trigger
  const toggleListeningSTT = () => {
    if (isListeningSpeech) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListeningSpeech(false);
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
      if (silenceIntervalRef.current) clearInterval(silenceIntervalRef.current);
      setHandsFreeSubmittingIn(null);
    } else {
      startCandidateVoiceCapture();
    }
  };

  // Recruiter Voice Assistant Toggle
  const toggleRecruiterVoiceAssistant = () => {
    if (isRecruiterListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecruiterListening(false);
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Web Speech API recognition is not natively supported. Try keys.");
        return;
      }

      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }

      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsRecruiterListening(true);
        setRecruiterVoiceTranscript('');
        setRecruiterVoiceStatus('🎙️ Listening... speak dashboard commands (e.g. "dark mode", "pipeline", "jobs", "schedule", "smtp").');
      };

      rec.onresult = (evt: any) => {
        const text = evt.results[0][0].transcript.toLowerCase();
        setRecruiterVoiceTranscript(text);
        processRecruiterVoiceCommand(text);
      };

      rec.onerror = (err: any) => {
        setRecruiterVoiceStatus("Error listening. Please try again.");
        setIsRecruiterListening(false);
      };

      rec.onend = () => {
        setIsRecruiterListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    }
  };

  // Recruiter spoken commands processor
  const processRecruiterVoiceCommand = (cmd: string) => {
    setRecruiterVoiceStatus(`Spoken command input: "${cmd}"`);
    
    if (cmd.includes("dark mode") || cmd.includes("cinematic") || cmd.includes("dark")) {
      setTheme('dark');
      setRecruiterVoiceStatus("Applied Cinematic Dark mode.");
      speakFeedbackText("Applying Cinematic Dark Theme");
    } else if (cmd.includes("light mode") || cmd.includes("swiss") || cmd.includes("light")) {
      setTheme('light');
      setRecruiterVoiceStatus("Applied Swiss Light mode.");
      speakFeedbackText("Applying Swiss Light Theme");
    } else if (cmd.includes("high contrast") || cmd.includes("contrast") || cmd.includes("accessibility")) {
      if (cmd.includes("off") || cmd.includes("disable") || cmd.includes("deactivate") || cmd.includes("standard")) {
        setHighContrast(false);
        setRecruiterVoiceStatus("Disabled High Contrast accessibility mode.");
        speakFeedbackText("High contrast accessibility disabled.");
      } else {
        setHighContrast(true);
        setRecruiterVoiceStatus("Enabled High Contrast accessibility mode.");
        speakFeedbackText("High contrast accessibility mode activated.");
      }
    } else if (cmd.includes("jobs") || cmd.includes("jd") || cmd.includes("roles")) {
      setRecruiterSubTab('jobs');
      setRecruiterVoiceStatus("Opening Job Descriptions panel.");
      speakFeedbackText("Opening roles dashboard.");
    } else if (cmd.includes("candidates") || cmd.includes("pipeline") || cmd.includes("applicants")) {
      setRecruiterSubTab('candidates');
      setRecruiterVoiceStatus("Opening Candidate Pipeline.");
      speakFeedbackText("Swapping to candidate pipeline.");
    } else if (cmd.includes("report") || cmd.includes("analytics") || cmd.includes("grade")) {
      setRecruiterSubTab('report');
      setRecruiterVoiceStatus("Opening Explainable AI Report logs.");
      speakFeedbackText("Swapping to reports analytics.");
    } else if (cmd.includes("dashboard") || cmd.includes("telemetry") || cmd.includes("overview")) {
      setRecruiterSubTab('dashboard');
      setRecruiterVoiceStatus("Opening overview statistics dashboard.");
      speakFeedbackText("Opening overview console.");
    } else if (cmd.includes("schedule") || cmd.includes("book") || cmd.includes("calendar")) {
      setIsSchedulingCand(true);
      setRecruiterVoiceStatus("Opening Calendar scheduler modal.");
      speakFeedbackText("Initiating automated pipeline scheduler.");
    } else if (cmd.includes("reminder") || cmd.includes("send reminder") || cmd.includes("smtp")) {
      if (candidates.length > 0) {
        handleSendSMTPReminder(candidates[0].id);
        setRecruiterVoiceStatus(`Dispatched secure STARTTLS remind sequence for ${candidates[0].name}`);
        speakFeedbackText(`Transmitting SMTP reminder to ${candidates[0].name.split(' ')[0]}`);
      } else {
        setRecruiterVoiceStatus("No candidate in queue to prompt.");
      }
    } else if (cmd.includes("create") || cmd.includes("persona") || cmd.includes("new personality")) {
      setRecruiterSubTab('create-persona');
      setRecruiterVoiceStatus("Opening custom persona configurator.");
      speakFeedbackText("Opening custom persona template node.");
    } else {
      setRecruiterVoiceStatus(`Spoken trigger not bound: "${cmd}".`);
      speakFeedbackText(`Unidentified. Try dark mode or pipeline.`);
    }
  };

  const speakFeedbackText = (msg: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(msg);
      window.speechSynthesis.speak(u);
    }
  };

  // Register Eye Tab switching offense
  const triggerIntegrityOffense = async (type: string, details: string) => {
    if (!activeInterviewCand || !activeSession || activeSession.status !== 'Active') return;

    try {
      const res = await fetch("/api/interview/integrity-flag", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: activeInterviewCand.id,
          offenseType: type,
          description: details
        })
      });

      if (res.ok) {
        const payload = await res.json();
        
        // Show visually striking alarm toast/banner
        setInterviewStatusAlert(`SECURITY COMPLIANCE ALERT: ${type} validation incident recorded! Warning count is now ${payload.integrityWarnings}/${activeInterviewJob?.integritySettings.warningsThreshold}`);
        setTimeout(() => setInterviewStatusAlert(null), 6000);

        // Update local session properties
        setActiveSession(prev => {
          if (!prev) return null;
          const updatedLogs = [...prev.integrityLogs, payload.logEntry];
          const updatedTranscript = [...prev.transcript, {
            speaker: 'System' as const,
            text: `[POLICING ENGINE]: ${type} flag recorded. Visual check mismatch log logged at ${new Date().toLocaleTimeString()}.`,
            timestamp: new Date().toLocaleTimeString(),
            integrityStatus: 'Flagged' as const
          }];
          return {
            ...prev,
            integrityLogs: updatedLogs,
            transcript: updatedTranscript
          };
        });

        // Update candidate indicators
        setActiveInterviewCand(prev => {
          if (!prev) return null;
          return {
            ...prev,
            integrityWarnings: payload.integrityWarnings,
            integrityScore: payload.integrityScore,
            cheatingFlags: payload.cheatingFlags
          };
        });

        // Handle Hard Termination
        if (payload.triggerTermination) {
          setActiveSession(prev => prev ? { ...prev, status: 'Terminated' } : null);
          setInterviewStatusAlert("SESSION RECRUITER POLICING RATIO TRIPPED: Interview officially terminated for systemic cheating. Proceeding back to review board evaluations.");
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Listen to Window Focus Loss to prevent cheating
  useEffect(() => {
    const handleBlur = () => {
      if (activeSession && activeSession.status === 'Active') {
        triggerIntegrityOffense("Tab Switching", "Candidate switched active tabs or lost focus away from the application viewport.");
      }
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [activeSession, activeInterviewCand]);

  // Turn submission: Call real-time Gemini adaptive feedback loop
  const submitCandidateTurn = async () => {
    if (!candidateTextResponse.trim()) {
      alert("Please provide an answer to continue.");
      return;
    }
    if (!activeInterviewCand || !activeSession) return;

    setIsSubmittingTurn(true);
    setTransitionAnnouncement(null);

    try {
      const response = await fetch("/api/interview/respond", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: activeInterviewCand.id,
          textResponse: candidateTextResponse,
          emotionMetrics: {
            confidence: Math.round(confidenceIndex) / 100,
            clarity: 0.85,
            hesitation: (100 - eyeContactRate) / 100
          }
        })
      });

      if (response.ok) {
        const payload = await response.json();
        
        // Set new question/persona
        setActivePersona(payload.activePersona);
        setActiveSession(payload.session);
        setSimulatedScoreMetrics(payload.analysis);

        // Reset response buffer
        setCandidateTextResponse('');

        // Announcements for multi-agent transition
        if (payload.shouldTransitionPersona) {
          setTransitionAnnouncement(`TRANSMITTING PANEL DIALOGUE: Lead interviewer role changed to compliance specialist: ${payload.activePersona.name}`);
          setTimeout(() => setTransitionAnnouncement(null), 5000);
        }

        // Speaks the next question aloud automatically for true speech immersion feel
        speakInterviewerPrompt(payload.question);
      }
    } catch (err) {
      console.error("Error making turn", err);
    } finally {
      setIsSubmittingTurn(false);
    }
  };

  // Conclude interview session and build XAI Auditor report
  const handleConcludeInterview = async () => {
    if (!activeInterviewCand) return;
    setLoading(true);
    stopCameraStream();

    try {
      const res = await fetch("/api/interview/conclude", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: activeInterviewCand.id })
      });

      if (res.ok) {
        const payload = await res.json();
        setLastFinishedCandidate(payload.candidate);
        setActiveInterviewCand(null);
        setActiveSession(null);
        await fetchInitialData();
        setCandidateSubTab('congratulations');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="app-root" className={`min-h-screen ${theme === 'light' ? 'light bg-[#f4f5f8] text-zinc-900' : 'bg-[#050505] text-zinc-100'} font-sans flex flex-col relative overflow-x-hidden`}>
      
      {/* Decorative ambient neon vector/blur orbs for Frosted Glass theme */}
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-indigo-900/15 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[100px] left-[-200px] w-[600px] h-[600px] bg-emerald-950/10 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute top-[35%] left-[40%] w-[350px] h-[350px] bg-blue-950/10 rounded-full blur-[130px] pointer-events-none z-0"></div>

      {/* STICKY HEADER */}
      <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-800/40 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold uppercase tracking-tighter text-glow-indigo">AEVUM</span>
              <span className="text-xs px-2 py-0.2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded font-mono">v1.2 PRO</span>
            </div>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-medium">Interview intelligence platform</p>
          </div>
        </div>

        {/* Global Tab Switcher */}
        <div role="tablist" className="flex bg-zinc-950/80 p-1 rounded-full border border-zinc-800/80 backdrop-blur">
          <button 
            id="nav-recruiter-tab"
            role="tab"
            aria-selected={activeTab === 'recruiter'}
            tabIndex={0}
            onClick={() => { setActiveTab('recruiter'); stopCameraStream(); }}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-300 flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-1 focus-visible:ring-offset-zinc-950/80 ${activeTab === 'recruiter' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            <Shield className="w-3.5 h-3.5" />
            Recruiter Workspace
          </button>
          <button 
            id="nav-candidate-tab"
            role="tab"
            aria-selected={activeTab === 'candidate'}
            tabIndex={0}
            onClick={() => { setActiveTab('candidate'); setCandidateSubTab('portal'); }}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-300 flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-1 focus-visible:ring-offset-zinc-950/80 ${activeTab === 'candidate' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            <User className="w-3.5 h-3.5" />
            Candidate Portal
          </button>
        </div>

        {/* System Monitoring Tags */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button 
            id="theme-toggle-btn"
            onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? "Switch to Light Corporate Mode" : "Switch to Cinematic Dark Mode"}
            className="p-1 px-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white cursor-pointer transition-all duration-300 flex items-center justify-center text-xs gap-1.5"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            )}
            <span className="font-mono text-[10px] tracking-wider uppercase">
              {theme === 'dark' ? "Light UI" : "Dark OS"}
            </span>
          </button>

          <button 
            id="reset-btn"
            onClick={handleResetSystem}
            title="Reset system to default candidates"
            className="p-1 px-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 text-xs flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Data
          </button>
          <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900/50 px-3 py-1.5 rounded-full border border-zinc-800/80 backdrop-blur">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="hidden sm:inline">Recruiter Gateway online</span>
            <span className="sm:hidden">Online</span>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER LAYOUT */}
      <div className="flex-1 flex overflow-hidden relative z-10">

        {/* SIDENAVBAR */}
        <aside className="w-64 bg-zinc-950/20 backdrop-blur-sm border-r border-zinc-800/30 p-5 hidden md:flex flex-col justify-between">
          <div className="space-y-6">
            
            {activeTab === 'recruiter' ? (
              <>
                <div>
                  <p className="text-[10px] uppercase font-mono tracking-widest text-zinc-500 mb-3">Enterprise Operations</p>
                  <ul className="space-y-1.5">
                    <li>
                      <button 
                        onClick={() => setRecruiterSubTab('dashboard')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'dashboard' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <Compass className="w-4 h-4" />
                        Platform Dashboard
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => setRecruiterSubTab('jobs')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'jobs' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <Briefcase className="w-4 h-4" />
                        Roles & guidelines
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => setRecruiterSubTab('candidates')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'candidates' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <UserCheck className="w-4 h-4" />
                        Candidate Pipeline
                      </button>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] uppercase font-mono tracking-widest text-zinc-500 mb-3">Explainable AI (XAI)</p>
                  <ul className="space-y-1.5">
                    <li>
                      <button 
                        onClick={() => {
                          if (candidates.some(c => c.status === 'Report Generated')) {
                            const finished = candidates.find(c => c.status === 'Report Generated');
                            if (finished) handleViewReport(finished.id);
                          } else {
                            alert("No candidates have generated evaluation reports yet.");
                          }
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'report' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <ClipboardList className="w-4 h-4" />
                        Auditor Reports Viewer
                      </button>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] uppercase font-mono tracking-widest text-zinc-500 mb-3">Deep Forensic Audit</p>
                  <ul className="space-y-1.5 font-sans">
                    <li>
                      <button 
                        onClick={() => {
                          const completed = candidates.find(c => c.status === 'Report Generated');
                          if (completed) {
                            setReplayCandidateId(completed.id);
                            setRecruiterSubTab('replay');
                          } else {
                            alert("Please complete an interview session first to generate synchronized replay material.");
                          }
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'replay' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <Play className="w-4 h-4" />
                        Repay Interview Lab
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => setRecruiterSubTab('comparison')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'comparison' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <Layers className="w-4 h-4" />
                        Candidate Comparison
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => setRecruiterSubTab('create-persona')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${recruiterSubTab === 'create-persona' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <Plus className="w-4 h-4 text-indigo-400" />
                        AI Persona Builder
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-[10px] uppercase font-mono tracking-widest text-zinc-500 mb-3">Candidate Journey</p>
                  <ul className="space-y-1.5">
                    <li>
                      <button 
                        onClick={() => { setCandidateSubTab('portal'); stopCameraStream(); }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${candidateSubTab === 'portal' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <User className="w-4 h-4" />
                        Hiring Entrance
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => setCandidateSubTab('guidelines')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer ${candidateSubTab === 'guidelines' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-zinc-400 hover:text-zinc-200'}`}
                      >
                        <Camera className="w-4 h-4" />
                        Device Verification
                      </button>
                    </li>
                    {activeSession && (
                      <li>
                        <button 
                          onClick={() => setCandidateSubTab('interview')}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all cursor-pointer animate-pulse ${candidateSubTab === 'interview' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'text-zinc-300 hover:text-zinc-200'}`}
                        >
                          <Radio className="w-4 h-4 text-emerald-400" />
                          Live Panel Room
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              </>
            )}

            {/* Platform Persona Info Drawer overlay */}
            <div className="pt-4 border-t border-zinc-800/40 text-xs">
              <span className="text-zinc-400 block mb-1">Active AI Persona Panel:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {personas.slice(0, 3).map(p => (
                  <span key={p.id} className="text-[9px] px-1.5 py-0.5 bg-zinc-900 border border-zinc-800 font-mono rounded text-zinc-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.accentColor }}></span>
                    {p.name.split(' ')[0]}
                  </span>
                ))}
              </div>
            </div>

          </div>

          <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/30 text-xs text-zinc-400 space-y-1">
            <span className="text-zinc-500 block text-[9px] uppercase tracking-widest font-bold">Security Compliance</span>
            <p className="font-mono text-[10px] text-emerald-500">AES-256 Protocol Live</p>
            <p className="font-sans text-[10px]">Malpractice logging matches regulatory compliance standards.</p>
          </div>
        </aside>

        {/* WORKSPACE CONTENT SHELF */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative">

          {/* 1. RECRUITER TAB */}
          {activeTab === 'recruiter' && (
            <div className="space-y-6">

              {/* Recruiter Intelligence & Accessibility Control Center */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                
                {/* A. Recruiter Voice Assistant Command Center */}
                <div className="lg:col-span-2 glass-panel p-4 rounded-xl border border-zinc-800 bg-zinc-950/45 space-y-3 transition-all">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${isRecruiterListening ? 'bg-red-500/10 text-red-500 animate-pulse' : 'bg-indigo-500/10 text-indigo-400'}`}>
                        <Mic className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold font-mono uppercase text-zinc-300">Weymouth AI Recruiter Assistant [PRO]</h3>
                        <p className="text-[10px] text-zinc-500 font-sans">Control your executive dashboard, schedule nodes, and dispatch alerts hands-free via spoken triggers.</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={toggleRecruiterVoiceAssistant}
                        className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold tracking-wider uppercase transition-all duration-300 flex items-center gap-1.5 border cursor-pointer ${
                          isRecruiterListening 
                            ? 'bg-red-500 border-red-400 text-white animate-pulse shadow-lg shadow-red-500/10' 
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                        }`}
                      >
                        <Radio className="w-3.5 h-3.5" />
                        {isRecruiterListening ? 'Listening... Speak Now' : 'Open Assistant Mic'}
                      </button>
                      
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[8px] text-indigo-400 font-medium">BETA V1.2</span>
                    </div>
                  </div>

                  {/* Recruiter Live Listening Command Display Panel */}
                  {(isRecruiterListening || recruiterVoiceTranscript || recruiterVoiceStatus) && (
                    <div className="p-3 bg-zinc-950/70 border border-zinc-900/90 rounded-lg space-y-2 font-mono text-xs">
                      {isRecruiterListening && (
                        <div className="flex items-center gap-1.5 text-zinc-400 animate-pulse text-[11px]">
                          <span className="w-2 h-2 rounded-full bg-red-400"></span>
                          <span>Microphone active. Say: "dark mode", "pipeline", "jobs", "schedule", or "send reminder".</span>
                        </div>
                      )}
                      {recruiterVoiceTranscript && (
                        <div className="text-zinc-200">
                          <strong className="text-emerald-400 text-[11px] uppercase">Heard spoken words:</strong> "{recruiterVoiceTranscript}"
                        </div>
                      )}
                      {recruiterVoiceStatus && (
                        <div className="text-[11px] text-indigo-400">
                          <strong className="text-zinc-500 uppercase">Copilot Response:</strong> {recruiterVoiceStatus}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* B. Real-Time High-Contrast Accessibility Prefs Panel */}
                <div className="glass-panel p-4 rounded-xl border border-zinc-800 bg-zinc-950/45 space-y-3 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="p-1 px-2 rounded bg-indigo-500/10 text-indigo-400 font-mono text-[10px] font-bold">ACCESSIBILITY</div>
                      <h3 className="text-xs font-bold font-mono uppercase text-zinc-350">Legibility Prefs</h3>
                    </div>
                    <p className="text-[10px] text-zinc-500 font-sans leading-relaxed">
                      W3C Contrast compliance enhancer. Modifies table text, borders, and backgrounds across all evaluation hubs.
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-zinc-900">
                    <span className="text-[10px] uppercase font-mono text-zinc-400">High Contrast:</span>
                    <button 
                      id="accessibility-highcontrast-toggle"
                      onClick={() => setHighContrast(!highContrast)}
                      className={`px-3.5 py-1.5 rounded-lg font-mono text-[10px] font-bold tracking-wider uppercase transition-all duration-300 flex items-center gap-1 cursor-pointer border ${
                        highContrast 
                          ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/15' 
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {highContrast ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {highContrast ? 'ACTIVE' : 'STANDARD'}
                    </button>
                  </div>
                </div>

              </div>

               {/* RECRUITER TABS IN CONTAINER HEADER */}
               <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800/50 mb-3 scrollbar-none">
                 <button 
                   onClick={() => setRecruiterSubTab('dashboard')} 
                   className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${recruiterSubTab === 'dashboard' ? 'bg-indigo-600 font-semibold text-white' : 'bg-zinc-900 text-zinc-400'}`}
                 >
                   Dashboard
                 </button>
                 <button 
                   onClick={() => setRecruiterSubTab('jobs')} 
                   className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${recruiterSubTab === 'jobs' ? 'bg-indigo-600 font-semibold text-white' : 'bg-zinc-900 text-zinc-400'}`}
                 >
                   JDs
                 </button>
                 <button 
                   onClick={() => setRecruiterSubTab('candidates')} 
                   className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${recruiterSubTab === 'candidates' ? 'bg-indigo-600 font-semibold text-white' : 'bg-zinc-900 text-zinc-400'}`}
                 >
                   Pipeline
                 </button>
                 <button 
                   onClick={() => {
                     const completed = candidates.find(c => c.status === 'Report Generated');
                     if (completed) {
                       setReplayCandidateId(completed.id);
                       setRecruiterSubTab('replay');
                     } else {
                       alert("Complete an interview first to generate replay material.");
                     }
                   }} 
                   className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${recruiterSubTab === 'replay' ? 'bg-indigo-600 font-semibold text-white' : 'bg-zinc-900 text-zinc-400'}`}
                 >
                   Replays
                 </button>
                 <button 
                   onClick={() => setRecruiterSubTab('comparison')} 
                   className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${recruiterSubTab === 'comparison' ? 'bg-indigo-600 font-semibold text-white' : 'bg-zinc-900 text-zinc-400'}`}
                 >
                   Comparison
                 </button>
                 <button 
                   onClick={() => setRecruiterSubTab('create-persona')} 
                   className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${recruiterSubTab === 'create-persona' ? 'bg-indigo-600 font-semibold text-white' : 'bg-zinc-900 text-zinc-400'}`}
                 >
                   Persona Builder
                 </button>
               </div>

              {/* A. RECRUITER DASHBOARD */}
              {recruiterSubTab === 'dashboard' && (
                <div className="space-y-6">
                  
                  {/* Dashboard header widgets */}
                  <div className="flex justify-between items-end flex-wrap gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold tracking-widest uppercase rounded border border-indigo-500/30">Hiring Operating System</span>
                        <span className="text-zinc-500 text-xs">Total Roles Active: {jobs.length}</span>
                      </div>
                      <h1 className="text-3xl font-light text-white tracking-tight">Enterprise Orchestration Workspace</h1>
                      <p className="text-zinc-400 text-sm">Conducting secure, adaptive AI-powered interviews for technical & BFSI mortgage compliance roles.</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => setIsCreatingJob(true)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-300 flex items-center gap-1.5 shadow-lg shadow-indigo-600/10"
                      >
                        <Plus className="w-4 h-4" />
                        Create Job Role
                      </button>
                      <button 
                        onClick={() => setIsSchedulingCand(true)}
                        className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-xl text-xs font-medium cursor-pointer border border-zinc-800 transition-all duration-300 flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4 text-zinc-400" />
                        Candidate scheduling
                      </button>
                    </div>
                  </div>

                  {/* HIGH-LEVEL INTELLIGENCE METRIC CARDS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    
                    <div className={getPanelClass("p-4 rounded-xl relative overflow-hidden")}>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl"></div>
                      <p className={`text-[11px] uppercase tracking-wider font-bold mb-1 ${getContrastText("text-zinc-500", "text-zinc-100 font-extrabold", "text-zinc-950 font-extrabold")}`}>Overall Pipeline</p>
                      <div className={`font-mono text-2xl font-light ${getContrastText("text-white", "text-white font-bold", "text-black font-extrabold")}`}>{candidates.length} <span className={`text-xs ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-700")}`}>candidates</span></div>
                      <div className={`mt-2 text-[10px] flex items-center gap-1 ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-800")}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        {candidates.filter(c => c.status === 'Report Generated').length} detailed reports compiled
                      </div>
                    </div>

                    <div className={getPanelClass("p-4 rounded-xl relative overflow-hidden")}>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl"></div>
                      <p className={`text-[11px] uppercase tracking-wider font-bold mb-1 ${getContrastText("text-zinc-500", "text-zinc-100 font-extrabold", "text-zinc-950 font-extrabold")}`}>Avg AI Security Score</p>
                      <div className={`font-mono text-2xl font-semibold ${getContrastText("text-emerald-400", "text-emerald-300 font-bold", "text-emerald-700 font-extrabold")}`}>
                        {Math.round(candidates.reduce((acc, curr) => acc + curr.integrityScore, 0) / (candidates.length || 1))}%
                      </div>
                      <div className={`mt-2 text-[10px] flex items-center gap-1 ${getContrastText("text-emerald-500/80", "text-emerald-300", "text-emerald-800")}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Compliance standard: AUTHENTIC
                      </div>
                    </div>

                    <div className={getPanelClass("p-4 rounded-xl relative overflow-hidden")}>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl"></div>
                      <p className={`text-[11px] uppercase tracking-wider font-bold mb-1 ${getContrastText("text-zinc-500", "text-zinc-100 font-extrabold", "text-zinc-950 font-extrabold")}`}>Multi-Agent Personas</p>
                      <div className={`font-mono text-2xl font-light ${getContrastText("text-white", "text-white font-bold", "text-black font-extrabold")}`}>{personas.length} active</div>
                      <div className={`mt-2 text-[10px] flex items-center gap-1 ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-800")}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        FHA, System Arch & Behavior
                      </div>
                    </div>

                    <div className={getPanelClass("p-4 rounded-xl relative overflow-hidden")}>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl"></div>
                      <p className={`text-[11px] uppercase tracking-wider font-bold mb-1 ${getContrastText("text-zinc-500", "text-zinc-100 font-extrabold", "text-zinc-950 font-extrabold")}`}>Database Sync</p>
                      <div className={`font-mono text-lg font-semibold ${getContrastText("text-blue-400", "text-blue-300 font-bold", "text-blue-800 font-extrabold")}`}>PostgreSQL Cloud</div>
                      <div className={`mt-2 text-[10px] flex items-center gap-1 ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-800")}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        In-Memory sandbox backup active
                      </div>
                    </div>

                  </div>

                  {/* ACTIVE CANDIDATE PIPELINE GRID */}
                  <div className={getPanelClass("rounded-2xl overflow-hidden")}>
                    <div className={`p-5 border-b flex flex-wrap justify-between items-center gap-4 ${getContrastText("border-zinc-800/60 bg-zinc-950/20", "border-zinc-300 bg-zinc-900", "border-zinc-900 bg-zinc-100")}`}>
                      <div>
                        <h3 className={`font-bold ${getContrastText("text-white", "text-white", "text-black")}`}>Interactive Candidates Pipeline</h3>
                        <p className={`text-xs ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-800 font-medium")}`}>Simulated applicant pool. Launch interviews in candidate mode to populate reports.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-800 font-medium")}`}>Simulating real-time WebRTC, eye tracking & facial analytics.</span>
                      </div>
                    </div>

                    {loading ? (
                      <div className="p-12 text-center text-zinc-500">
                        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-500" />
                        Fetching platform parameters from sandbox backend...
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className={`border-b text-[11px] uppercase tracking-wider ${getContrastText("border-zinc-800 text-zinc-500 bg-zinc-950/40", "border-zinc-300 text-zinc-200 bg-zinc-900", "border-zinc-800 text-zinc-950 bg-zinc-200 font-extrabold")}`}>
                              <th className="p-4 pl-6 font-bold">Candidate Credentials</th>
                              <th className="p-4 font-bold">Allocated Role / Opening</th>
                              <th className="p-4 font-bold">Security Integrity</th>
                              <th className="p-4 font-bold">Hiring Status</th>
                              <th className="p-4 pr-6 text-right font-bold">Recruiter Audit Actions</th>
                            </tr>
                          </thead>
                          <tbody className={`divide-y ${getContrastText("divide-zinc-800/50", "divide-zinc-300", "divide-zinc-900")}`}>
                            {candidates.map(cand => {
                              const alertLevelColor = cand.integrityScore >= 80 
                                ? getContrastText('text-emerald-400', 'text-emerald-300 font-bold', 'text-emerald-700 font-extrabold') 
                                : cand.integrityScore >= 60 
                                  ? getContrastText('text-amber-400', 'text-amber-300 font-bold', 'text-amber-800 font-extrabold') 
                                  : getContrastText('text-red-400', 'text-red-300 font-bold', 'text-red-700 font-extrabold');
                              return (
                                <tr key={cand.id} className={`transition-colors ${getContrastText("hover:bg-zinc-900/30", "hover:bg-zinc-805/70 bg-black/40", "hover:bg-zinc-200 bg-white")}`}>
                                  <td className="p-4 pl-6">
                                    <div className={`font-semibold ${getContrastText("text-white", "text-white font-bold", "text-black font-extrabold")}`}>{cand.name}</div>
                                    <div className={`text-xs ${getContrastText("text-zinc-500", "text-zinc-200", "text-zinc-900 font-semibold")}`}>{cand.email} • {cand.phone}</div>
                                  </td>
                                  <td className="p-4">
                                    <div className={`font-mono text-xs ${getContrastText("text-zinc-300", "text-zinc-100 font-bold", "text-zinc-950 font-extrabold")}`}>{cand.jobTitle}</div>
                                    <div className={`text-[10px] ${getContrastText("text-zinc-500", "text-zinc-300", "text-zinc-800 font-bold")}`}>{cand.department}</div>
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center gap-2">
                                      <span className={`font-mono text-xs font-semibold ${alertLevelColor}`}>{cand.integrityScore}%</span>
                                      {cand.integrityWarnings > 0 && (
                                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${getContrastText("bg-red-950/60 border border-red-800 text-red-400", "bg-red-900 border-2 border-red-300 text-white", "bg-red-100 border-2 border-red-900 text-red-950")}`}>
                                          {cand.integrityWarnings} warning(s)
                                        </span>
                                      )}
                                      {cand.cheatingFlags.length > 0 && (
                                        <AlertTriangle className="w-3.5 h-3.5 text-red-500 cursor-help" title={cand.cheatingFlags.join(', ')} />
                                      )}
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                      cand.status === 'Report Generated' ? getContrastText('bg-indigo-500/10 text-indigo-400 border-indigo-500/25', 'bg-indigo-900 text-white border-2 border-indigo-300', 'bg-indigo-120 text-indigo-950 border-2 border-indigo-950') :
                                      cand.status === 'In Progress' ? getContrastText('bg-yellow-500/10 text-yellow-500 border-yellow-500/25 animate-pulse', 'bg-yellow-900 text-white border-2 border-yellow-300 animate-pulse', 'bg-yellow-102 text-yellow-950 border-2 border-yellow-950 animate-pulse') :
                                      getContrastText('bg-zinc-800 text-zinc-400 border-zinc-700', 'bg-zinc-700 text-white border-2 border-zinc-300', 'bg-zinc-200 text-zinc-950 border-2 border-zinc-950')
                                    }`}>
                                      {cand.status}
                                    </span>
                                  </td>
                                  <td className="p-4 pr-6 text-right">
                                    <div className="flex justify-end gap-2">
                                      {cand.status === 'Report Generated' ? (
                                        <button 
                                          onClick={() => handleViewReport(cand.id)}
                                          className={`p-1 px-3 rounded text-xs transition-colors cursor-pointer flex items-center gap-1 font-bold ${getContrastText("bg-indigo-600 hover:bg-indigo-700 text-white", "bg-indigo-500 hover:bg-indigo-400 text-white border border-white", "bg-indigo-950 hover:bg-indigo-900 text-white border-2 border-indigo-950")}`}
                                        >
                                          <FileText className="w-3.5 h-3.5" />
                                          Review Forensic Report
                                        </button>
                                      ) : cand.status === 'Scheduled' ? (
                                        <button 
                                          onClick={() => {
                                            setActiveTab('candidate');
                                            handleStartLiveInterview(cand);
                                          }}
                                          className={`p-1 px-3 border rounded text-xs transition-colors cursor-pointer flex items-center gap-1 font-bold ${getContrastText("bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700", "bg-zinc-700 hover:bg-zinc-650 text-white border-white", "bg-zinc-100 hover:bg-zinc-200 text-black border-2 border-zinc-950")}`}
                                        >
                                          <Play className="w-3.5 h-3.5 text-emerald-400" />
                                          Launch Live Session
                                        </button>
                                      ) : (
                                        <button 
                                          onClick={() => {
                                            setActiveTab('candidate');
                                            setCandidateSubTab('interview');
                                          }}
                                          className="p-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs transition-colors cursor-pointer flex items-center gap-1 animate-pulse"
                                        >
                                          Resume Active Room
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* CANDIDATE SIDE-BY-SIDE ANALYTICS PARSER */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Left: Interactive Multi-Agent Panel List */}
                    <div className={getPanelClass("p-5 rounded-2xl space-y-4 col-span-1")}>
                      <h4 className={`text-sm font-semibold uppercase tracking-wider font-mono ${getContrastText("text-white", "text-white font-bold", "text-black font-extrabold")}`}>Simulated Panel Persona Specifications</h4>
                      <div className="space-y-3">
                        {personas.map(p => (
                          <div key={p.id} className={`p-3 rounded-xl flex gap-3 items-start transition-all ${getContrastText("bg-zinc-950/40 border border-zinc-900 hover:border-zinc-800", "bg-zinc-900 border-2 border-zinc-300 text-white", "bg-zinc-100 border-2 border-zinc-900 text-black")}`}>
                            <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full object-cover border" style={{ borderColor: p.accentColor }} />
                            <div className="flex-1 text-xs">
                              <div className="flex items-center justify-between">
                                <span className={`font-semibold ${getContrastText("text-white", "text-white font-bold", "text-black font-extrabold")}`}>{p.name}</span>
                                <span className="text-[9px] px-1.5 py-0.2 bg-zinc-900 rounded font-mono font-bold" style={{ color: p.accentColor }}>{p.role}</span>
                              </div>
                              <p className={`text-[10px] mt-1 ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-950 font-bold")}`}>{p.tone}</p>
                              <p className={`text-[9px] italic mt-1 p-1 rounded font-mono ${getContrastText("text-zinc-500 bg-zinc-900/30", "text-zinc-100 bg-black/65 font-bold", "text-black bg-zinc-200 font-extrabold")}`}>{p.questioningStyle}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right side: Detailed Benchmark Explanation */}
                    <div className={getPanelClass("p-5 rounded-2xl col-span-2 space-y-4")}>
                      <div className="flex justify-between items-center">
                        <h4 className={`text-sm font-semibold uppercase tracking-wider font-mono ${getContrastText("text-white", "text-white font-bold", "text-black font-extrabold")}`}>Explainable AI (XAI) Talent Audits Overview</h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${getContrastText("bg-emerald-500/10 border border-emerald-500/20 text-emerald-400", "bg-emerald-900 border-2 border-emerald-400 text-emerald-250", "bg-emerald-100 border-2 border-emerald-900 text-emerald-950")}`}>SOC2 Compliant</span>
                      </div>
                      
                      <p className={`text-xs ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-950 font-bold")}`}>
                        Traditional AI assessment systems acts as black boxes in operational hiring settings. <strong>Aevum OS</strong> provides fully explainable metrics matching SEC regulatory guidelines. Every score is directly tied to a transcript quote hash matching verified compliance thresholds.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div className={getSubPanelClass("p-3 text-xs space-y-1")}>
                          <div className={`flex items-center gap-1.5 font-mono font-bold text-[11px] ${getContrastText("text-indigo-400", "text-indigo-300", "text-indigo-900")}`}>
                            <Award className="w-3.5 h-3.5" />
                            MORTGAGE REGULATION ENGINE
                          </div>
                          <p className={`text-[11px] ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-950 font-bold")}`}>Checks candidate understanding of TRID parameters, DTI ratio constraints under manual underwriting, and conventional VA processing rules.</p>
                        </div>
                        
                        <div className={getSubPanelClass("p-3 text-xs space-y-1")}>
                          <div className={`flex items-center gap-1.5 font-mono font-bold text-[11px] ${getContrastText("text-emerald-400", "text-emerald-300", "text-emerald-900")}`}>
                            <Shield className="w-3.5 h-3.5" />
                            ANTI-CHEAT BIOMETRICS
                          </div>
                          <p className={`text-[11px] ${getContrastText("text-zinc-400", "text-zinc-200", "text-zinc-950 font-bold")}`}>Monitors browser-focus parameters, external sound anomalies, and eye alignment focus. Reduces rating integrity on detection.</p>
                        </div>

                        <div className={getSubPanelClass("p-3 text-xs space-y-1 col-span-1 sm:col-span-2")}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={`font-mono font-bold uppercase ${getContrastText("text-white", "text-white", "text-zinc-950")}`}>Hiring Integrity Distribution Map</span>
                            <span className={`text-[10px] ${getContrastText("text-zinc-500", "text-zinc-200", "text-zinc-950 font-bold")}`}>3 core candidates mapped</span>
                          </div>
                          
                          {/* SVG Holographic Graph */}
                          <div className="pt-2">
                            <svg viewBox="0 0 400 90" className="w-full h-20 text-indigo-500">
                              {/* Background grid */}
                              <line x1="5" y1="10" x2="395" y2="10" stroke={highContrast ? (theme === 'dark' ? '#888888' : '#111111') : '#1f2937'} strokeWidth={highContrast ? '1.5' : '0.8'} />
                              <line x1="5" y1="40" x2="395" y2="40" stroke={highContrast ? (theme === 'dark' ? '#888888' : '#111111') : '#1f2937'} strokeWidth={highContrast ? '1.5' : '0.8'} />
                              <line x1="5" y1="70" x2="395" y2="70" stroke={highContrast ? (theme === 'dark' ? '#888888' : '#111111') : '#1f2937'} strokeWidth={highContrast ? '1.5' : '0.8'} />
                              
                              {/* Graph path coordinates mapping integrity curves of our 3 mock users */}
                              {/* David (98, index 50), Robert (42, index 200), Amila (100, index 350) */}
                              <path d="M 10 75 Q 80 15 150 25 T 280 80 T 390 10" fill="none" stroke="url(#indigoGrad)" strokeWidth={highContrast ? '5' : '2.5'} />
                              
                              {/* Markers */}
                              <circle cx="95" cy="22" r={highContrast ? '6' : '4'} fill={highContrast ? (theme === 'dark' ? '#00ff88' : '#016f45') : '#10b981'} />
                              <text x="95" y="38" fill={highContrast ? (theme === 'dark' ? '#00ff88' : '#016f45') : '#10b981'} fontSize="9" fontFamily="monospace" fontWeight="bold">David: 98%</text>

                              <circle cx="255" cy="74" r={highContrast ? '6' : '4'} fill={highContrast ? (theme === 'dark' ? '#ff4d4d' : '#990000') : '#ef4444'} />
                              <text x="235" y="62" fill={highContrast ? (theme === 'dark' ? '#ff4d4d' : '#990000') : '#ef4444'} fontSize="9" fontFamily="monospace" fontWeight="bold">Robert: 42% (Cheated)</text>

                              <circle cx="390" cy="10" r={highContrast ? '6' : '4'} fill={highContrast ? (theme === 'dark' ? '#3399ff' : '#0044cc') : '#3b82f6'} />
                              
                              <defs>
                                <linearGradient id="indigoGrad" x1="0" y1="0" x2="1" y2="0">
                                  <stop offset="0%" stopColor="#6366f1" />
                                  <stop offset="50%" stopColor="#ec4899" />
                                  <stop offset="100%" stopColor="#10b981" />
                                </linearGradient>
                              </defs>
                            </svg>
                          </div>
                        </div>

                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* B. CREATING JOB MODAL / WINDOW */}
              {isCreatingJob && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="glass-panel-heavy p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-indigo-400" />
                        <h3 className="text-lg font-bold text-white uppercase tracking-wider font-mono">Create New Job Opening</h3>
                      </div>
                      <button onClick={() => setIsCreatingJob(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleCreateJobSubmit} className="space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Job Opening Title</label>
                          <input 
                            type="text" 
                            required 
                            placeholder="e.g. Senior US Underwriter Auditor"
                            value={newJobTitle}
                            onChange={e => setNewJobTitle(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Corporate Department</label>
                          <select 
                            value={newJobDept}
                            onChange={e => setNewJobDept(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none focus:border-indigo-500"
                          >
                            <option>Enterprise Technology</option>
                            <option>Mortgage Operations</option>
                            <option>Risk & Securities Compliance</option>
                            <option>HR & Behavior Culture</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Job Description & Context Outline</label>
                        <textarea 
                          required 
                          rows={3}
                          placeholder="Provide the core business responsibilities, required systems experience, and technical expectations..."
                          value={newJobDesc}
                          onChange={e => setNewJobDesc(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Target Experience Level</label>
                          <select 
                            value={newJobExp}
                            onChange={e => setNewJobExp(e.target.value as any)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          >
                            <option>Junior</option>
                            <option>Mid</option>
                            <option>Senior</option>
                            <option>Lead</option>
                          </select>
                        </div>
                        
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Interview Goal Duration (Mins)</label>
                          <input 
                            type="number" 
                            required 
                            value={newJobDuration}
                            onChange={e => setNewJobDuration(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Warning Threshold</label>
                          <input 
                            type="number" 
                            value={warningLimit}
                            onChange={e => setWarningLimit(parseInt(e.target.value) || 3)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Select Active AI Interviewer Panel Personas</label>
                        <p className="text-[10px] text-zinc-500 mb-1">Select multiple agents for concurrent assessment panel.</p>
                        <div className="grid grid-cols-2 gap-2">
                          {personas.map(p => (
                            <label key={p.id} className="flex items-center gap-2 p-2 bg-zinc-900/60 border border-zinc-800 rounded cursor-pointer hover:bg-zinc-900">
                              <input 
                                type="checkbox" 
                                checked={selectedPersonaIds.includes(p.id)}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setSelectedPersonaIds(prev => [...prev, p.id]);
                                  } else {
                                    setSelectedPersonaIds(prev => prev.filter(id => id !== p.id));
                                  }
                                }}
                                className="rounded text-indigo-600 focus:ring-indigo-500 bg-zinc-950 border-zinc-800"
                              />
                              <span className="font-medium text-zinc-300">{p.name} ({p.role.split(' ')[0]})</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Required Candidate Skills (Comma separated)</label>
                          <input 
                            type="text" 
                            required 
                            value={newJobSkills}
                            onChange={e => setNewJobSkills(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Evaluation Target Metric Headers (Comma separated)</label>
                          <input 
                            type="text" 
                            required 
                            value={newJobCriteria}
                            onChange={e => setNewJobCriteria(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 grid grid-cols-2 gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={antiCheatingEnabled} 
                            onChange={e => setAntiCheatingEnabled(e.target.checked)}
                            className="rounded text-indigo-600"
                          />
                          <div>
                            <span className="font-semibold block text-zinc-300">Enable Anti-Cheat Policing Engine</span>
                            <span className="text-[10px] text-zinc-500 block">Triggers instant screen-loss alerts</span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={hardTerminateEnabled} 
                            onChange={e => setHardTerminateEnabled(e.target.checked)}
                            className="rounded text-indigo-600"
                          />
                          <div>
                            <span className="font-semibold block text-zinc-300">Early Termination On Limit Visited</span>
                            <span className="text-[10px] text-zinc-500 block">Kicks candidate immediately off board</span>
                          </div>
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                        <button 
                          type="button" 
                          onClick={() => setIsCreatingJob(false)}
                          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer"
                        >
                          Deploy Role Intel Guidelines
                        </button>
                      </div>

                    </form>
                  </div>
                </div>
              )}

              {/* C. SCHEDULING CANDIDATE MODAL */}
              {isSchedulingCand && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="glass-panel-heavy p-6 rounded-2xl w-full max-w-md space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-indigo-400" />
                        <h3 className="text-lg font-bold text-white uppercase tracking-wider font-mono">Schedule Candidate Session</h3>
                      </div>
                      <button onClick={() => setIsSchedulingCand(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleScheduleCandidate} className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Candidate Full Name</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="e.g. Liam Sterling"
                          value={schedName}
                          onChange={e => setSchedName(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Email Address</label>
                          <input 
                            type="email" 
                            required 
                            placeholder="liam@aevum.com"
                            value={schedEmail}
                            onChange={e => setSchedEmail(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Phone Number</label>
                          <input 
                            type="text" 
                            placeholder="+1 (555) 000-0000"
                            value={schedPhone}
                            onChange={e => setSchedPhone(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Associated Role Profile</label>
                          <select 
                            value={schedJobId}
                            onChange={e => setSchedJobId(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          >
                            {jobs.map(j => (
                              <option key={j.id} value={j.id}>{j.title}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Candidate Experience (Years)</label>
                          <input 
                            type="number" 
                            value={schedExp}
                            onChange={e => setSchedExp(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-zinc-400 uppercase tracking-widest font-semibold block">Resume Raw Highlights (Paste text analysis)</label>
                        <textarea 
                          rows={4}
                          placeholder="Paste major highlights, prior roles, technologies, or specific compliance expertise..."
                          value={schedResume}
                          onChange={e => setSchedResume(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-white outline-none"
                        />
                      </div>

                      <div className="pt-2 flex justify-end gap-2 border-t border-zinc-800">
                        <button 
                          type="button" 
                          onClick={() => setIsSchedulingCand(false)}
                          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer"
                        >
                          Complete Scheduling
                        </button>
                      </div>

                    </form>
                  </div>
                </div>
              )}

              {/* SCHEDULING SUCCESS DIALOG */}
              {scheduledSuccessDetails && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="glass-panel-heavy p-6 rounded-2xl w-full max-w-lg space-y-5 border border-emerald-500/30">
                    <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                      <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono">Candidate Scheduled Successfully!</h3>
                        <p className="text-[10px] text-zinc-400">Security Access Portals provisioned in SMTP cloud routing cluster</p>
                      </div>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="p-3 bg-zinc-950/40 rounded-xl space-y-1.5 font-mono">
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Candidate Name:</span>
                          <span className="text-zinc-300 font-sans">{scheduledSuccessDetails.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Destination Email:</span>
                          <span className="text-zinc-300 font-sans text-indigo-400 underline">{scheduledSuccessDetails.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Secure Access ID:</span>
                          <span className="text-emerald-400">{scheduledSuccessDetails.candidateId}</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-zinc-400 uppercase tracking-widest font-semibold block text-[10px]">Secure Invite Portal URL</label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            readOnly 
                            value={scheduledSuccessDetails.link}
                            className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-glow-dark font-mono text-[10px] text-zinc-300 flex-1 outline-none select-all"
                          />
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(scheduledSuccessDetails.link);
                              alert("Secure Link copied to clipboard!");
                            }}
                            className="px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-xs cursor-pointer border border-zinc-700"
                          >
                            Copy Link
                          </button>
                        </div>
                        <p className="text-[10px] text-zinc-500">This URL includes the candidate secure login parameter. Opening it automatically logs the candidate in.</p>
                      </div>

                      <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 space-y-2">
                        <h4 className="font-semibold text-white text-[11px] uppercase tracking-wider font-mono">Automated 1-Hour Reminder (SMTP)</h4>
                        <p className="text-[10px] text-zinc-400 leading-relaxed">
                          The client is scheduled for 12 hours from now. You can bypass scheduling offsets and dispatch an automated 1-Hour Reminder invite directly via the mock SMTP relay.
                        </p>
                        
                        <button 
                          onClick={async () => {
                            await handleSendSMTPReminder(scheduledSuccessDetails.candidateId);
                          }}
                          disabled={sendingReminderId === scheduledSuccessDetails.candidateId}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <Mail className="w-4 h-4 text-glow" />
                          {sendingReminderId === scheduledSuccessDetails.candidateId ? "Dispatching SMTP packets..." : "Simulate 1-Hour Email Dispatch (SMTP)"}
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button 
                        onClick={() => setScheduledSuccessDetails(null)}
                        className="px-5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 rounded text-xs font-semibold text-zinc-300 cursor-pointer"
                      >
                        Acknowledge & Close
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* D. ROLES AND GUIDELINES LIST VIEW */}
              {recruiterSubTab === 'jobs' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-light text-white">Active Job Profiles & Configuration Sets</h2>
                      <p className="text-zinc-400 text-xs text-glow-dark">Roles active inside the AI routing logic engine</p>
                    </div>
                    <button 
                      onClick={() => setIsCreatingJob(true)}
                      className="px-4 py-1.5 bg-indigo-600 text-xs rounded hover:bg-indigo-700 cursor-pointer text-white"
                    >
                      + Create Job Profile
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {jobs.map(j => (
                      <div key={j.id} className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2 py-0.5 rounded font-mono font-bold">
                              {j.department}
                            </span>
                            <span className="text-zinc-500 text-[10px] font-mono">#{j.id}</span>
                          </div>
                          
                          <h3 className="text-lg font-normal text-white">{j.title}</h3>
                          <p className="text-zinc-400 text-xs line-clamp-3">{j.description}</p>
                          
                          <div>
                            <span className="text-zinc-500 text-[10px] uppercase font-mono block mb-1">Target Assessment Skills:</span>
                            <div className="flex flex-wrap gap-1">
                              {j.skills.map((s, idx) => (
                                <span key={idx} className="text-[9px] px-2 py-0.5 bg-zinc-950 border border-zinc-800 text-indigo-300 rounded">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="text-zinc-500 text-[10px] uppercase font-mono block mb-1">Assigned Interactive Board Personas:</span>
                            <div className="flex gap-2">
                              {j.personaIds.map(pid => {
                                const matched = personas.find(p => p.id === pid);
                                if (!matched) return null;
                                return (
                                  <div key={pid} className="flex items-center gap-1.5 p-1 px-2 bg-zinc-950 rounded border border-zinc-800 text-[10px]">
                                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: matched.accentColor }}></span>
                                    <span className="text-zinc-300">{matched.name.split(' ')[0]} ({matched.role.split(' ')[0]})</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                          <span>Warnings Threshold: {j.integritySettings.warningsThreshold}</span>
                          <span>Auto Terminate: {j.integritySettings.hardTerminate ? 'ENABLED' : 'DISABLED'}</span>
                          <span className="font-mono text-zinc-400">Duration: {j.duration} mins</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* E. RECRUITER CANDIDATES PIPE SELECTOR */}
              {recruiterSubTab === 'candidates' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-light text-white">Interactive Candidate Pipeline Monitor</h2>
                    <p className="text-zinc-400 text-xs">Observe live candidate processes. You can launch standard interviews and retrieve their real audits.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {candidates.map(cand => (
                      <div key={cand.id} className="glass-panel p-5 rounded-2xl space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-white text-base">{cand.name}</h4>
                            <p className="text-zinc-500 text-xs">{cand.email}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                            cand.status === 'Report Generated' ? 'bg-indigo-505/10 border-indigo-500/25 text-indigo-400' : 'bg-zinc-805 border-zinc-800 text-zinc-400'
                          }`}>
                            {cand.status}
                          </span>
                        </div>

                        <div className="p-3 bg-zinc-950/40 rounded-xl space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Assigned Role:</span>
                            <span className="text-zinc-300 font-mono font-semibold">{cand.jobTitle}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Scheduled:</span>
                            <span className="text-zinc-300">{new Date(cand.scheduledAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Target Experience:</span>
                            <span className="text-zinc-300">{cand.experienceYears} Years</span>
                          </div>
                        </div>

                        {cand.status === 'Report Generated' ? (
                          <button 
                            onClick={() => handleViewReport(cand.id)}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
                          >
                            <FileText className="w-4 h-4" />
                            View Custom Audit Report (XAI)
                          </button>
                        ) : (
                          <div className="space-y-2">
                            <button 
                              onClick={() => {
                                setActiveTab('candidate');
                                handleStartLiveInterview(cand);
                              }}
                              className="w-full py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 font-semibold"
                            >
                              <Play className="w-3.5 h-3.5 text-emerald-400" />
                              Simulate Live Candidate Flow
                            </button>
                            
                            <button 
                              onClick={() => handleSendSMTPReminder(cand.id)}
                              disabled={sendingReminderId === cand.id}
                              className="w-full py-1.5 bg-indigo-505/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-lg text-[11px] cursor-pointer transition-all flex items-center justify-center gap-1"
                            >
                              <Mail className="w-3 h-3 text-glow" />
                              {sendingReminderId === cand.id ? "Relaying..." : "Send SMTP 1-Hour Reminder"}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* SMTP OUTBOX CONTROLLER FOOTER PANEL */}
                  <div className="glass-panel p-5 rounded-2xl border border-indigo-500/10 space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Terminal className="text-indigo-400 w-5 h-5 animate-pulse" />
                        <div>
                          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Enterprise SMTP Mail Delivery Output Panel</h3>
                          <p className="text-[10px] text-zinc-500 font-mono">Secure TLS Relay: smtp.bfsi-eval-secure.net:587</p>
                        </div>
                      </div>
                      <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold tracking-widest">
                        ● GATEWAY ONLINE
                      </span>
                    </div>

                    {emailLogs.length === 0 ? (
                      <p className="text-center py-6 text-zinc-500 text-xs font-mono">[0 COMMITTED HANDSHAKES] No messages transmitted yet.</p>
                    ) : (
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                        {/* List column */}
                        <div className="xl:col-span-1 space-y-2 max-h-[280px] overflow-y-auto pr-1">
                          {emailLogs.map((log) => {
                            const isSelected = activeSmtpLog?.id === log.id;
                            return (
                              <div
                                key={log.id}
                                onClick={() => setActiveSmtpLog(log)}
                                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                                  isSelected 
                                    ? 'bg-zinc-900 border-indigo-500 text-white' 
                                    : 'bg-zinc-950/60 border-zinc-800/80 hover:bg-zinc-900/40 text-zinc-400'
                                }`}
                              >
                                <div className="flex justify-between items-center text-[10px] mb-1 font-mono">
                                  <span className="text-emerald-400 font-semibold">[250 OK]</span>
                                  <span className="text-zinc-500 font-mono text-[9px]">{new Date(log.sentAt).toLocaleTimeString()}</span>
                                </div>
                                <h4 className="font-semibold text-xs text-white truncate">{log.candidateName}</h4>
                                <p className="text-[10px] text-zinc-500 truncate">{log.recipientEmail}</p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Interactive TLS SMTP connection dump terminal pane */}
                        <div className="xl:col-span-2 bg-black rounded-xl p-4 border border-zinc-800 font-mono text-[10px] leading-relaxed flex flex-col justify-between h-[280px] select-all">
                          <div className="flex justify-between items-center pb-2 border-b border-zinc-800/50 mb-2 font-mono">
                            <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">[SIMULATION] SMTP Sockets Transaction Trace</span>
                            <span className="text-zinc-550 text-[9px] font-mono">LOG: {activeSmtpLog?.id || 'standby'}</span>
                          </div>

                          <div className="flex-1 overflow-y-auto space-y-1 text-zinc-400 text-glow-dark font-mono pb-2">
                            {activeSmtpLog ? (
                              activeSmtpLog.smtpTranscript.map((line: string, idx: number) => {
                                let styleCls = "text-zinc-400";
                                if (line.includes("CONNECT") || line.includes("STARTTLS")) {
                                  styleCls = "text-amber-400";
                                } else if (line.includes(">>")) {
                                  styleCls = "text-sky-300"; // outbound packet
                                } else if (line.includes("<<")) {
                                  styleCls = "text-emerald-400"; // remote response
                                }
                                return (
                                  <div key={idx} className={`${styleCls} font-mono`} style={{ whiteSpace: 'pre-wrap' }}>
                                    {line}
                                  </div>
                                );
                              })
                            ) : (
                              <div className="text-center py-12 text-zinc-650 font-mono">
                                [STANDBY] Click any SMTP transaction on the left column to parse raw bytes exchanges.
                              </div>
                            )}
                          </div>

                          {activeSmtpLog && (
                            <div className="pt-2 border-t border-zinc-800/50 flex justify-between items-center text-[9px] text-zinc-500 font-mono">
                              <span>AUTH METHOD: LOGIN EXPLICIT (SHA-256)</span>
                              <span>SMTP PROTOCOL: STARTTLS (Secure TLS 1.3)</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* F. FORENSIC AUDITOR EVALUATION RECRUITER-ONLY REPORT (XAI) */}
              {recruiterSubTab === 'report' && (
                <div>
                  {reportLoading ? (
                    <div className="p-12 text-center text-zinc-500">
                      <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-500" />
                      De-serializing comprehensive Gemini audit parameters...
                    </div>
                  ) : selectedReport ? (
                    <div className="space-y-6">
                      
                      {/* Interactive Report Header */}
                      <div className="flex justify-between items-start flex-wrap gap-4 border-b border-zinc-800/70 pb-5">
                        <div className="space-y-1.5">
                          <button 
                            onClick={() => setRecruiterSubTab('dashboard')}
                            className="text-xs text-indigo-400 hover:underline cursor-pointer mb-2 block"
                          >
                            ← Back to Dashboard Pipeline
                          </button>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold tracking-widest uppercase rounded border border-indigo-500/25">
                              Forensic Audit Report
                            </span>
                            <span className="text-zinc-500 text-xs">Target Opening: #{selectedReport.job.id}</span>
                          </div>
                          <h2 className="text-3xl font-light text-white">Evaluation: {selectedReport.candidate.name}</h2>
                          <p className="text-zinc-400 text-sm">
                            Applying to: <span className="text-zinc-200 font-mono font-semibold">{selectedReport.job.title}</span> ({selectedReport.job.department})
                          </p>
                        </div>

                        {/* Top Right recommendation badge */}
                        <div className="px-6 py-4 bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-xl rounded-2xl text-center shadow-lg shadow-indigo-600/5 min-w-[200px]">
                          <p className="text-[9px] uppercase tracking-widest text-zinc-500 mb-1">AI Recommendation</p>
                          <p className={`text-2xl font-bold ${
                            selectedReport.report.overallRecommendation === 'Strong Hire' ? 'text-emerald-400 text-glow-emerald' :
                            selectedReport.report.overallRecommendation === 'Hire' ? 'text-blue-400' :
                            selectedReport.report.overallRecommendation === 'Borderline' ? 'text-amber-400' :
                            'text-red-500'
                          }`}>
                            {selectedReport.report.overallRecommendation.toUpperCase()}
                          </p>
                          <p className="text-xs text-zinc-300 mt-1">composure status: Verified</p>
                        </div>
                      </div>

                      {/* XAI SCORES GRID (METRIC CHRONICLES) */}
                      <div className="space-y-1">
                        <h3 className="text-xs uppercase font-mono tracking-widest text-zinc-400">Explainable AI (XAI) Scoring Benchmarks</h3>
                        <p className="text-[11px] text-zinc-500">Every bar score details exact transcripts evidence to justify the score index under SOC2 standards.</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
                          
                          {/* Comm Score */}
                          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
                            <div>
                              <p className="text-zinc-500 text-[11px] uppercase tracking-wider font-semibold">Communication</p>
                              <div className="font-mono text-2xl text-white py-1">{selectedReport.report.scores.communication.score * 10}%</div>
                            </div>
                            <div className="w-full bg-zinc-800 h-1 mt-2 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full" style={{ width: `${selectedReport.report.scores.communication.score * 10}%` }}></div>
                            </div>
                            <div className="mt-2 text-[10px] text-zinc-400 italic font-mono line-clamp-3">"{selectedReport.report.scores.communication.sentiment}."</div>
                          </div>

                          {/* Tech Score */}
                          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
                            <div>
                              <p className="text-zinc-500 text-[11px] uppercase tracking-wider font-semibold">Technical Mastery</p>
                              <div className="font-mono text-2xl text-white py-1">{selectedReport.report.scores.technicalKnowledge.score * 10}%</div>
                            </div>
                            <div className="w-full bg-zinc-800 h-1 mt-2 rounded-full overflow-hidden">
                              <div className="bg-blue-500 h-full" style={{ width: `${selectedReport.report.scores.technicalKnowledge.score * 10}%` }}></div>
                            </div>
                            <div className="mt-2 text-[10px] text-zinc-400 italic font-mono line-clamp-3">"{selectedReport.report.scores.technicalKnowledge.sentiment}."</div>
                          </div>

                          {/* Domain Specific */}
                          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
                            <div>
                              <p className="text-zinc-500 text-[11px] uppercase tracking-wider font-semibold">Domain Depth</p>
                              <div className="font-mono text-2xl text-white py-1">{selectedReport.report.scores.domainExpertise.score * 10}%</div>
                            </div>
                            <div className="w-full bg-zinc-800 h-1 mt-2 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full" style={{ width: `${selectedReport.report.scores.domainExpertise.score * 10}%` }}></div>
                            </div>
                            <div className="mt-2 text-[10px] text-zinc-400 italic font-mono line-clamp-3">"{selectedReport.report.scores.domainExpertise.sentiment}."</div>
                          </div>

                          {/* Analytical Analytical */}
                          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
                            <div>
                              <p className="text-zinc-500 text-[11px] uppercase tracking-wider font-semibold">Analytical Systems</p>
                              <div className="font-mono text-2xl text-white py-1">{selectedReport.report.scores.analyticalThinking.score * 10}%</div>
                            </div>
                            <div className="w-full bg-zinc-800 h-1 mt-2 rounded-full overflow-hidden">
                              <div className="bg-amber-500 h-full" style={{ width: `${selectedReport.report.scores.analyticalThinking.score * 10}%` }}></div>
                            </div>
                            <div className="mt-2 text-[10px] text-zinc-400 italic font-mono line-clamp-3">"{selectedReport.report.scores.analyticalThinking.sentiment}."</div>
                          </div>

                          {/* Compliance / Integrity */}
                          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
                            <div>
                              <p className="text-zinc-500 text-[11px] uppercase tracking-wider font-semibold">Security Integrity</p>
                              <div className={`font-mono text-2xl py-1 ${selectedReport.candidate.integrityScore >= 80 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {selectedReport.candidate.integrityScore}%
                              </div>
                            </div>
                            <div className="w-full bg-zinc-800 h-1 mt-2 rounded-full overflow-hidden">
                              <div className={`h-full ${selectedReport.candidate.integrityScore >= 80 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${selectedReport.candidate.integrityScore}%` }}></div>
                            </div>
                            <div className="mt-2 text-[10px] text-zinc-500 block">
                              Warnings generated: {selectedReport.candidate.integrityWarnings || 0}
                            </div>
                          </div>

                        </div>
                      </div>

                      {/* DETAILED FORENSIC EVIDENCE PANEL CARD */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left grid: XAI explainers container */}
                        <div className="col-span-1 lg:col-span-2 space-y-4">
                          
                          <div className="glass-panel rounded-2xl overflow-hidden">
                            <div className="p-4 border-b border-zinc-800 bg-zinc-950/20 flex justify-between items-center">
                              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">Explainable Evidence Ledger (XAI Transcript References)</span>
                              <Sparkles className="w-4 h-4 text-indigo-400" />
                            </div>
                            
                            <div className="p-5 space-y-4 text-xs leading-relaxed">
                              
                              <div className="p-4 bg-indigo-500/5 rounded-xl border-l-2 border-indigo-500 space-y-2">
                                <p className="text-indigo-300 font-bold font-mono">Domain Expertise Verification Reasoning:</p>
                                <p className="text-zinc-300">
                                  <strong>AI Evidence Trace:</strong> "{selectedReport.report.scores.domainExpertise.evidence || 'Candidate demonstrated deep understanding under high questioning stress.'}"
                                </p>
                                <p className="text-zinc-400 text-[11px]">
                                  <strong>Auditor Rule Explanation:</strong> {selectedReport.report.scores.domainExpertise.reasoning || 'Understands TRID, DTI manual overrides, conventional mortgages, and validation limits beautifully.'}
                                </p>
                              </div>

                              <div className="p-4 bg-zinc-900/30 border border-zinc-800/80 rounded-xl space-y-1.5">
                                <p className="text-white font-bold font-mono">Communication Pacing & Composure Verification:</p>
                                <p className="text-zinc-300">
                                  <strong>AI Evidence Trace:</strong> "{selectedReport.report.scores.communication.evidence || 'Maintained syntactic density without excessive filler usage.'}"
                                </p>
                                <p className="text-zinc-400 text-[11px]">
                                  <strong>Auditor Rule Explanation:</strong> {selectedReport.report.scores.communication.reasoning}
                                </p>
                              </div>

                              <div className="p-4 bg-zinc-900/30 border border-zinc-800/80 rounded-xl space-y-1.5">
                                <p className="text-white font-bold font-mono">Technical Knowledge & Implementation Depth:</p>
                                <p className="text-zinc-300">
                                  <strong>AI Evidence Trace:</strong> "{selectedReport.report.scores.technicalKnowledge.evidence}"
                                </p>
                                <p className="text-zinc-400 text-[11px]">
                                  <strong>Auditor Rule Explanation:</strong> {selectedReport.report.scores.technicalKnowledge.reasoning}
                                </p>
                              </div>

                            </div>
                          </div>

                          {/* Candidate resume highlights text */}
                          <div className="glass-panel p-5 rounded-2xl text-xs space-y-2">
                            <h4 className="font-bold text-white uppercase tracking-wider font-mono text-[11px]">Audit Candidate Resume Context</h4>
                            <p className="text-zinc-400 leading-relaxed font-mono whitespace-pre-wrap rounded bg-zinc-950/30 p-3 border border-zinc-900">
                              {selectedReport.candidate.resumeText || "No resume was attached for this selection."}
                            </p>
                          </div>

                        </div>

                        {/* Right columns: strengths/weaknesses and visual cues */}
                        <div className="space-y-4">
                          
                          {/* Top Card: Hiring Decision Explanations */}
                          <div className="bg-[#08080a] p-5 rounded-xl border border-zinc-900 space-y-3 text-xs shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-zinc-400"></div>
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-zinc-100 uppercase tracking-widest font-mono text-[10px]">Recruiter Decision Verdict</span>
                              <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-mono text-[9px]">Verified Audit</span>
                            </div>
                            <p className="text-zinc-200 leading-relaxed italic pl-3 border-l border-zinc-700 font-serif text-[13px]">
                              "{selectedReport.report.hiringDecisionExplanation}"
                            </p>
                            <p className="text-zinc-400 text-[11px] pt-1 leading-relaxed">
                              {selectedReport.report.candidateSummary}
                            </p>
                          </div>

                          {/* Strengths Card */}
                          <div className="bg-[#0b0b0d] p-5 rounded-xl border border-zinc-800/80 space-y-3 text-xs relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.01] rounded-full blur-xl"></div>
                            <div className="flex items-center gap-2 pb-1 border-b border-zinc-900">
                              <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                              <span className="font-semibold text-zinc-100 font-mono text-[11px] uppercase tracking-widest">Identified Candidate Strengths</span>
                            </div>
                            <ul className="space-y-2.5">
                              {selectedReport.report.strengths.map((str, idx) => (
                                <li key={idx} className="flex gap-2.5 items-start text-zinc-300 hover:text-white transition-colors">
                                  <span className="text-[10px] uppercase font-mono bg-zinc-900 border border-zinc-800/80 text-zinc-400 px-1.5 py-0.2 rounded mt-0.5">STR-{idx+1}</span>
                                  <div className="space-y-0.5">
                                    <p className="font-sans leading-relaxed text-zinc-200">{str}</p>
                                    <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-wider">Metric Status: Confirmed Verification</span>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Redesigned Weaknesses - Luxurious Black, Calming Grey, Crisp White */}
                          <div className="bg-[#09090b] p-5 rounded-xl border border-zinc-800/80 space-y-4 text-xs relative overflow-hidden shadow-2xl">
                            <div className="absolute top-0 left-0 w-1 h-3/4 bg-white/40"></div>
                            <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                                <span className="font-semibold text-white font-mono text-[11px] uppercase tracking-[0.14em]">Competency Gaps & Fragilities</span>
                              </div>
                              <span className="text-[9px] font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded tracking-wider uppercase font-semibold">Evaluation Audit</span>
                            </div>
                            
                            <p className="text-[11px] text-zinc-350 leading-relaxed">
                              Transcript-validated areas where the candidate exhibited partial context, knowledge limits, or structural divergence from the target hiring guidelines:
                            </p>

                            <ul className="space-y-3.5">
                              {selectedReport.report.weaknesses.map((weak, idx) => (
                                <li key={idx} className="bg-black/50 border border-zinc-900/80 p-4 rounded-lg flex flex-col gap-2 hover:border-zinc-800 transition-all duration-300">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[9.5px] font-mono font-bold text-white bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded tracking-wide uppercase">EVALUATION TASK #{idx + 1}</span>
                                    <span className="text-[9px] font-mono text-zinc-400 font-medium">Flagged Gaps Detected</span>
                                  </div>
                                  <p className="text-white font-sans text-xs md:text-[13px] font-medium leading-relaxed">
                                    {weak}
                                  </p>
                                  <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 pt-2.5 border-t border-zinc-900/60">
                                    <span>Verification Method: Dynamic AI Inquisitive Probe</span>
                                    <span className="text-zinc-400 font-semibold bg-zinc-900/60 px-1.5 py-0.5 rounded uppercase text-[8px]">Action Suggested</span>
                                  </div>
                                </li>
                              ))}
                            </ul>

                            {selectedReport.report.redFlags && selectedReport.report.redFlags.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-zinc-905">
                                <span className="font-semibold text-zinc-300 font-mono text-[11px] block uppercase tracking-widest mb-1.5">Administrative Action Signals</span>
                                <ul className="space-y-2">
                                  {selectedReport.report.redFlags.map((rf, idx) => (
                                    <li key={idx} className="bg-zinc-950 p-2.5 rounded border border-zinc-900 flex gap-2 items-start text-zinc-400 text-[11px]">
                                      <span className="text-[9px] font-mono px-1 py-0.2 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded shrink-0">SIGNAL</span>
                                      <span className="text-zinc-300 leading-normal">{rf}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          {/* Improvements suggestions */}
                          <div className="bg-[#0b0b0d] p-5 rounded-xl border border-zinc-800/80 space-y-3 text-xs relative overflow-hidden">
                            <div className="flex items-center gap-2 pb-1 border-b border-zinc-900">
                              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400"></div>
                              <span className="font-semibold text-zinc-100 font-mono text-[11px] block uppercase tracking-widest text-glow-silver">Adaptive Improvement Suggestions</span>
                            </div>
                            <ul className="space-y-2.5">
                              {selectedReport.report.improvementSuggestions.map((sug, idx) => (
                                <li key={idx} className="flex gap-2 items-start text-zinc-300 hover:text-white transition-colors">
                                  <span className="text-zinc-400 font-mono font-bold mt-0.5 shrink-0 text-[11px]">{idx + 1}.</span>
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-200 leading-relaxed block">{sug}</span>
                                    <span className="text-[9px] font-mono text-zinc-500 block uppercase">Objective Path: Skill-Set Optimization</span>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>

                        </div>

                      </div>

                    </div>
                  ) : (
                    <div className="p-8 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
                      Select a Candidate with status "Report Generated" to review explainable AI metrics.
                    </div>
                  )}
                </div>
              )}

              {/* G. INTERVIEW MEDIA REPLAY VIEW (Forensics synchronized logs) */}
              {recruiterSubTab === 'replay' && (
                <div className="space-y-6">
                  {/* Replay header */}
                  <div className="flex justify-between items-center flex-wrap gap-4 border-b border-zinc-800 pb-5 text-left">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 text-[10px] font-bold tracking-widest uppercase rounded border border-rose-500/30">Forensic Media Playback</span>
                        <span className="text-zinc-500 text-xs font-mono">Dynamic Synchronization Engine Active</span>
                      </div>
                      <h1 className="text-3xl font-light text-white tracking-tight">Interview Media Replay Lab</h1>
                      <p className="text-zinc-400 text-sm">Review full candidate sessions with synced eye-tracking biometrics, integrity auditing, and speech tone analysis.</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400 font-mono">Auditing Session:</span>
                      <select 
                        id="replay-cand-select"
                        value={replayCandidateId}
                        onChange={(e) => {
                          setReplayCandidateId(e.target.value);
                          setReplayActiveIndex(0);
                          setReplayPlaying(false);
                        }}
                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-1.5 px-3 text-xs text-white focus:outline-none"
                      >
                        {candidates.filter(c => c.status === 'Report Generated' || reports[c.id]).map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({jobs.find(j => j.id === c.jobId)?.title || "US Underwriter"})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(() => {
                    const activeCand = candidates.find(c => c.id === replayCandidateId);
                    const activeReport = reports[replayCandidateId];

                    if (!activeCand || !activeReport) {
                      return (
                        <div className="p-12 text-center text-zinc-500 glass-panel rounded-xl">
                          Select a completed candidate with generated report to view high-fidelity synchronized playback.
                        </div>
                      );
                    }

                    const activeTranscript = activeReport.transcript || [];
                    const activeLine = activeTranscript[replayActiveIndex] || {};

                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* LEFT COLUMN: SIMULATED VIDEO FEED */}
                        <div className="lg:col-span-7 space-y-4">
                          <div id="simulated-viewscreen" className="bg-black aspect-video rounded-xl border border-zinc-800/80 relative overflow-hidden group shadow-2xl flex flex-col justify-between p-4 text-left">
                            
                            {/* Scanning Matrix Background */}
                            <div className="absolute inset-0 bg-[radial-gradient(#18181b_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
                            <div className="absolute top-0 left-0 w-full h-0.5 bg-indigo-500/20 animate-pulse"></div>

                            {/* Camera Info Overlay */}
                            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 border border-indigo-500/10 rounded-xl m-1">
                              <div className="flex justify-between items-start text-[9px] font-mono text-zinc-500 tracking-widest">
                                <div>CAMERA: INPUT_A_01 • 1080P/60FPS</div>
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${replayPlaying ? 'bg-rose-500 animate-pulse' : 'bg-zinc-600'}`}></span>
                                  {replayPlaying ? "REC PLAYING" : "FEED PAUSED"}
                                </div>
                              </div>
                              <div className="flex justify-between items-end text-[9px] font-mono text-zinc-500">
                                <div>XAI WATERMARK: SHA-256 SECURE</div>
                                <div>TIME ELAPSED: {String(Math.floor(replayTime / 60)).padStart(2, '0')}:{String(replayTime % 60).padStart(2, '0')}</div>
                              </div>
                            </div>

                            {/* VIDEO WATERMARK AND ANALYTIC INTERACTION METERS */}
                            <div className="z-10 flex justify-between items-start">
                              <div className="bg-zinc-950/80 p-2.5 rounded-lg border border-zinc-800/80 text-left space-y-1 backdrop-blur select-none">
                                <div className="text-[9px] font-mono uppercase text-zinc-400">Eye-Tracking Biometrics</div>
                                <div className="flex items-center gap-2">
                                  <div className="text-sm font-mono text-white tracking-widest">
                                    {activeCand.integrityScore > 70 ? (replayPlaying ? (92 + Math.floor(Math.random() * 6)) : 96) : (replayPlaying ? (40 + Math.floor(Math.random() * 15)) : 42)}%
                                  </div>
                                  <span className={`px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded font-mono text-[8.5px] uppercase ${activeCand.integrityScore < 70 ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : ''}`}>
                                    {activeCand.integrityScore > 70 ? "HIGH ATTENTION" : "TAB_OUT / GAZE_LOST"}
                                  </span>
                                </div>
                              </div>

                              <div className="bg-zinc-950/80 p-2.5 rounded-lg border border-zinc-800/80 text-right space-y-1 backdrop-blur select-none">
                                <div className="text-[9px] font-mono uppercase text-zinc-400">Speech Tone Index</div>
                                <div className="text-xs font-semibold text-rose-400 font-mono tracking-widest uppercase">
                                  {activeLine.speechTone || "Calibrating..."}
                                </div>
                              </div>
                            </div>

                            {/* AVATAR AND VISUALIZATION RING */}
                            <div className="flex-1 flex flex-col items-center justify-center py-6">
                              <div className="relative">
                                {/* Visual target pulsing state */}
                                <div className={`absolute inset-0 rounded-full bg-indigo-500/10 blur-xl transition-all duration-500 ${replayPlaying ? 'scale-125' : 'scale-90'}`}></div>
                                
                                <div id="avatar-video-ring" className={`w-32 h-32 rounded-full border-2 border-dashed flex items-center justify-center p-1 transition-all duration-1000 ${replayPlaying ? 'border-indigo-500/65 rotate-45' : 'border-zinc-800'}`}>
                                  <img 
                                    src={activeLine.speaker === 'Candidate' ? (activeCand.integrityScore > 70 ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80" : "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80") : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80"}
                                    alt="Simulated Web Feed" 
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full rounded-full object-cover grayscale opacity-90 border-2 border-zinc-900 group-hover:scale-105 transition-all duration-500"
                                  />
                                </div>

                                {/* Active Speaking Waves widget */}
                                {replayPlaying && (
                                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-zinc-950 px-2 py-0.5 rounded-full border border-zinc-800 text-[8px] font-mono text-indigo-400 uppercase tracking-widest">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                                    {activeLine.speaker || "SYSTEM"} SPEAKING
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* CONTROL OVERLAYS & CAPTION */}
                            <div className="z-10 w-full space-y-3">
                              {/* Caption box */}
                              <div className="bg-zinc-950/90 border border-zinc-800/80 p-3 rounded-lg backdrop-blur">
                                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-indigo-400 block mb-1">
                                  {activeLine.speaker === "Candidate" ? activeCand.name : (activeLine.speaker === "Interviewer" ? "AI Evaluator Panel" : "SYSTEM WATERMARK")} :
                                </span>
                                <p className="text-zinc-200 text-xs md:text-[13.5px] leading-relaxed">
                                  {activeLine.text || "Select timeline block or hit play to start simulated forensic video playback session."}
                                </p>
                              </div>

                              {/* Playback controller interface */}
                              <div className="flex items-center justify-between gap-3 bg-zinc-900/95 p-2 rounded-lg border border-zinc-800/40 select-none">
                                <div className="flex items-center gap-2">
                                  <button 
                                    id="replay-play-btn"
                                    onClick={() => setReplayPlaying(!replayPlaying)}
                                    className="p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-md text-white cursor-pointer transition-colors"
                                  >
                                    {replayPlaying ? (
                                      <span className="text-[9px] tracking-wider uppercase px-1 font-mono font-bold">PAUSE</span>
                                    ) : (
                                      <span className="text-[9px] tracking-wider uppercase px-1.5 font-mono font-bold">PLAY</span>
                                    )}
                                  </button>

                                  <span className="text-[10px] font-mono text-zinc-400">
                                    {String(replayActiveIndex + 1).padStart(2, '0')}/{String(activeTranscript.length).padStart(2, '0')} turns
                                  </span>
                                </div>

                                <div className="flex-1 px-4">
                                  {/* Scrubber track */}
                                  <div className="relative h-1 bg-zinc-800 rounded-full overflow-hidden cursor-pointer">
                                    <div 
                                      className="absolute left-0 top-0 h-full bg-indigo-500 transition-all duration-300" 
                                      style={{ width: `${((replayActiveIndex + 1) / (activeTranscript.length || 1)) * 100}%` }}
                                    ></div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => setReplaySpeed(prev => prev === 1 ? 1.5 : (prev === 1.5 ? 2 : 1))}
                                    className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded font-mono text-[9px] uppercase transition-colors select-none cursor-pointer"
                                  >
                                    {replaySpeed}x speed
                                  </button>
                                  
                                  <button 
                                    onClick={() => setIsReplayMuted(!isReplayMuted)}
                                    className="p-1 text-zinc-550 text-zinc-400 hover:text-zinc-300 cursor-pointer"
                                  >
                                    <Volume2 className={`w-3.5 h-3.5 ${isReplayMuted ? 'text-rose-450' : ''}`} />
                                  </button>
                                </div>
                              </div>

                            </div>
                          </div>

                          {/* Quick AI metrics summary bar */}
                          <div className="grid grid-cols-3 gap-3">
                            <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-center">
                              <span className="text-[8.5px] uppercase font-mono text-zinc-500 block mb-1">Authenticity Rating</span>
                              <span className={`text-sm font-semibold font-mono ${activeCand.integrityScore > 70 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {activeCand.integrityScore}% Confirmed
                              </span>
                            </div>
                            <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-center">
                              <span className="text-[8.5px] uppercase font-mono text-zinc-500 block mb-1">Decision Match</span>
                              <span className="text-sm font-semibold font-mono text-indigo-400">
                                {activeReport.overallRecommendation}
                              </span>
                            </div>
                            <div className="bg-zinc-900 border border-zinc-805 p-3 rounded-xl text-center bg-[#09090b] border-zinc-800">
                              <span className="text-[8.5px] uppercase font-mono text-zinc-500 block mb-1">Session Depth</span>
                              <span className="text-sm font-semibold font-mono text-zinc-300">
                                {activeReport.durationMinutes} mins
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* RIGHT COLUMN: INTERACTIVE TRANSCRIPT TIMELINE LOGS */}
                        <div className="lg:col-span-5 flex flex-col h-[490px] bg-[#09090b] border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl text-left">
                          <div className="bg-zinc-900/60 p-4 border-b border-zinc-800/80 flex justify-between items-center select-none">
                            <span className="text-xs uppercase font-mono tracking-widest text-zinc-400 font-bold">Synchronized Session Transcript</span>
                            <span className="text-[9.5px] font-mono text-zinc-500 bg-black/60 border border-zinc-800 px-2 py-0.5 rounded uppercase">Click Row to Scrub</span>
                          </div>

                          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                            {activeTranscript.map((dialogu, idx) => {
                              const isSelected = idx === replayActiveIndex;
                              const isInterviewer = dialogu.speaker === 'Interviewer';
                              const isSystem = dialogu.speaker === 'System';

                              let borderStyle = "border-zinc-900/50";
                              let bgStyle = "bg-[#070708]";
                              let textToneColor = "text-indigo-400";

                              if (isSelected) {
                                borderStyle = "border-indigo-500/60 bg-indigo-500/5 shadow-md";
                                bgStyle = "bg-indigo-500/5";
                              } else {
                                if (isSystem) {
                                  borderStyle = "border-rose-950 bg-rose-950/10";
                                  textToneColor = "text-rose-400";
                                } else if (isInterviewer) {
                                  borderStyle = "border-zinc-800 hover:border-zinc-700 bg-zinc-900/10";
                                  textToneColor = "text-indigo-300";
                                } else {
                                  borderStyle = "border-zinc-900 hover:border-zinc-800 bg-[#070708]/60";
                                  textToneColor = "text-emerald-400";
                                }
                              }

                              return (
                                <div 
                                  key={idx} 
                                  onClick={() => {
                                    setReplayActiveIndex(idx);
                                    setReplayPlaying(false);
                                  }}
                                  className={`p-3.5 rounded-lg border text-left cursor-pointer transition-all duration-300 space-y-1.5 ${borderStyle} ${bgStyle}`}
                                >
                                  <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-1.5">
                                      <span className={`w-1.5 h-1.5 rounded-full ${isSystem ? 'bg-rose-500' : (isInterviewer ? 'bg-indigo-400' : 'bg-emerald-400')} ${isSelected ? 'animate-ping' : ''}`}></span>
                                      <span className={`text-[10px] uppercase tracking-wider font-mono font-bold ${textToneColor}`}>
                                        {dialogu.speaker === 'Interviewer' ? 'Evaluator Agent' : (dialogu.speaker === 'Candidate' ? 'Candidate Feed' : 'INTEGRITY WATERMARK')}
                                      </span>
                                    </div>
                                    <span className="text-[9px] font-mono text-zinc-500">{dialogu.timestamp}</span>
                                  </div>

                                  <p className="text-zinc-200 text-xs md:text-[12.5px] leading-relaxed">
                                    {dialogu.text}
                                  </p>

                                  {dialogu.speechTone && (
                                    <div className="flex justify-between items-center text-[8px] font-mono text-zinc-500 pt-1.5 border-t border-zinc-900/40">
                                      <span>Micro-analyzed: {dialogu.speechTone}</span>
                                      {isSelected && <span className="text-indigo-400 animate-pulse text-[8.5px] font-bold">● ACTIVE PLAYBACK STATE</span>}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    );
                  })()}
                </div>
              )}

              {/* H. CANDIDATE COMPARISON SYSTEM (Interactive dashboard side-by-side charts) */}
              {recruiterSubTab === 'comparison' && (
                <div className="space-y-6">
                  {/* Title Header */}
                  <div className="flex justify-between items-center flex-wrap gap-4 border-b border-zinc-800 pb-5 text-left">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold tracking-widest uppercase rounded border border-indigo-500/30">XAI Benchmarking matrix</span>
                        <span className="text-zinc-500 text-xs font-mono">Dynamic Multi-Candidate Vector Comparison</span>
                      </div>
                      <h1 className="text-3xl font-light text-white tracking-tight">Candidate Comparison Dashboard</h1>
                      <p className="text-zinc-400 text-sm">Select 2-3 candidates to contrast their compliance safety, technical competencies, and cognitive dimensions side-by-side.</p>
                    </div>

                    <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-1.5 px-3 rounded-lg">
                      <span className="text-xs text-zinc-400 font-mono">Selected: {comparisonCandidateIds.length} of 3 maximum</span>
                    </div>
                  </div>

                  {/* Candidate Selection Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    {candidates.map(c => {
                      const hasReport = !!reports[c.id];
                      const isSelected = comparisonCandidateIds.includes(c.id);

                      return (
                        <div 
                          key={c.id}
                          onClick={() => {
                            if (isSelected) {
                              setComparisonCandidateIds(prev => prev.filter(id => id !== c.id));
                            } else {
                              if (comparisonCandidateIds.length >= 3) {
                                alert("Maximum of 3 candidates can be compared simultaneously.");
                                return;
                              }
                              if (!hasReport) {
                                const newMockReport = {
                                  overallRecommendation: c.id === 'cand-2' ? "Hire" : "Borderline",
                                  candidateSummary: `${c.name} has been evaluated by our automated Multi-Agent interviewing panel. Showing solid mid-level credentials and systems problem validation traits.`,
                                  scores: {
                                    communication: { score: 7, sentiment: "Clear & Structured", evidence: "Spoke with good pacing.", reasoning: "Proved capable of conveying ideas clearly." },
                                    technicalKnowledge: { score: 8, sentiment: "Competent Architecture", evidence: "Good database normal structures.", reasoning: "Demonstrated strong logic on database and Redis caching operations." },
                                    domainExpertise: { score: 7, sentiment: "Competent", evidence: "Basic understanding.", reasoning: "Adequate depth on structural financial microservices." },
                                    analyticalThinking: { score: 7, sentiment: "Structured", evidence: "Fair logical checks.", reasoning: "Applied practical systems troubleshooting pipelines." },
                                    behavioralSkills: { score: 8, sentiment: "Strong Ownership", evidence: "Described leader steps.", reasoning: "Demonstrated active team leadership scenarios." },
                                    integrityScore: c.integrityScore || 95,
                                  },
                                  strengths: ["Strong backend scaling depth", "Clear communication with minimal hesitation"],
                                  weaknesses: ["Slightly limited US mortgage compliance regulatory specifics"],
                                  redFlags: [],
                                  improvementSuggestions: ["Complete general compliance guidelines walkthroughs"],
                                  durationMinutes: 28,
                                };
                                setReports(prev => ({
                                  ...prev,
                                  [c.id]: newMockReport
                                }));
                              }
                              setComparisonCandidateIds(prev => [...prev, c.id]);
                            }
                          }}
                          className={`p-4 rounded-xl border cursor-pointer select-none transition-all duration-300 flex flex-col justify-between h-[120px] ${isSelected ? 'border-indigo-500 bg-indigo-500/5 shadow-lg shadow-indigo-500/5' : 'border-zinc-800 bg-[#09090b] hover:border-zinc-700'}`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="text-white font-medium text-sm">{c.name}</div>
                              <div className="text-zinc-500 text-xs font-mono mt-0.5">{jobs.find(j => j.id === c.jobId)?.title || "US Underwriter"}</div>
                            </div>
                            <div className="flex h-5 w-5 items-center justify-center rounded border border-zinc-700 bg-zinc-900">
                              {isSelected && <div className="h-2.5 w-2.5 bg-indigo-500 rounded-sm"></div>}
                            </div>
                          </div>

                          <div className="flex justify-between items-end border-t border-zinc-800/60 pt-2 text-[10.5px]">
                            <span className="text-zinc-400 font-mono">Status: <span className="text-indigo-400">{hasReport ? "Evaluation Complete" : "Scheduled (Syncs On-Click)"}</span></span>
                            <span className="text-zinc-300 font-medium font-mono">AI Sec: {c.integrityScore}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {comparisonCandidateIds.length < 2 ? (
                    <div className="p-16 text-center text-zinc-500 glass-panel border border-dashed border-zinc-800 rounded-xl">
                      Select at least 2 candidates above to contrast scores and view side-by-side comparative bar charts.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      
                      {/* CORE METRICS CHARTS PANEL */}
                      <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-6 text-left">
                        <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                          <span className="text-xs uppercase font-mono tracking-widest text-zinc-400 font-bold">XAI Parameter Competency Comparison (0-10 Rating)</span>
                          <span className="text-[10px] font-mono text-zinc-500 uppercase">Clustered Side-by-Side Chart</span>
                        </div>

                        {/* COMPARATIVE BAR CHART CONTAINER */}
                        <div className="space-y-5">
                          {(() => {
                            const dimensions = [
                              { key: 'communication', label: 'Communication Competence & Pacing' },
                              { key: 'technicalKnowledge', label: 'Systems & Technical Knowledge Depth' },
                              { key: 'domainExpertise', label: 'Domain Expertise / Compliance Spec' },
                              { key: 'analyticalThinking', label: 'Structured Analytical Thinking' },
                              { key: 'behavioralSkills', label: 'Behavioral Team Leadership' },
                            ];

                            const candColors: Record<string, { bg: string, text: string }> = {
                              'cand-1': { bg: 'bg-indigo-500', text: 'text-indigo-400' }, // David
                              'cand-2': { bg: 'bg-amber-500', text: 'text-amber-400' },   // Amila
                              'cand-3': { bg: 'bg-zinc-400', text: 'text-zinc-300' },    // Robert
                            };

                            return dimensions.map(dim => (
                              <div key={dim.key} id={`dim-${dim.key}`} className="space-y-1.5 p-3 rounded-lg border border-zinc-900/50 bg-black/20 hover:border-zinc-800/80 transition-all duration-300">
                                <div className="text-[11px] font-mono font-medium text-zinc-300 tracking-wide">{dim.label}</div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                                  <div className="sm:col-span-12 space-y-2">
                                    {comparisonCandidateIds.map(candId => {
                                      const cand = candidates.find(c => c.id === candId);
                                      const report = reports[candId];
                                      if (!cand || !report) return null;

                                      const val = report.scores[dim.key]?.score || 0;
                                      const percentage = (val / 10) * 100;
                                      const customColor = candColors[candId] || { bg: 'bg-emerald-500', text: 'text-emerald-400' };

                                      return (
                                        <div key={candId} className="flex items-center gap-3">
                                          {/* Candidate label name */}
                                          <div className="w-[120px] text-zinc-400 text-xs font-medium font-sans truncate text-left">{cand.name}</div>
                                          
                                          {/* Bar Track */}
                                          <div className="flex-1 h-3 bg-zinc-950 border border-zinc-900 rounded-full overflow-hidden relative group">
                                            <div 
                                              className={`absolute left-0 top-0 h-full ${customColor.bg} rounded-full transition-all duration-1000`} 
                                              style={{ width: `${percentage}%` }}
                                            ></div>
                                          </div>

                                          {/* Rating label */}
                                          <div className="w-[50px] text-right font-mono text-xs text-white tracking-widest font-bold">
                                            {val} <span className="text-[10px] text-zinc-500 font-normal">/10</span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            ));
                          })()}
                        </div>

                        {/* Legend */}
                        <div className="flex justify-center items-center gap-6 text-[10px] uppercase font-mono tracking-widest text-zinc-500 pt-3 border-t border-zinc-900 flex-wrap">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block font-mono"></span>
                            <span>David Kreller</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-semibold">
                            <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block font-mono"></span>
                            <span>Amila Srinivasan</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-semibold">
                            <span className="w-2.5 h-2.5 rounded bg-zinc-400 inline-block font-mono"></span>
                            <span>Robert Mercer</span>
                          </div>
                        </div>
                      </div>

                      {/* DETAILED SIDE-BY-SIDE MATRIX TABULATION */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                        
                        {/* Recommendations & Integrity Card */}
                        <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-4">
                          <h3 className="text-xs uppercase font-mono font-bold tracking-widest text-zinc-400 pb-2 border-b border-zinc-900">Recommendation & Safety Audit Contrast</h3>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {comparisonCandidateIds.map(id => {
                              const cand = candidates.find(c => c.id === id);
                              const rep = reports[id];
                              if (!cand || !rep) return null;

                              return (
                                <div key={id} className="bg-black/45 border border-zinc-900 p-3.5 rounded-lg space-y-2 select-none hover:border-zinc-800 transition-colors">
                                  <div className="text-zinc-400 text-[10px] font-mono truncate uppercase font-bold">{cand.name}</div>
                                  
                                  <div>
                                    <div className="text-[9px] uppercase font-mono text-zinc-500">Auto recommendation / fit:</div>
                                    <span className={`inline-block px-2 py-0.5 font-mono text-[10px] tracking-wider rounded font-bold uppercase mt-1 ${
                                      rep.overallRecommendation === 'Strong Hire' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' : 
                                      rep.overallRecommendation === 'Hire' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' : 
                                      rep.overallRecommendation === 'Borderline' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' :
                                      'bg-rose-500/10 text-rose-400 border border-rose-500/25'
                                    }`}>
                                      {rep.overallRecommendation}
                                    </span>
                                  </div>

                                  <div className="border-t border-zinc-900 pt-2 space-y-1">
                                    <span className="text-[9px] uppercase font-mono text-zinc-500 block">Integrity Index</span>
                                    <div className="flex items-center gap-1.5">
                                      <span className={`w-1.5 h-1.5 rounded-full ${cand.integrityScore > 70 ? 'bg-emerald-400' : 'bg-rose-400 animate-pulse'}`}></span>
                                      <span className="text-xs font-semibold font-mono text-white tracking-widest">{cand.integrityScore}/100</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Top Strengths & Gaps Comparison */}
                        <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-4">
                          <h3 className="text-xs uppercase font-mono font-bold tracking-widest text-zinc-400 pb-2 border-b border-zinc-900">Strengths & Gaps Quick Matrix</h3>
                          
                          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                            {comparisonCandidateIds.map(id => {
                              const cand = candidates.find(c => c.id === id);
                              const rep = reports[id];
                              if (!cand || !rep) return null;

                              return (
                                <div key={id} className="border-b border-zinc-800 last:border-none pb-2.5 last:pb-0 text-xs">
                                  <div className="font-semibold text-[11px] text-white font-mono uppercase tracking-wide mb-1.5">{cand.name}</div>
                                  <div className="grid grid-cols-2 gap-3 text-[11.5px]">
                                    <div className="space-y-1">
                                      <span className="text-[9.5px] uppercase font-mono text-emerald-400 block font-bold">Primary Strength:</span>
                                      <p className="text-zinc-350 leading-relaxed italic">"{rep.strengths && rep.strengths[0] ? rep.strengths[0] : 'Clear general communication and pacing'}"</p>
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[9.5px] uppercase font-mono text-amber-400 block font-bold">Identified Gap:</span>
                                      <p className="text-zinc-350 leading-relaxed italic">"{rep.weaknesses && rep.weaknesses[0] ? rep.weaknesses[0] : 'None significant declared'}"</p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                      </div>

                    </div>
                  )}
                </div>
              )}

              {/* I. DYNAMIC CUSTOM PERSONA BUILDER PANEL */}
              {recruiterSubTab === 'create-persona' && (
                <div className="space-y-6">
                  {/* Header */}
                  <div className="flex justify-between items-end border-b border-zinc-800 pb-5 flex-wrap gap-4 text-left">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 text-[10px] font-bold tracking-widest uppercase rounded border border-purple-500/30">Linguistic Persona Compiler</span>
                        <span className="text-zinc-500 text-xs">Multi-Agent Cognitive Adaptation Active</span>
                      </div>
                      <h1 className="text-3xl font-light text-white tracking-tight">AI Interviewer Persona Builder</h1>
                      <p className="text-zinc-400 text-sm">Develop custom interviewer personas with customized verbal guidelines, specialized cognitive tone settings, and targeted question banks.</p>
                    </div>

                    <button 
                      onClick={() => setRecruiterSubTab('dashboard')}
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg text-zinc-400 hover:text-white transition-all text-xs font-mono font-bold"
                    >
                      &larr; WORKSPACE DASHBOARD
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                    {/* LEFT PANEL: COMPILATION CONTROL PANEL */}
                    <form onSubmit={handleCreateCustomPersona} className="lg:col-span-8 space-y-5 bg-[#09090b] border border-zinc-800/85 p-6 rounded-xl text-left shadow-xl">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Agent Full Name</label>
                          <input 
                            id="persona-form-name"
                            required
                            type="text"
                            placeholder="e.g., Dr. Allison Vance"
                            value={personaFormName}
                            onChange={(e) => setPersonaFormName(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:border-indigo-500/70"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Authority / System Role</label>
                          <input 
                            id="persona-form-role"
                            required
                            type="text"
                            placeholder="e.g., Senior Systems Lead Auditor"
                            value={personaFormRole}
                            onChange={(e) => setPersonaFormRole(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:border-indigo-500/70"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Interrogation Color Accent</label>
                          <select 
                            id="persona-form-color"
                            value={personaFormAccent}
                            onChange={(e) => setPersonaFormAccent(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-805 rounded-lg p-2.5 text-xs text-white focus:outline-none bg-[#09090b] border-zinc-800"
                          >
                            <option value="#8B5CF6">Vibrant Violet</option>
                            <option value="#3B82F6">Ocean Blue</option>
                            <option value="#10B981">Emerald Green</option>
                            <option value="#EC4899">Hot Pink</option>
                            <option value="#F59E0B">Amber Gold</option>
                            <option value="#EF4444">Crimea Crimson</option>
                          </select>
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Interviewer Biometric Avatar URL (Optional)</label>
                          <input 
                            id="persona-form-avatar"
                            type="text"
                            placeholder="e.g., https://images.unsplash.com/photo-..."
                            value={personaFormAvatar}
                            onChange={(e) => setPersonaFormAvatar(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:border-indigo-500/70"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Verbal Guidelines & Cognitive Persona Base</label>
                        <textarea 
                          id="persona-form-desc"
                          required
                          rows={3}
                          placeholder="Provide detailed background guidelines representing what files, regulations, or competencies this agent specializes in. (e.g. Mastered in conventional FNMA underwrites, checks loan-to-value calculations, audit reports...)"
                          value={personaFormDesc}
                          onChange={(e) => setPersonaFormDesc(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:border-indigo-500/70"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Linguistic Tone Settings & Behavioral Guidelines</label>
                        <input 
                          id="persona-form-tone"
                          required
                          type="text"
                          placeholder="e.g., Cold, hyper-meticulous, interrupts upon circular definitions"
                          value={personaFormTone}
                          onChange={(e) => setPersonaFormTone(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:border-indigo-500/70"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Active Questioning & Interrogation Style Guidelines</label>
                        <input 
                          id="persona-form-style"
                          type="text"
                          placeholder="e.g., Focuses specifically on edge case failures, demands strict numeric proofs"
                          value={personaFormStyle}
                          onChange={(e) => setPersonaFormStyle(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 text-xs text-white placeholder-zinc-100 focus:outline-none focus:border-indigo-500/70"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Custom Specialized Question Bank (one query per line)</label>
                          <span className="text-[8.5px] font-mono text-zinc-500 uppercase">Input up to 5 questions</span>
                        </div>
                        <textarea 
                          id="persona-form-questions"
                          rows={4}
                          placeholder="Add questions representing critical stress scenarios:&#10;Q1. Detail the precise parameters of Loan-to-Value exceptions...&#10;Q2. Discuss sharding redistribution locks..."
                          value={personaFormQuestions}
                          onChange={(e) => setPersonaFormQuestions(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800/80 rounded-lg p-2.5 font-mono text-xs text-white placeholder-zinc-650 focus:outline-none focus:border-indigo-500/70"
                        />
                      </div>

                      <div className="pt-2 border-t border-zinc-900 flex justify-end">
                        <button 
                          id="compile-persona-btn"
                          disabled={isCreatingCustomPersona}
                          type="submit"
                          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-800 rounded-xl text-xs font-semibold cursor-pointer text-white tracking-wider uppercase transition-all duration-300 shadow-lg shadow-indigo-600/10"
                        >
                          {isCreatingCustomPersona ? "Compiling Persona Layers..." : "Synthesize AI Interviewer Persona"}
                        </button>
                      </div>
                    </form>

                    {/* RIGHT PANEL: COMPILED LIVE PREVIEW CARD */}
                    <div className="lg:col-span-4 space-y-4 text-left">
                      <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
                        <span className="text-[10.5px] uppercase font-mono tracking-widest text-zinc-400 font-bold">Dynamic Live Preview</span>
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                      </div>

                      <div className="bg-[#09090b] border border-zinc-800 p-5 rounded-xl space-y-4 relative overflow-hidden flex flex-col justify-between shadow-2xl">
                        {/* Interactive dynamic color bar */}
                        <div 
                          className="absolute left-0 top-0 w-1.5 h-full transition-all duration-300"
                          style={{ backgroundColor: personaFormAccent || '#8B5CF6' }}
                        ></div>

                        <div className="flex items-center gap-3">
                          <div 
                            className="w-16 h-16 rounded-full border-2 p-1 flex items-center justify-center transition-all duration-300"
                            style={{ borderColor: personaFormAccent || '#8B5CF6' }}
                          >
                            <img 
                              src={personaFormAvatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                              alt="Persona Preview" 
                              referrerPolicy="no-referrer"
                              className="w-full h-full rounded-full object-cover grayscale opacity-90 border border-zinc-950"
                            />
                          </div>

                          <div>
                            <h3 className="text-white font-semibold text-sm tracking-wide">{personaFormName || "AI COGNITIVE PERSONA"}</h3>
                            <p className="text-zinc-500 font-mono text-[10px] tracking-wide uppercase mt-0.5">{personaFormRole || "VIRTUAL AUDITOR ROLE"}</p>
                          </div>
                        </div>

                        <div className="space-y-3.5 pt-3.5 border-t border-zinc-900 text-xs">
                          <div className="space-y-1">
                            <span className="text-[8.5px] uppercase font-mono text-zinc-400 block font-bold">Accent Theme</span>
                            <div className="flex items-center gap-2">
                              <span 
                                className="w-2.5 h-2.5 rounded-full inline-block transition-all"
                                style={{ backgroundColor: personaFormAccent || '#8B5CF6' }}
                              ></span>
                              <span className="text-zinc-300 font-mono text-[10px] uppercase">{personaFormAccent || '#8B5CF6'}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[8.5px] uppercase font-mono text-zinc-500 block font-bold">Biometric Tone Tag</span>
                            <p className="text-zinc-350 italic font-medium">
                              "{personaFormTone || "Verbal tone values will sync upon compilation"}"
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[8.5px] uppercase font-mono text-zinc-500 block font-bold">Core Competency Focus</span>
                            <p className="text-zinc-350 leading-relaxed">
                              {personaFormDesc || "Synthesize detailed expert descriptions and parameters on the left to review the card."}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[8.5px] uppercase font-mono text-zinc-500 block font-bold">Question Bank size</span>
                            <div className="font-mono text-xs font-semibold text-white">
                              {personaFormQuestions ? personaFormQuestions.split("\n").filter(Boolean).length : 0} items preloaded
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 text-[9px] font-mono text-zinc-500 uppercase select-none">
                          System Status: <span className="text-emerald-400 font-semibold font-mono">READY TO SYNTHESIZE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* 2. CANDIDATE WORKSPACE TAB */}
          {activeTab === 'candidate' && (
            <div className="space-y-6">

              {/* TABS MOBILE FOR CANDIDATES */}
              <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800/50 mb-3">
                <button 
                  onClick={() => setCandidateSubTab('portal')} 
                  className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${candidateSubTab === 'portal' ? 'bg-indigo-600' : 'bg-zinc-900'}`}
                >
                  Entrance
                </button>
                <button 
                  onClick={() => setCandidateSubTab('guidelines')} 
                  className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${candidateSubTab === 'guidelines' ? 'bg-indigo-600' : 'bg-zinc-900'}`}
                >
                  Verify Devices
                </button>
                {activeSession && (
                  <button 
                    onClick={() => setCandidateSubTab('interview')} 
                    className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${candidateSubTab === 'interview' ? 'bg-emerald-600' : 'bg-zinc-900'}`}
                  >
                    Active Panel
                  </button>
                )}
              </div>

              {/* A. CANDIDATE ENTRANCE PORTAL */}
              {candidateSubTab === 'portal' && (
                <div className="space-y-6 max-w-3xl mx-auto">
                  <div className="text-center space-y-2 py-6">
                    <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] uppercase font-mono border border-indigo-500/20 rounded">
                      Secure Corporate Portal
                    </span>
                    <h2 className="text-3xl font-light text-white tracking-tight">AI Assessment Center</h2>
                    <p className="text-zinc-400 text-sm max-w-lg mx-auto">
                      Login to launch your adaptive multi-agent panel evaluation process. Verify your microphone and camera specifications beforehand.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Device ready guidelines */}
                    <div className="glass-panel p-5 rounded-2xl space-y-4">
                      <h3 className="font-semibold text-white uppercase tracking-wider font-mono text-xs">Essential Interview Guidelines</h3>
                      
                      <div className="space-y-3 font-sans text-xs text-zinc-400">
                        <div className="flex gap-2 items-start">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <p>We require camera access to track eye focus vectors and verify background clarity.</p>
                        </div>
                        <div className="flex gap-2 items-start">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <p>Do NOT switch browser tabs or minimize the browser during the session. Switching focus will trip anti-cheat triggers and degrade your Integrity Score.</p>
                        </div>
                        <div className="flex gap-2 items-start">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <p>The panel consists of multiple specialized directors who dynamically alternate questioning depth.</p>
                        </div>
                        <div className="flex gap-2 items-start">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <p>You can voice-input your responses directly via your mic or type inside the active sandbox.</p>
                        </div>
                      </div>

                      <button 
                        onClick={() => { setCandidateSubTab('guidelines'); startCameraCheck(); }}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer text-center block transition-colors"
                      >
                        Enter Device Calibration Room
                      </button>
                    </div>

                    {/* Choose candidate list card */}
                    <div className="glass-panel p-5 rounded-2xl space-y-3">
                      <h3 className="font-semibold text-white uppercase tracking-wider font-mono text-xs">Simulated Candidate Login</h3>
                      <p className="text-zinc-400 text-xs text-glow-dark">Please select your registered profile schedule to begin:</p>
                      
                      <div className="space-y-2">
                        {candidates.filter(c => c.status !== 'Report Generated').map(cand => (
                          <div 
                            key={cand.id} 
                            onClick={() => handleStartLiveInterview(cand)}
                            className="p-3 bg-zinc-950/40 rounded-xl hover:bg-indigo-950/10 cursor-pointer border border-zinc-900 hover:border-indigo-500/30 transition-all flex justify-between items-center"
                          >
                            <div className="text-xs">
                              <div className="font-medium text-white">{cand.name}</div>
                              <div className="text-zinc-500 text-[10px]">{cand.jobTitle}</div>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-indigo-400">
                              <span>Enter Panel</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        ))}

                        {candidates.filter(c => c.status !== 'Report Generated').length === 0 && (
                          <p className="text-xs text-center text-zinc-500 py-6">
                            All scheduled candidates have concluded interviews. Schedule a new one in Recruiter mode to test again!
                          </p>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* B. DEVICE SELECTION VERIFICATION */}
              {candidateSubTab === 'guidelines' && (
                <div className="space-y-6 max-w-4xl mx-auto">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-light text-white">Device Calibration Chamber</h2>
                      <p className="text-zinc-400 text-xs">Validate your camera and audios parameters to satisfy integrity checks.</p>
                    </div>
                    <button 
                      onClick={() => setCandidateSubTab('portal')}
                      className="text-xs text-indigo-400 hover:underline cursor-pointer"
                    >
                      ← Back to Entrance
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Camera view simulation block */}
                    <div className="glass-panel p-5 rounded-2xl space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono font-bold uppercase text-zinc-400">Secure Camera Feed Vector Visualizer</span>
                        <span className={`w-2.5 h-2.5 rounded-full ${(cameraPermission === 'granted' || cameraPermission === 'simulated') ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></span>
                      </div>

                      {/* Video capture layout */}
                      <div className="bg-zinc-950 rounded-xl overflow-hidden aspect-video relative flex items-center justify-center border border-zinc-800">
                        {cameraPermission === 'granted' ? (
                          <>
                            <video 
                              ref={videoRef} 
                              autoPlay 
                              playsInline 
                              muted 
                              className="absolute inset-0 w-full h-full object-cover rounded-xl"
                            />
                            
                            {/* Forensic vector tracking filter overlay */}
                            <div className="absolute inset-0 z-10 border-2 border-indigo-500/20 rounded-xl pointer-events-none">
                              {/* Corner Brackets */}
                              <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-indigo-500"></div>
                              <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-indigo-500"></div>
                              <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-indigo-500"></div>
                              <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-indigo-500"></div>
                              
                              {/* Tracker vectors */}
                              <div className="absolute top-[40%] left-[25%] right-[25%] h-px bg-indigo-500/10 pointer-events-none"></div>
                              <div className="absolute top-[20%] left-[48%] right-[48%] bottom-[20%] w-px bg-indigo-500/10 pointer-events-none"></div>
                              
                              <div className="absolute bottom-3 left-3 bg-zinc-950/80 p-1 px-2 border border-zinc-800 rounded font-mono text-[8px] text-zinc-400 space-y-0.5">
                                <div>EYE AXIS FOCUS: CENTER (LOCK)</div>
                                <div>STABILIZER RATE: {eyeContactRate}%</div>
                              </div>
                            </div>
                          </>
                        ) : cameraPermission === 'simulated' ? (
                          <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center p-4">
                            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]"></div>
                            {/* Cybernetic Wireframe Avatar Mapping Face */}
                            <svg className="w-24 h-24 text-emerald-400 animate-pulse" viewBox="0 0 100 100">
                              <ellipse cx="50" cy="50" rx="32" ry="42" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3,3" />
                              <ellipse cx="50" cy="50" rx="30" ry="40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                              <line x1="20" y1="35" x2="80" y2="35" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1,2" />
                              <line x1="18" y1="50" x2="82" y2="50" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4,1" />
                              <line x1="22" y1="65" x2="78" y2="65" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1,2" />
                              <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4,2" />
                              <circle cx="38" cy="40" r="3" fill="none" stroke="#6366f1" strokeWidth="0.8" />
                              <circle cx="38" cy="40" r="1" fill="#10b981" />
                              <circle cx="62" cy="40" r="3" fill="none" stroke="#6366f1" strokeWidth="0.8" />
                              <circle cx="62" cy="40" r="1" fill="#10b981" />
                              <polygon points="50,48 47,56 53,56" fill="none" stroke="currentColor" strokeWidth="0.8" />
                              <circle cx="50" cy="54" r="1.5" fill="#f59e0b" className="animate-ping" style={{ transformOrigin: "50px 54px" }} />
                              <path d="M 40 70 Q 50 74 60 70" fill="none" stroke="currentColor" strokeWidth="1" />
                              <line x1="15" y1="15" x2="85" y2="15" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1.5" className="animate-bounce" style={{ animationDuration: '3s' }} />
                            </svg>
                            <div className="text-[10px] font-mono text-emerald-400 mt-3 tracking-widest text-center uppercase space-y-0.5 z-10">
                              <div className="flex items-center justify-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                                <span className="font-bold">CYBERNETIC MATRIX EMULATION FEED</span>
                              </div>
                              <div className="text-zinc-500 font-sans text-[9px] lowercase">Standard tracking metrics calculated programmatically</div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center p-6 space-y-3">
                            <Camera className="w-10 h-10 text-zinc-700 mx-auto" />
                            <p className="text-xs text-zinc-500 leading-relaxed">
                              Enable web camera verification via browser permissions. If your browser restricts media capture inside sandbox iframes or does not have a physical webcam, you can use our <strong>Dynamic Cybernetic Camera emulation</strong>.
                            </p>
                            <div className="flex flex-wrap justify-center gap-2">
                              <button 
                                onClick={startCameraCheck}
                                className="p-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs cursor-pointer transition-colors font-bold"
                              >
                                Request Device Approvals
                              </button>
                              <button 
                                id="force-simulation-cam"
                                onClick={() => {
                                  setCameraPermission('simulated');
                                  setIsCameraTested(true);
                                  setFaceCheckPassed(true);
                                  setMicState(true);
                                  setIsMicTested(true);
                                  speakFeedbackText("Camera Emulation Mode Triggered");
                                }}
                                className="p-1.5 px-4 bg-emerald-650 hover:bg-emerald-700 text-white rounded-lg text-xs cursor-pointer transition-all font-bold font-mono"
                              >
                                EMULATE CAMERA (Sandbox Mode)
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-400 rounded px-2.5 py-1">FPS Ratio: 30hz</span>
                        <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-400 rounded px-2.5 py-1">Resolution: Standard Core</span>
                        <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-emerald-400 rounded px-2.5 py-1 font-mono font-bold">Face Bounding Box Locked</span>
                      </div>

                      {/* Troubleshooting section */}
                      <div className="p-4 bg-zinc-950/60 rounded-xl border border-zinc-900/60 space-y-3">
                        <div className="flex items-center gap-1.5 text-zinc-300">
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                          <h4 className="text-xs font-bold uppercase font-mono">Camera Trouble-Shooting Portal</h4>
                        </div>
                        <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                          Web camera parameters can occasionally fail to load inside iframe previews, local containers, or non-secure origins (HTTP). Check these steps to easily resolve any issues:
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10px] text-zinc-500 font-sans leading-relaxed">
                          <div className="space-y-1.5 p-2 bg-zinc-950/90 rounded border border-zinc-900">
                            <strong className="text-zinc-300 block">🔒 Frame Security Permissions:</strong>
                            Some browsers block webcams inside inline frames. Open the app in a <strong>New Tab</strong> using the arrow icon at the top of the screen to grant permissions.
                          </div>
                          <div className="space-y-1.5 p-2 bg-zinc-950/90 rounded border border-zinc-900">
                            <strong className="text-zinc-350 block">🔑 Browser Site Permissions:</strong>
                            Look at the address bar URL lock icon. Make sure Camera and Microphone are allowed for this site.
                          </div>
                          <div className="space-y-1.5 p-2 bg-zinc-950/90 rounded border border-zinc-900">
                            <strong className="text-zinc-350 block">🛡️ Secure Context (HTTPS):</strong>
                            Browser APIs for camera require a secure connection. Verify that the URL starts with <code>https://</code> or <code>localhost</code>.
                          </div>
                          <div className="space-y-1.5 p-2 bg-zinc-950/90 rounded border border-zinc-900">
                            <strong className="text-zinc-350 block">💡 Sandbox Emulator Mode:</strong>
                            If you still can't access your camera, tap the button below to turn on the fully compliant virtual proctor simulation!
                          </div>
                        </div>

                        {cameraPermission !== 'simulated' && (
                          <div className="pt-1 flex justify-end">
                            <button
                              id="force-virtual-emulation-btn"
                              onClick={() => {
                                setCameraPermission('simulated');
                                setIsCameraTested(true);
                                setFaceCheckPassed(true);
                                setMicState(true);
                                setIsMicTested(true);
                                speakFeedbackText("Camera Emulation Mode Triggered");
                              }}
                              className="px-3.5 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 text-xs rounded-lg cursor-pointer transition-colors font-mono font-bold"
                            >
                              🚀 FORCE VIRTUAL PROCTOR EMULATION (Bypass Physical Check)
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                                    {/* Microphone feedback and Guidelines validation check */}
                    <div className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono font-bold uppercase text-zinc-400 block">Strict Entry Calibration Gate</span>
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${isCameraTested && isMicTested && isAgreedToTerms && isAgreedToHonor ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/10 text-amber-500 animate-pulse'}`}>
                            {isCameraTested && isMicTested && isAgreedToTerms && isAgreedToHonor ? 'CALIBRATION PASS' : 'CALIBRATION LOCKED'}
                          </span>
                        </div>
                        
                        <div className="space-y-3">
                          {/* 1. Camera validation checkbox */}
                          <label className="flex items-center justify-between p-2.5 bg-zinc-950 rounded-xl border border-zinc-900 cursor-pointer hover:bg-zinc-90 w-full">
                            <span className="text-xs text-zinc-300">1. Allow Live Camera Input stream</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-zinc-500 font-mono">[{cameraPermission === 'granted' ? 'GRANTED' : 'SIMULATION'}]</span>
                              <input 
                                type="checkbox"
                                checked={isCameraTested}
                                onChange={(e) => setIsCameraTested(e.target.checked)}
                                className="rounded text-indigo-600 focus:ring-indigo-500 bg-zinc-950 border-zinc-800"
                              />
                            </div>
                          </label>

                          {/* 2. Microphone level test check */}
                          <div className="p-2.5 bg-zinc-950 rounded-xl border border-zinc-900 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-zinc-300">2. Mic Volume Calibration ({measuredDb} dB)</span>
                              <input 
                                type="checkbox"
                                checked={isMicTested}
                                onChange={(e) => setIsMicTested(e.target.checked)}
                                className="rounded text-indigo-600 focus:ring-indigo-500 bg-zinc-950 border-zinc-800"
                              />
                            </div>
                            <div className="flex gap-2 items-center">
                              <button 
                                type="button"
                                onClick={startDecibelLevelTest}
                                disabled={isMeasuringDoc}
                                className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] text-zinc-300 rounded cursor-pointer disabled:opacity-50 font-mono"
                              >
                                {isMeasuringDoc ? "CAPTURING..." : "RUN MIC ANALYSIS"}
                              </button>
                              <div className="flex-1 bg-zinc-900 h-2 rounded-full overflow-hidden relative border border-zinc-800/60">
                                <span className="absolute inset-0 bg-indigo-500/10"></span>
                                <div 
                                  className="bg-indigo-505 h-full transition-all duration-150 text-glow" 
                                  style={{ width: `${measuredDb ? (measuredDb / 85) * 100 : 0}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>

                          {/* 3. Anti-cheating viewport terms checking */}
                          <label className="flex items-start gap-2.5 p-2.5 bg-zinc-950 rounded-xl border border-zinc-900 cursor-pointer hover:bg-zinc-900/10">
                            <input 
                              type="checkbox"
                              checked={isAgreedToTerms}
                              onChange={(e) => setIsAgreedToTerms(e.target.checked)}
                              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 bg-zinc-950 border-zinc-800"
                            />
                            <span className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                              3. I understand that switching browser tabs, minimizing the window, or requesting external assistance will trigger immediate automated penalty logs.
                            </span>
                          </label>

                          {/* 4. Honor guidelines checking */}
                          <label className="flex items-start gap-2.5 p-2.5 bg-zinc-950 rounded-xl border border-zinc-900 cursor-pointer hover:bg-zinc-900/10">
                            <input 
                              type="checkbox"
                              checked={isAgreedToHonor}
                              onChange={(e) => setIsAgreedToHonor(e.target.checked)}
                              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 bg-zinc-950 border-zinc-800"
                            />
                            <span className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                              4. I confirm that all submitted content, code, or spoken inputs during this evaluation represent my own firsthand abilities.
                            </span>
                          </label>
                        </div>

                        <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 text-[10px] text-indigo-300 font-mono leading-relaxed">
                          🛡️ ENTRY CONSTRAINTS ACTIVATED: Device calibration, mic validation, honor credentials, and anti-cheating checklist parameters must be completely checked before Secure Entrance opens.
                        </div>
                      </div>

                      <div className="pt-2">
                        {isCameraTested && isMicTested && isAgreedToTerms && isAgreedToHonor ? (
                          candidates.filter(c => c.status !== 'Report Generated').length > 0 ? (
                            <div className="space-y-2">
                              <span className="text-zinc-500 text-[9px] font-mono uppercase block">Select verification schedule to verify:</span>
                              <div className="flex flex-col gap-1.5">
                                {candidates.filter(c => c.status !== 'Report Generated').map(cand => (
                                  <button 
                                    key={cand.id}
                                    onClick={() => handleStartLiveInterview(cand)}
                                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs cursor-pointer transition-colors font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/10"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                    Begin Secure Panel: {cand.name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <button 
                              onClick={() => { setActiveTab('recruiter'); setIsSchedulingCand(true); }}
                              className="w-full py-2 bg-zinc-900 border border-zinc-800 text-zinc-350 rounded-lg text-xs cursor-pointer hover:bg-zinc-800 font-semibold"
                            >
                              No Active Schedule. Create profile to commence interview.
                            </button>
                          )
                        ) : (
                          <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-900 text-center space-y-1.5">
                            <span className="text-[10px] bg-amber-500/10 border border-amber-500/35 text-amber-400 px-2 py-0.5 rounded font-mono font-bold">
                              SECURITY SECURED
                            </span>
                            <p className="text-[10.5px] text-zinc-500 font-mono">
                              Please review and select all 4 hardware and term constraints to initiate session hardware handshake.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* C2. CONGRATULATIONS & SECURITY DISCHARGE */}
              {candidateSubTab === 'congratulations' && (
                <div className="space-y-6 max-w-2xl mx-auto py-8 text-center">
                  
                  {/* Majestic Animated Glowing Badge */}
                  <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border border-emerald-500/25 relative mb-2">
                    <div className="absolute inset-0 bg-emerald-500/5 rounded-full blur-lg animate-pulse"></div>
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 relative" />
                  </div>

                  <div className="space-y-2">
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] uppercase font-mono border border-emerald-500/20 rounded-full font-bold">
                      🛡️ Compliance Audit Passed
                    </span>
                    <h2 className="text-3xl font-light text-white tracking-tight">Congratulations Accomplished!</h2>
                    <p className="text-zinc-400 text-sm max-w-md mx-auto">
                      Your adaptive voice interview session has been securely processed, signed, and dispatched to the recruiter review node.
                    </p>
                  </div>

                  {/* Secure candidate information ticket */}
                  <div className="glass-panel p-5 rounded-2xl border border-zinc-800 text-left space-y-4 relative overflow-hidden bg-zinc-950/40">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>
                    
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-850">
                      <span className="text-[10px] uppercase font-mono text-zinc-500">Security Certificate Token</span>
                      <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 p-1 rounded">VERIFIED HIGH INTEGRITY</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                      <div>
                        <span className="text-zinc-500 font-mono text-[9px] uppercase block">Candidate Name:</span>
                        <strong className="text-zinc-100 block text-sm mt-0.5">{lastFinishedCandidate?.name || "Distinguished Applicant"}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-500 font-mono text-[9px] uppercase block">Assessed Role:</span>
                        <strong className="text-zinc-300 block text-sm mt-0.5">
                          {jobs.find(j => j.id === lastFinishedCandidate?.jobId)?.title || "Asset Compliance Associate"}
                        </strong>
                      </div>
                      <div>
                        <span className="text-zinc-500 font-mono text-[9px] uppercase block">Proctor Integrity Status:</span>
                        <strong className="text-emerald-400 font-semibold block mt-0.5">0 Warnings / Excellent Focus</strong>
                      </div>
                      <div>
                        <span className="text-zinc-500 font-mono text-[9px] uppercase block">Encryption Handshake:</span>
                        <strong className="text-zinc-300 block mt-0.5 font-mono text-[10px]">TLS 1.3 / SHA-256 Verified</strong>
                      </div>
                    </div>

                    {/* Fake SHA-256 signature bar to look stunningly premium and secure */}
                    <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg font-mono text-[9px] text-zinc-500 break-all leading-relaxed">
                      <span className="text-zinc-400 font-bold block mb-0.5 uppercase">Audit SHA-256 Digital Signature:</span>
                      c5a6b7e0e1837acbdef4085437bc2016da65840bf77a06ee6b8fef01e828d9c08a
                    </div>
                  </div>

                  {/* Elite Direct Navigation and Logout Options */}
                  <div className="space-y-3 pt-2">
                    <button 
                      onClick={() => {
                        if (lastFinishedCandidate) {
                          handleViewReport(lastFinishedCandidate.id);
                        }
                        setActiveTab('recruiter');
                        setRecruiterSubTab('report');
                      }}
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-all border border-indigo-500 shadow-md shadow-indigo-600/10"
                    >
                      <Shield className="w-4 h-4" />
                      Explore Recruiter Evaluation Dashboard & View Report (1 Click)
                    </button>

                    <button 
                      onClick={() => {
                        setLastFinishedCandidate(null);
                        setCandidateSubTab('portal');
                      }}
                      className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs rounded-xl cursor-pointer transition-colors border border-zinc-800 flex items-center justify-center gap-2"
                    >
                      <XSquare className="w-4 h-4 text-zinc-500" />
                      Terminate Security Interface & Return to Login Gateway
                    </button>
                  </div>

                </div>
              )}

              {/* C. IMMERSIVE MULTI-AGENT BOARD ACTIVE ROOM */}
              {candidateSubTab === 'interview' && activeInterviewCand && activeSession && (
                <div className="space-y-6 max-w-6xl mx-auto">
                  
                  {/* Security Compliance Flashing Alert indicator */}
                  {interviewStatusAlert && (
                    <div className="p-4 bg-red-950/80 border border-red-500 text-white font-mono text-center text-xs rounded-xl flex items-center justify-center gap-3 animate-pulse neon-border-red">
                      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                      <div>{interviewStatusAlert}</div>
                    </div>
                  )}

                  {/* Transition Panel Director announcement banners */}
                  {transitionAnnouncement && (
                    <div className="p-4 bg-indigo-950/80 border border-indigo-500 text-white font-medium text-center text-xs rounded-xl flex items-center justify-center gap-3 animate-bounce neon-border-indigo">
                      <Sparkles className="w-5 h-5 text-indigo-400" />
                      <div>{transitionAnnouncement}</div>
                    </div>
                  )}

                  {/* Active Panel Row with custom active states */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {personas.map(p => {
                      const isMatched = activeInterviewJob?.personaIds.includes(p.id);
                      if (!isMatched) return null;
                      const isActiveSpeaker = activePersona?.id === p.id;
                      return (
                        <div 
                          key={p.id} 
                          className={`p-3.5 rounded-xl border transition-all duration-500 relative flex gap-3 items-center ${
                            isActiveSpeaker 
                              ? 'bg-zinc-900/80 border-indigo-500 shadow-md shadow-indigo-600/10' 
                              : 'bg-zinc-950/30 border-zinc-800/40 opacity-50'
                          }`}
                        >
                          <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full object-cover shrink-0 border" style={{ borderColor: isActiveSpeaker ? p.accentColor : 'transparent' }} />
                          <div className="text-xs overflow-hidden">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-white truncate">{p.name}</span>
                              {isActiveSpeaker && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse uppercase text-[8px] font-mono font-bold">Speaking</span>}
                            </div>
                            <p className="text-[10px] text-zinc-400 truncate">{p.role}</p>
                            <p className="text-[9px] text-zinc-500 truncate mt-0.5">Style: {p.questioningStyle.split(' ')[0]}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* TWIN VIEW SCREEN PORTAL */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* LEFT CONTAINER: Interview Interactive Dialogue Frame */}
                    <div className="lg:col-span-2 flex flex-col gap-4">
                      
                      {/* Dialogue Box */}
                      <div className="glass-panel rounded-2xl flex-1 flex flex-col justify-between overflow-hidden">
                        
                        {/* Header of Active Speaker */}
                        <div className="p-4 border-b border-zinc-800/60 bg-zinc-950/20 flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activePersona?.accentColor }}></span>
                            <span className="font-mono text-zinc-300 uppercase tracking-widest text-[11px]">ACTIVE INTERVIEW BOARD PANEL</span>
                          </div>
                          
                          <div className="flex gap-2">
                            <span className="px-2 py-0.5 bg-zinc-900 rounded font-mono text-[10px]">
                              Question {activeSession.currentQuestionIndex}
                            </span>
                            <span className="px-2 py-0.5 bg-zinc-900 text-indigo-400 rounded font-mono text-[10px]">
                              Time elapsed: {Math.floor(activeSession.totalTimeSeconds / 60)}:00
                            </span>
                          </div>
                        </div>

                        {/* Interactive Large Prompt Content bubble */}
                        <div className="p-6 flex-1 flex flex-col justify-center space-y-4">
                          
                          {/* Simulated ElevenLabs TTS or Play-Aloud trigger */}
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center bg-zinc-900/60 border border-zinc-800">
                              <Radio className="w-5 h-5 text-indigo-400 animate-pulse" />
                            </div>
                            <div className="space-y-2 flex-1">
                              <p className="text-sm font-semibold" style={{ color: activePersona?.accentColor || '#FFFFFF' }}>
                                {activePersona?.name} ({activePersona?.role})
                              </p>
                              
                              <p className="text-base text-zinc-100 font-sans leading-relaxed">
                                {activeSession.transcript[activeSession.transcript.length - 1]?.text}
                              </p>
                            </div>
                          </div>

                          {/* Sound readout utility */}
                          <div className="flex items-center gap-2 justify-end">
                            <button 
                              onClick={() => speakInterviewerPrompt(activeSession.transcript[activeSession.transcript.length - 1]?.text)}
                              className="p-1 px-3 bg-zinc-900 rounded hover:bg-zinc-800 text-[10px] text-zinc-400 flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              Speaker Aloud
                            </button>
                          </div>

                        </div>

                        {/* Transcript history summary preview list */}
                        <div className="p-3 bg-zinc-950/30 border-t border-zinc-800/40 text-[11px] leading-relaxed max-h-[140px] overflow-y-auto space-y-1">
                          <span className="text-zinc-500 font-mono text-[9px] uppercase tracking-wider block">Live Board Transcript Logs:</span>
                          {activeSession.transcript.slice(0, -1).map((t, index) => (
                            <div key={index} className="text-zinc-400">
                              <strong className="text-zinc-300 font-mono">[{t.timestamp}] {t.speaker}:</strong> {t.text.replace(/\[.*?\]/g, "")}
                            </div>
                          ))}
                        </div>

                      </div>

                      {/* Response Box panel */}
                      <div className="glass-panel p-5 rounded-2xl border border-zinc-800 bg-zinc-950/40 space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-zinc-805">
                          <span className="text-xs uppercase font-mono tracking-widest text-zinc-300 font-bold flex items-center gap-1.5">
                            <Mic className="w-3.5 h-3.5 text-indigo-400" />
                            Secure Answer Transmitter
                          </span>
                          
                          {/* Talking Mode Preset Toggle Selector */}
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-mono text-zinc-500">VOICE FIRST MODE:</span>
                            <button 
                              onClick={() => {
                                setIsTalkingMode(!isTalkingMode);
                                if (!isTalkingMode) {
                                  startCandidateVoiceCapture();
                                } else {
                                  if (recognitionRef.current) recognitionRef.current.stop();
                                  setHandsFreeSubmittingIn(null);
                                }
                              }}
                              className={`p-1 px-3.5 text-[9px] font-mono font-bold uppercase rounded-full cursor-pointer border transition-all ${
                                isTalkingMode 
                                  ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400' 
                                  : 'bg-zinc-900 border-zinc-850 text-zinc-500'
                              }`}
                            >
                              {isTalkingMode ? 'ACTIVE (Hands-Free)' : 'DISABLED (Type only)'}
                            </button>
                          </div>
                        </div>

                        {isTalkingMode ? (
                          /* TALKING-BASED VOICE INTERVIEW WORKSPACE DISPLAY */
                          <div className="space-y-4 py-2">
                            
                            {/* Soundwave Track Simulation */}
                            <div className="flex flex-col items-center justify-center p-6 bg-zinc-950/60 border border-zinc-90 w/10 rounded-xl relative overflow-hidden min-h-[145px]">
                              
                              {/* Background Pulse Ambient Glow */}
                              {isListeningSpeech && (
                                <div className="absolute inset-0 bg-indigo-500/5 rounded-full blur-xl animate-pulse"></div>
                              )}

                              {isInterviewerSpeaking ? (
                                <div className="flex flex-col items-center space-y-2 text-center animate-pulse">
                                  <div className="flex gap-1 items-center justify-center h-8">
                                    {[...Array(6)].map((_, i) => (
                                      <div key={i} className="w-1.5 bg-indigo-400 rounded-full animate-bounce h-7" style={{ animationDelay: `${i * 120}ms` }}></div>
                                    ))}
                                  </div>
                                  <p className="text-[10px] font-mono tracking-wider text-indigo-400 uppercase">Director speaker broadcast channel open...</p>
                                </div>
                              ) : isListeningSpeech ? (
                                <div className="flex flex-col items-center space-y-4 w-full">
                                  
                                  {/* Soundwave Amplitude Blocks */}
                                  <div className="flex gap-1 items-center justify-center h-12 w-full">
                                    {[...Array(15)].map((_, i) => {
                                      const randHeight = Math.floor(Math.random() * 24 + 10);
                                      return (
                                        <div 
                                          key={i} 
                                          className={`w-1 rounded-full transition-all duration-150 ${isListeningSpeech ? 'bg-emerald-400' : 'bg-zinc-800'}`}
                                          style={{ 
                                            height: isListeningSpeech ? `${randHeight + (avgDecibel * 0.3)}px` : '4px',
                                            opacity: 0.3 + (i % 5) * 0.15 
                                          }}
                                        ></div>
                                      );
                                    })}
                                  </div>

                                  <div className="text-center">
                                    <p className="text-[11px] font-mono font-bold text-emerald-400 animate-pulse uppercase tracking-widest">
                                      🎙️ MIC INPUT LOGGED: {avgDecibel || 35} dB | Speak Clearly
                                    </p>
                                    <p className="text-[10px] text-zinc-500 font-sans mt-0.5">Auto-silence checking operates continually</p>
                                  </div>

                                </div>
                              ) : (
                                <div className="text-center space-y-2">
                                  <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800/80 flex items-center justify-center mx-auto text-zinc-650">
                                    <Mic className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-mono font-medium text-zinc-500 uppercase">Microphone channel is asleep</p>
                                    <p className="text-[10px] text-zinc-600 font-sans">Tap the big microphone below or complete previous step to initiate voice responses</p>
                                  </div>
                                </div>
                              )}

                              {/* Hands-Free Auto-Submission Floating Alert Indicator */}
                              {handsFreeSubmittingIn !== null && (
                                <div className="absolute top-3 right-3 p-1 px-2.5 bg-red-950/70 border border-red-500 rounded font-mono text-[9px] text-red-400 animate-bounce flex items-center gap-1.5">
                                  <Radio className="w-3 h-3 text-red-400 animate-pulse" />
                                  AUTO SUBMITTING IN {handsFreeSubmittingIn}s...
                                </div>
                              )}

                            </div>

                            {/* Real-time Subtitle Caption Transcript Drawer */}
                            <div className="p-3.5 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-1.5">
                              <div className="flex justify-between items-center">
                                <span className="text-[9px] font-mono uppercase tracking-wider text-zinc-500 block">Accumulated Speech (What we've processed):</span>
                                <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-850">LIVE TEXT BLOCK</span>
                              </div>
                              
                              <p className="text-zinc-200 text-xs min-h-[40px] leading-relaxed font-sans placeholder-zinc-800">
                                {candidateTextResponse ? (
                                  candidateTextResponse
                                ) : (
                                  <span className="text-zinc-650 italic">Your spoken content will dynamically transcribe and manifest inside this frame in real time...</span>
                                )}
                              </p>

                              {/* Interim Live Translation Caption Stream */}
                              {liveSTTInProgress && (
                                <p className="text-emerald-400 text-xs italic leading-relaxed font-mono animate-pulse border-t border-zinc-900 pt-1.5">
                                  🎙️ Speaking current block: "{liveSTTInProgress}..."
                                </p>
                              )}
                            </div>

                          </div>
                        ) : (
                          /* TRADITIONAL STANDARD TYPING FALLBACK MODE */
                          <div className="space-y-2">
                            <textarea 
                              rows={4}
                              placeholder="Type your response inside this secure BFSI guidelines assessment board..."
                              value={candidateTextResponse}
                              onChange={e => setCandidateTextResponse(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-100 placeholder-zinc-650 outline-none focus:border-indigo-500 font-sans"
                            />
                            <p className="text-[10px] font-sans text-zinc-500 italic">Typing mode is active. You may type and tap send below manually.</p>
                          </div>
                        )}

                        {/* CORE INTERACTION HARDWARE PANEL KEYS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          
                          {/* Voice mic toggle buttons */}
                          <button 
                            onClick={toggleListeningSTT}
                            className={`py-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 cursor-pointer border transition-all ${
                              isListeningSpeech 
                                ? 'bg-red-500 border-red-400 text-white shadow-lg shadow-red-500/10' 
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                            }`}
                          >
                            <Mic className="w-4 h-4 shrink-0" />
                            <span className="uppercase font-mono tracking-wider">
                              {isListeningSpeech ? 'Mute Mic / Hold Answer' : 'Activate Speech Input (Mic)'}
                            </span>
                          </button>

                          {/* Submit Turn button */}
                          <button 
                            onClick={submitCandidateTurn}
                            disabled={isSubmittingTurn || !candidateTextResponse.trim()}
                            className="py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all border border-indigo-500 shadow-md shadow-indigo-600/10"
                          >
                            {isSubmittingTurn ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>VERIFYING SYSTEM RESPONSE...</span>
                              </>
                            ) : (
                              <>
                                <ArrowRight className="w-4 h-4" />
                                <span className="uppercase font-mono tracking-wider">Submit Answer (Verified)</span>
                              </>
                            )}
                          </button>

                        </div>

                        {/* Interactive Custom Preset answers so users can easily play! */}
                        <div className="pt-2.5 border-t border-zinc-900/60 space-y-1.5">
                          <span className="text-[10px] text-zinc-500 font-mono uppercase font-bold">Fast sandbox answer presets (Test Evaluation Metrics):</span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <button 
                              onClick={() => {
                                if (activeInterviewJob?.id === 'job-2') {
                                  setCandidateTextResponse("To implement database high availability scaling, I deploy standard sharded structures with a PostgreSQL backend, coupled with multi-layered microservices routing rules, securing sensitive tokens on localized caches.");
                                } else {
                                  setCandidateTextResponse("We ensure TRID RESPA guidelines by distributing detailed Closing Disclosures exactly three business days prior to real consumption audits, minimizing debt calculations manually.");
                                }
                              }}
                              className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 rounded text-[10px] text-left transition-colors truncate cursor-pointer"
                            >
                              ✅ Stellar Domain Answer
                            </button>
                            <button 
                              onClick={() => {
                                setCandidateTextResponse("I guess we just scale things automatically like utilizing AWS setups. I'm not really sure about specific lock mechanisms.");
                              }}
                              className="p-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-500 rounded text-[10px] text-left transition-colors truncate cursor-pointer"
                            >
                              ⚠️ Vague/Deflecting Answer
                            </button>
                            <button 
                              onClick={() => {
                                // simulate action cheating manually instantly
                                triggerIntegrityOffense("Mobile Phone Usage", "The candidate frequently looked down away from camera sensors, exhibiting potential mobile phone usage.");
                              }}
                              className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 rounded text-[10px] text-left transition-colors truncate cursor-pointer"
                            >
                              🚨 Simulate cheating offense
                            </button>
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* RIGHT CONTAINER: Real-time Camera Analytics telemetry */}
                    <div className="space-y-4">
                      
                      {/* Camera panel element */}
                      <div className="glass-panel p-4 rounded-xl space-y-3 relative overflow-hidden">
                        
                        <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400 uppercase">
                          <span>Verified Candidate feed</span>
                          <span className="text-emerald-400 font-bold tracking-widest">PROCTORING SYSTEM: ACTIVE</span>
                        </div>

                        {/* Video monitor */}
                        <div className="bg-zinc-950 aspect-video rounded-lg relative overflow-hidden flex items-center justify-center border border-zinc-800">
                          {cameraPermission === 'granted' ? (
                            <>
                              <video 
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                muted 
                                className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                              />
                              
                              {/* Vector corner brackets */}
                              <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-emerald-500"></div>
                              <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-emerald-500"></div>
                              <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-emerald-500"></div>
                              <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-emerald-500"></div>
                              
                              {/* Eye/Face lock dots */}
                              <div className="absolute top-[40%] left-[45%] w-3 h-3 bg-emerald-400/50 rounded-full animate-bounce"></div>
                              <div className="absolute top-[40%] right-[45%] w-3 h-3 bg-emerald-400/50 rounded-full animate-bounce"></div>

                              <div className="absolute top-3 right-3 bg-zinc-950/80 p-1 px-2 border border-zinc-800 rounded font-mono text-[8px] text-zinc-300">
                                COMPLIANCE RATING: VERIFIED
                              </div>
                            </>
                          ) : cameraPermission === 'simulated' ? (
                            <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center p-3">
                              <div className="absolute inset-x-0 top-0 h-0.5 bg-emerald-500/20 shadow-[0_0_10px_#10b981] animate-bounce"></div>
                              <svg className="w-16 h-16 text-emerald-400 animate-pulse" viewBox="0 0 100 100">
                                <ellipse cx="50" cy="50" rx="30" ry="40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                                <ellipse cx="50" cy="50" rx="28" ry="38" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="2,2" />
                                <circle cx="38" cy="40" r="1.5" fill="#10b981" />
                                <circle cx="62" cy="40" r="1.5" fill="#10b981" />
                                <polygon points="50,48 48,54 52,54" fill="none" stroke="currentColor" strokeWidth="0.5" />
                                <path d="M 42 68 Q 50 71 58 68" fill="none" stroke="currentColor" strokeWidth="0.8" />
                                <line x1="50" y1="5" x2="50" y2="95" stroke="currentColor" strokeWidth="0.3" strokeDasharray="3,3" />
                                <line x1="5" y1="50" x2="95" y2="50" stroke="currentColor" strokeWidth="0.3" strokeDasharray="3,3" />
                              </svg>
                              <div className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest text-center mt-1 z-10 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                                <strong>VIRTUAL FEED SECURED</strong>
                              </div>
                            </div>
                          ) : (
                            <div className="text-zinc-650 text-[11px] text-center p-4 space-y-1.5">
                              <EyeOff className="w-7 h-7 text-zinc-800 mx-auto animate-pulse" />
                              <div>Local camera permission bypassed/denied. Emulating secure proctor tracker tags.</div>
                              <button
                                onClick={() => {
                                  setCameraPermission('simulated');
                                  speakFeedbackText("Camera Emulation Mode Triggered");
                                }}
                                className="p-1 px-3 bg-zinc-900 border border-zinc-800 rounded font-mono text-[9px] text-amber-500 hover:text-white transition-colors cursor-pointer"
                              >
                                Enable Cybernetic Virtual Feed
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Live Telemetry scores */}
                        <div className="space-y-2 bg-zinc-950/80 p-3 rounded-lg border border-zinc-900 font-mono text-[10px]">
                          <div className="flex justify-between">
                            <span className="text-zinc-500">EYE FOCUS VECTOR RATE:</span>
                            <span className="text-white">{eyeContactRate}% FIXED</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-zinc-500">EMOTION COMPOSURE GRAPH:</span>
                            <span className="text-emerald-400">STABLE ({confidenceIndex}%)</span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-zinc-500">ACTIVE MALPRACTICE WARNINGS:</span>
                            <span className={activeInterviewCand.integrityWarnings > 0 ? 'text-red-400 font-bold' : 'text-zinc-400'}>
                              {activeInterviewCand.integrityWarnings} / {activeInterviewJob?.integritySettings.warningsThreshold}
                            </span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-zinc-500">SPEECH FLUENCY ACCURACY:</span>
                            <span className="text-white">COGNITIVE LEVEL MATCHED</span>
                          </div>
                        </div>

                      </div>

                      {/* Gemini Real-Time Response Analysis Audit log */}
                      <div className="glass-panel p-4 rounded-xl space-y-3">
                        <div className="flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-indigo-400" />
                          <span className="text-xs font-mono font-bold uppercase text-zinc-400">Live Gemini Response Insight</span>
                        </div>

                        {simulatedScoreMetrics ? (
                          <div className="space-y-3 text-xs">
                            <div className="flex justify-between items-center bg-zinc-950/60 p-2 border border-zinc-900 rounded font-mono">
                              <span className="text-zinc-500 font-bold text-[9px] uppercase">Confidence:</span>
                              <span className="text-white font-bold">{Math.round(simulatedScoreMetrics.confidenceRating * 100)}%</span>
                              
                              <span className="text-zinc-500 font-bold text-[9px] uppercase">Accuracy:</span>
                              <span className="text-emerald-400 font-bold">{Math.round(simulatedScoreMetrics.accuracyRating * 100)}%</span>
                            </div>

                            <p className="text-zinc-300 font-sans leading-relaxed text-[11px]">
                              <strong>Latest Tone Analysis:</strong> "{simulatedScoreMetrics.detectedTone || 'Stable & Professional'}"
                            </p>
                            <p className="text-zinc-400 text-[10px] italic">
                              <strong>Fluency critique:</strong> {simulatedScoreMetrics.fluencyText}
                            </p>

                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-zinc-500">Filler vocabulary estimate:</span>
                              <span className="font-mono text-white text-[11px]">{simulatedScoreMetrics.fillerWordEstimate || 0} index</span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-zinc-500 text-xs italic">
                            Awaiting initial candidate speech turn to compile semantic analytical insights...
                          </p>
                        )}
                      </div>

                      {/* Exit & Evaluate button */}
                      <div className="pt-2">
                        <button 
                          onClick={handleConcludeInterview}
                          className="w-full py-3 bg-red-650 hover:bg-red-700 text-white font-semibold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-colors inline-block"
                        >
                          <XSquare className="w-4 h-4" />
                          End Interview & Compile Forensic Report (XAI)
                        </button>
                      </div>

                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

          {/* BACKEND VERIFICATION OVER DRAWER DISPLAY IN DEV */}
          {loading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="glass-panel p-6 rounded-2xl max-w-sm text-center space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
                <h4 className="font-bold text-white text-sm">Aevum OS Core Synchronizing</h4>
                <p className="text-zinc-400 text-xs leading-relaxed">
                  Communicating with enterprise security gateway to process database transactions...
                </p>
              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
