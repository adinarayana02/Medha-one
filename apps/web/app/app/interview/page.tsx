"use client";

import React, { useState, useEffect, useRef } from "react";
import { aiService } from "@/services/ai.service";
import { useAuth } from "@/lib/auth-context";
import {
  Mic,
  MicOff,
  Sparkles,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Award,
  BookOpen,
  ArrowRight,
  Clock,
  Volume2
} from "lucide-react";

interface InterviewQuestion {
  id: string;
  track: string;
  difficulty: string;
  title: string;
  prompt: string;
  hints: string[];
  sampleStarContext: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
}

const mockQuestions: Record<string, InterviewQuestion[]> = {
  "Backend Engineering": [
    {
      id: "q-be-1",
      track: "Backend Engineering",
      difficulty: "Senior",
      title: "Designing Idempotent Payment APIs",
      prompt: "Explain how you would architect an idempotent payment processing endpoint in a distributed backend system to prevent duplicate customer charges during network timeouts or retry storms.",
      hints: [
        "Mention unique idempotency keys in request headers",
        "Explain atomic Redis or PostgreSQL lock acquisition",
        "Detail state machine transitions (pending -> processing -> succeeded/failed)",
      ],
      sampleStarContext: {
        situation: "During flash sales at our fintech platform, network timeouts triggered client retries causing duplicate charge race conditions.",
        task: "Architect an end-to-end idempotency mechanism across our distributed checkout cluster.",
        action: "Implemented a Redis-backed distributed lock with 120s TTL and SHA-256 idempotency key hashing, persisting finalized responses in PostgreSQL.",
        result: "Reduced duplicate charge incidents to zero across 4.2M daily transactions while maintaining sub-45ms endpoint latency."
      }
    },
    {
      id: "q-be-2",
      track: "Backend Engineering",
      difficulty: "Mid",
      title: "Database Connection Pool Exhaustion",
      prompt: "Your production microservice suddenly experiences database connection timeouts under high traffic. Walk me through your diagnostic and remediation procedure.",
      hints: [
        "Check connection pool max capacity vs thread worker count",
        "Inspect slow queries and unindexed table scans",
        "Evaluate connection leaks (unclosed sessions/transactions)",
      ],
      sampleStarContext: {
        situation: "A sudden traffic spike caused p99 latency to surge from 80ms to 4500ms due to PostgreSQL pool starvation.",
        task: "Identify root cause without dropping live user traffic.",
        action: "Inspected pg_stat_activity, discovered an unindexed JOIN causing table locks, and tuned PgBouncer pool mode from session to transaction.",
        result: "Recovered database headroom within 15 minutes and lowered memory consumption by 35%."
      }
    }
  ],
  "System Design": [
    {
      id: "q-sd-1",
      track: "System Design",
      difficulty: "Senior",
      title: "Design a Global Distributed Rate Limiter",
      prompt: "Design a distributed rate limiter capable of enforcing a 1,000 requests/minute tier limit across multi-region edge gateways with sub-5ms overhead.",
      hints: [
        "Compare Token Bucket vs Sliding Window Log vs Sliding Window Counter",
        "Discuss Redis cluster with local edge memory caching",
        "Address race conditions using Lua scripts or Redis cell",
      ],
      sampleStarContext: {
        situation: "Our multi-region SaaS needed uniform API throttling without centralizing all checks in a single US data center.",
        task: "Design an edge-compatible rate limiter maintaining consistency across APAC and EU.",
        action: "Adopted a local Token Bucket with asynchronous batch synchronization to regional Redis nodes using sliding window counters.",
        result: "Enforced limits within 1.5% accuracy while cutting cross-region latency penalty from 120ms to 2.1ms."
      }
    }
  ],
  "HR & Behavioral": [
    {
      id: "q-hr-1",
      track: "HR & Behavioral",
      difficulty: "All Levels",
      title: "Handling Disagreement on Architecture Decision",
      prompt: "Tell me about a time when you strongly disagreed with a tech lead or senior stakeholder on an architectural approach. How did you handle the situation and what was the outcome?",
      hints: [
        "Focus on technical facts and data, not emotion",
        "Show willingness to align with company goals",
        "Demonstrate the 'Disagree and Commit' philosophy if applicable",
      ],
      sampleStarContext: {
        situation: "Our lead proposed rewriting our monolith into 18 microservices immediately before our product launch quarter.",
        task: "Present the business risk and propose a phased modular monolith transition.",
        action: "Prepared an impact analysis showing deployment overhead, held a constructive whiteboarding session, and demonstrated modular boundaries within the existing codebase.",
        result: "Adopted the modular approach, hitting our quarterly launch date on time and deferring service extraction until traffic justified it."
      }
    }
  ]
};

export default function MockInterviewPage() {
  const tracks = [
    "Backend Engineering",
    "System Design",
    "DSA & Algorithms",
    "HR & Behavioral",
    "Python Engineering",
    "Java Enterprise",
    "SQL & Data Architecture",
    "AI/ML Systems",
    "General Technical"
  ];

  const { refreshUser } = useAuth();
  const [selectedTrack, setSelectedTrack] = useState("Backend Engineering");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Senior");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [apiQuestions, setApiQuestions] = useState<InterviewQuestion[]>([]);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [followUpPrompt, setFollowUpPrompt] = useState("");
  const [streamingReply, setStreamingReply] = useState("");
  const [isStreamingChat, setIsStreamingChat] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    let active = true;
    aiService
      .generateQuestions({
        category: selectedTrack,
        difficulty: selectedDifficulty,
        language: "Python",
        num_questions: 3,
      })
      .then((res) => {
        if (active && res.questions?.length) {
          setApiQuestions(
            res.questions.map((q) => ({
              id: q.id,
              track: q.track || selectedTrack,
              difficulty: q.difficulty || selectedDifficulty,
              title: q.title,
              prompt: q.prompt,
              hints: q.hints || [],
              sampleStarContext: {
                situation: "In our production environment handling high concurrency traffic,",
                task: `we needed to solve: ${q.title}.`,
                action: "We designed an atomic, fault-tolerant workflow with clear observability.",
                result: "Achieved 99.99% reliability and reduced p99 latency by 40%.",
              },
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedTrack, selectedDifficulty]);

  const fallbackQuestions = mockQuestions[selectedTrack] || mockQuestions["Backend Engineering"];
  const currentQuestions = apiQuestions.length > 0 ? apiQuestions : fallbackQuestions;
  const question = currentQuestions[currentQuestionIndex % currentQuestions.length];

  const [answerMode, setAnswerMode] = useState<"text" | "star">("text");
  const [textAnswer, setTextAnswer] = useState("");
  const [starAnswer, setStarAnswer] = useState({
    situation: "",
    task: "",
    action: "",
    result: ""
  });

  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<any | null>(null);

  const handleToggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRec =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;

    if (!SpeechRec) {
      setSpeechNotice("Live browser speech recognition is unavailable in this browser; please type your response below.");
      return;
    }

    setSpeechNotice(null);
    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => {
      const last = event.results[event.results.length - 1];
      if (last && last[0]?.transcript) {
        const transcript = last[0].transcript.trim();
        setTextAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setIsRecording(false);
    };
    recognition.onend = () => {
      setIsRecording(false);
    };
    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const handleEvaluate = async () => {
    const fullContent = answerMode === "text"
      ? textAnswer
      : `[Situation]: ${starAnswer.situation}\n[Task]: ${starAnswer.task}\n[Action]: ${starAnswer.action}\n[Result]: ${starAnswer.result}`;

    if (!fullContent.trim()) {
      alert("Please provide or speak your answer before requesting evaluation.");
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await aiService.evaluateInterview({
        question: question.prompt,
        candidate_answer: fullContent,
        category: selectedTrack,
        company: "Practice Session",
        position: `${selectedDifficulty} ${selectedTrack}`,
        duration_minutes: 30,
      });
      setEvaluation({
        overallScore: res.accuracy_score,
        clarityScore: res.clarity_score,
        technicalDepth: res.technical_depth,
        starStructure: res.star_structure,
        strengths: res.strengths || [],
        improvements: res.missing_concepts || [],
        exemplaryAnswer: {
          situation: res.suggested_star_answer,
          task: "",
          action: "",
          result: "",
        },
      });
      await refreshUser();
    } catch (err: any) {
      alert(err?.message || "Failed to evaluate response.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleStreamFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpPrompt.trim() || isStreamingChat) return;
    setIsStreamingChat(true);
    setStreamingReply("");
    try {
      await aiService.streamChat(
        {
          message: followUpPrompt.trim(),
          context: `Question: ${question.prompt}`,
          mode: "interview",
        },
        (chunk) => setStreamingReply((prev) => prev + chunk)
      );
      setFollowUpPrompt("");
    } catch (err: any) {
      setStreamingReply(err?.message || "Failed to stream AI copilot response.");
    } finally {
      setIsStreamingChat(false);
    }
  };

  const loadSampleAnswer = () => {
    if (answerMode === "star") {
      setStarAnswer({
        situation: question.sampleStarContext.situation,
        task: question.sampleStarContext.task,
        action: question.sampleStarContext.action,
        result: question.sampleStarContext.result
      });
    } else {
      setTextAnswer(
        `${question.sampleStarContext.situation} ${question.sampleStarContext.task} ${question.sampleStarContext.action} ${question.sampleStarContext.result}`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-medha-surface p-5 md:p-6 rounded-card border border-medha-border shadow-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-orange/10 text-brand-orange border border-brand-orange/20 uppercase tracking-wider">
              AI Speech & STAR Evaluation
            </span>
            <span className="text-xs text-medha-muted">Real-time Telemetry</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-medha-text font-heading">
            AI Mock Interview Session
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedTrack}
            onChange={(e) => {
              setSelectedTrack(e.target.value);
              setCurrentQuestionIndex(0);
              setEvaluation(null);
            }}
            className="text-xs font-semibold bg-medha-surfaceSecondary border border-medha-border text-medha-text px-3 py-2 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
          >
            {tracks.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="text-xs font-semibold bg-medha-surfaceSecondary border border-medha-border text-medha-text px-3 py-2 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
          >
            <option value="Junior">Junior Level</option>
            <option value="Mid">Mid Level</option>
            <option value="Senior">Senior Level</option>
            <option value="Staff/Lead">Staff / Principal</option>
          </select>

          <button
            onClick={() => {
              setCurrentQuestionIndex((prev) => prev + 1);
              setEvaluation(null);
              setTextAnswer("");
            }}
            className="text-xs font-semibold bg-medha-surfaceSecondary hover:bg-medha-border text-medha-text px-3.5 py-2 rounded-btn transition-colors flex items-center gap-1.5 border border-medha-border"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Next Question</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Question Prompt & Context (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-medha-surface p-6 rounded-card border border-medha-border shadow-subtle space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                {question.track}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-brand-navy text-white dark:bg-white dark:text-brand-navy font-mono font-semibold">
                {question.difficulty}
              </span>
            </div>

            <h2 className="text-lg font-bold text-medha-text font-heading leading-snug">
              {question.title}
            </h2>

            <p className="text-xs sm:text-sm text-medha-secondary leading-relaxed bg-medha-surfaceSecondary p-4 rounded-card border border-medha-border">
              &ldquo;{question.prompt}&rdquo;
            </p>

            <div className="space-y-2 pt-2 border-t border-medha-border/60">
              <p className="text-xs font-semibold text-medha-text flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-brand-orange" />
                <span>Interviewer Signal Checklist</span>
              </p>
              <ul className="space-y-1.5 pl-1">
                {question.hints.map((hint, idx) => (
                  <li key={idx} className="text-xs text-medha-secondary flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-sm bg-brand-orange mt-1.5 shrink-0" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-medha-surfaceSecondary p-5 rounded-card border border-medha-border space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-medha-text flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                <span>The STAR Method Guide</span>
              </p>
              <button
                onClick={loadSampleAnswer}
                className="text-[11px] font-semibold text-brand-orange underline hover:text-brand-burnt"
              >
                Load Sample Answer
              </button>
            </div>
            <p className="text-xs text-medha-secondary leading-relaxed">
              Structure response: <strong className="text-medha-text">Situation</strong> (context), <strong className="text-medha-text">Task</strong> (ownership), <strong className="text-medha-text">Action</strong> (exact engineering choices), and <strong className="text-medha-text">Result</strong> (quantitative impact).
            </p>
          </div>
        </div>

        {/* Right Column: Studio & Evaluation (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-medha-surface p-6 rounded-card border border-medha-border shadow-subtle space-y-4">
            
            {/* Header Toolbar */}
            <div className="flex items-center justify-between pb-3 border-b border-medha-border">
              <div className="flex items-center gap-1 bg-medha-surfaceSecondary p-1 rounded-btn border border-medha-border">
                <button
                  onClick={() => setAnswerMode("text")}
                  className={`text-xs font-semibold px-3 py-1.5 rounded transition-colors ${
                    answerMode === "text"
                      ? "bg-medha-surface text-medha-text shadow-subtle font-bold"
                      : "text-medha-muted hover:text-medha-text"
                  }`}
                >
                  Freeform Response
                </button>
                <button
                  onClick={() => setAnswerMode("star")}
                  className={`text-xs font-semibold px-3 py-1.5 rounded transition-colors ${
                    answerMode === "star"
                      ? "bg-medha-surface text-medha-text shadow-subtle font-bold"
                      : "text-medha-muted hover:text-medha-text"
                  }`}
                >
                  STAR Breakdown
                </button>
              </div>

              <button
                onClick={handleToggleRecording}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-btn text-xs font-semibold transition-all ${
                  isRecording
                    ? "bg-red-600 text-white animate-pulse"
                    : "bg-medha-surfaceSecondary text-medha-text hover:bg-medha-border border border-medha-border"
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>Listening... (Speak)</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Record Audio</span>
                  </>
                )}
              </button>
            </div>

            {/* Answer Input */}
            {answerMode === "text" ? (
              <div>
                <textarea
                  rows={8}
                  value={textAnswer}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  placeholder="Articulate your thought process here. Detail the system constraints, trade-offs, architecture choices, and validation metrics..."
                  className="w-full p-4 rounded-card bg-medha-bg border border-medha-border text-sm text-medha-text focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange resize-none"
                />
                <div className="flex justify-between items-center text-[11px] text-medha-muted mt-2">
                  <span>{textAnswer.trim().split(/\s+/).filter(Boolean).length} words</span>
                  <span>Minimum recommended: 80 words</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {["situation", "task", "action", "result"].map((field) => (
                  <div key={field}>
                    <label className="text-xs font-bold text-medha-text mb-1 block uppercase tracking-wider text-[11px]">
                      {field.charAt(0).toUpperCase() + field.slice(1)}:
                    </label>
                    <textarea
                      rows={2}
                      value={(starAnswer as any)[field]}
                      onChange={(e) => setStarAnswer({ ...starAnswer, [field]: e.target.value })}
                      className="w-full p-3 rounded-btn bg-medha-bg border border-medha-border text-xs text-medha-text focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-medha-muted flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                <span>Deterministic AI Evaluator</span>
              </span>

              <button
                onClick={handleEvaluate}
                disabled={isEvaluating}
                className="h-10 px-5 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-xs font-semibold inline-flex items-center gap-2 shadow-subtle disabled:opacity-50 transition-colors"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing Response...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Evaluate with AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Evaluation Result */}
          {evaluation && (
            <div className="bg-medha-surface p-6 rounded-card border border-brand-orange/40 shadow-card space-y-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-4 border-b border-medha-border">
                <div>
                  <span className="text-xs font-semibold text-brand-orange uppercase tracking-wider">
                    Feedback Telemetry Report
                  </span>
                  <h3 className="text-base font-bold text-medha-text font-heading">
                    AI Evaluation & Performance Breakdown
                  </h3>
                </div>
                <div className="flex items-center gap-2 bg-medha-surfaceSecondary px-3.5 py-1.5 rounded-btn border border-medha-border">
                  <Award className="w-4 h-4 text-brand-orange" />
                  <span className="text-base font-extrabold text-medha-text font-heading">
                    {evaluation.overallScore}/100
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-medha-surfaceSecondary rounded-btn border border-medha-border text-center">
                  <p className="text-[11px] text-medha-muted">Clarity</p>
                  <p className="text-base font-extrabold text-medha-text mt-0.5">{evaluation.clarityScore}%</p>
                </div>
                <div className="p-3 bg-medha-surfaceSecondary rounded-btn border border-medha-border text-center">
                  <p className="text-[11px] text-medha-muted">Tech Depth</p>
                  <p className="text-base font-extrabold text-medha-text mt-0.5">{evaluation.technicalDepth}%</p>
                </div>
                <div className="p-3 bg-medha-surfaceSecondary rounded-btn border border-medha-border text-center">
                  <p className="text-[11px] text-medha-muted">STAR Score</p>
                  <p className="text-base font-extrabold text-medha-text mt-0.5">{evaluation.starStructure}%</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Key Observed Strengths</span>
                </p>
                <ul className="space-y-1.5 pl-4 list-disc text-xs text-medha-text">
                  {evaluation.strengths.map((s: string, i: number) => (
                    <li key={i} className="leading-relaxed">{s}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>Improvement Recommendations</span>
                </p>
                <ul className="space-y-1.5 pl-4 list-disc text-xs text-medha-text">
                  {evaluation.improvements.map((imp: string, i: number) => (
                    <li key={i} className="leading-relaxed">{imp}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-medha-surfaceSecondary rounded-btn border border-medha-border space-y-2">
                <p className="text-xs font-bold text-medha-text flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Senior Benchmark Comparison</span>
                </p>
                <p className="text-xs text-medha-secondary leading-relaxed italic">
                  &ldquo;{evaluation.exemplaryAnswer.situation} {evaluation.exemplaryAnswer.action} {evaluation.exemplaryAnswer.result}&rdquo;
                </p>
              </div>

              <form onSubmit={handleStreamFollowUp} className="pt-4 border-t border-medha-border space-y-2">
                <p className="text-xs font-bold text-medha-text">Live AI Follow-Up Copilot</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={followUpPrompt}
                    onChange={(e) => setFollowUpPrompt(e.target.value)}
                    placeholder="Ask a follow-up (e.g. How would Redis cluster failover behave?)"
                    className="flex-1 h-9 px-3 rounded-btn bg-medha-surfaceSecondary border border-medha-border text-xs text-medha-text"
                  />
                  <button
                    type="submit"
                    disabled={isStreamingChat || !followUpPrompt.trim()}
                    className="h-9 px-4 rounded-btn bg-brand-navy dark:bg-brand-orange text-white dark:text-brand-navy text-xs font-semibold disabled:opacity-50"
                  >
                    {isStreamingChat ? "Streaming..." : "Ask Copilot"}
                  </button>
                </div>
                {streamingReply && (
                  <p className="text-xs text-medha-secondary bg-medha-surfaceSecondary p-3 rounded-btn border border-medha-border leading-relaxed">
                    {streamingReply}
                  </p>
                )}
              </form>
            </div>
          )}
          {speechNotice && (
            <p className="text-xs text-amber-600 dark:text-amber-400">{speechNotice}</p>
          )}
        </div>

      </div>
    </div>
  );
}
