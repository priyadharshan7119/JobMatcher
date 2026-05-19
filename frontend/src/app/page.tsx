"use client";

import React, { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import {
  ArrowRight,
  Sparkles,
  FileText,
  TrendingUp,
  CheckCircle,
  BriefcaseIcon,
  Upload,
  X,
  Loader2,
  AlertCircle,
  ChevronRight,
  Zap,
  Target,
  ShieldCheck,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface AnalysisResult {
  overallScore: number;
  atsScore: number;
  cultureFitScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
  keywordDensity: Record<string, string>;
  experienceMatch: string;
  recruiterInsights: string;
  debug?: {
    model: string;
    responseTime: number;
  };
}

// ─── File Drop Zone Component ─────────────────────────────────────────────────
function FileDropZone({
  label,
  icon,
  file,
  onFile,
  onClear,
  accentColor,
  id,
}: {
  label: string;
  icon: React.ReactNode;
  file: File | null;
  onFile: (f: File) => void;
  onClear: () => void;
  accentColor: string;
  id: string;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFile(dropped);
    },
    [onFile]
  );

  const accept = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  return (
    <div
      id={id}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => !file && inputRef.current?.click()}
      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 transition-all duration-300 cursor-pointer min-h-[200px]
        ${dragging
          ? `border-${accentColor}-500 bg-${accentColor}-500/10 scale-[1.02]`
          : file
          ? "border-emerald-500/50 bg-emerald-500/5 cursor-default"
          : "border-white/10 bg-white/3 hover:border-white/25 hover:bg-white/5"
        }`}
      style={{
        borderColor: dragging ? undefined : file ? "rgba(52,211,153,0.4)" : undefined,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />

      <AnimatePresence mode="wait">
        {file ? (
          <motion.div
            key="file"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center gap-3 w-full"
          >
            <div className="w-14 h-14 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle className="w-7 h-7 text-emerald-400" />
            </div>
            <div className="text-center">
              <p className="text-white font-semibold text-sm truncate max-w-[200px]">{file.name}</p>
              <p className="text-zinc-500 text-xs mt-1">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onClear(); }}
              className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 hover:text-rose-400 transition-colors"
            >
              <X className="w-3 h-3" /> Remove
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center">
              {icon}
            </div>
            <div className="text-center">
              <p className="text-white font-semibold text-sm">{label}</p>
              <p className="text-zinc-500 text-xs mt-1">PDF or Word document</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-blue-400 font-medium">
              <Upload className="w-3 h-3" /> Click or drag & drop
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Score Ring ───────────────────────────────────────────────────────────────
function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const fill = circ - (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <motion.circle
            cx="48" cy="48" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: fill }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-xl font-bold text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {score}
          </motion.span>
        </div>
      </div>
      <span className="text-xs text-zinc-400 font-medium">{label}</span>
    </div>
  );
}

// ─── Density Badge ────────────────────────────────────────────────────────────
const densityColors: Record<string, string> = {
  High: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Medium: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Low: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Missing: "bg-rose-500/20 text-rose-400 border-rose-500/30",
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleAnalyze = async () => {
    if (!resumeFile || !jdFile) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const form = new FormData();
      form.append("resume", resumeFile);
      form.append("jd", jdFile);

      const res = await fetch("http://localhost:5000/api/analyze", {
        method: "POST",
        body: form,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Removed mounted check to avoid black screen issue
  const currentYear = new Date().getFullYear();

  return (
    <div className="relative min-h-screen bg-[#080810] overflow-hidden selection:bg-indigo-500/30 text-white">
      {/* ── Ambient background glows ── */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-indigo-700/25 blur-[160px] rounded-full" />
        <div className="absolute top-1/3 -right-1/4 w-1/2 h-1/2 bg-blue-700/20 blur-[160px] rounded-full" />
        <div className="absolute -bottom-1/4 left-1/4 w-1/2 h-2/5 bg-violet-700/20 blur-[160px] rounded-full" />
        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      {/* ── Navbar ── */}
      <nav className="relative z-50 border-b border-white/5 bg-[#080810]/60 backdrop-blur-2xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-[70px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <BriefcaseIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              MatchIQ<span className="text-blue-400">.</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#upload" className="hover:text-white transition-colors">Analyze</a>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm font-semibold text-blue-400">
                  Hi, {user.name || user.email.split("@")[0]}
                </span>
                <Button
                  onClick={logout}
                  variant="outline"
                  className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-full px-4 h-9 text-xs font-medium"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-zinc-400 hover:text-white transition-colors text-sm font-medium"
                >
                  Sign In
                </Link>
                <Link
                  id="nav-get-started"
                  href="/signup"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 h-9 rounded-full text-sm font-medium shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-1.5"
                >
                  Sign Up <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-28 pb-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Badge
            variant="secondary"
            className="mb-8 inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500/15 px-4 py-1.5 border border-blue-500/20 text-xs font-semibold tracking-wide rounded-full"
          >
            <Sparkles className="w-3.5 h-3.5" /> Powered by Gemini AI
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-7"
        >
          AI Resume & JD Matching,{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-500">
            Instantly.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed"
        >
          Upload your resume and job description — get a deep ATS compatibility score, skill gap analysis, and 
          AI-powered recommendations in seconds.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            id="hero-analyze-cta"
            size="lg"
            onClick={() => document.getElementById("upload")?.scrollIntoView({ behavior: "smooth" })}
            className="h-14 px-8 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base rounded-full shadow-[0_0_50px_-10px_rgba(37,99,235,0.6)] transition-all"
          >
            Analyze My Resume
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-14 px-8 border-white/10 bg-white/5 hover:bg-white/10 text-white font-medium text-base rounded-full backdrop-blur-sm"
          >
            See Sample Report
          </Button>
        </motion.div>

        {/* Social proof */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-500"
        >
          {["No credit card required", "Instant results", "100% private"].map((t) => (
            <div key={t} className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span>{t}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── Features strip ── */}
      <section id="features" className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: <Target className="w-6 h-6 text-blue-400" />,
              color: "blue",
              title: "ATS Score",
              desc: "Know exactly how well your resume passes automated tracking systems.",
            },
            {
              icon: <Zap className="w-6 h-6 text-violet-400" />,
              color: "violet",
              title: "Skill Gap Analysis",
              desc: "Pinpoint missing keywords and skills that cost you interview callbacks.",
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
              color: "emerald",
              title: "AI Recommendations",
              desc: "Actionable tips to tailor your resume for each specific role.",
            },
          ].map(({ icon, color, title, desc }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="p-6 rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] transition-all"
            >
              <div className={`w-12 h-12 rounded-xl bg-${color}-500/10 flex items-center justify-center mb-4`}>
                {icon}
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Upload Section ── */}
      <section id="upload" className="relative z-10 max-w-4xl mx-auto px-6 pb-28">
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-3"
          >
            Upload Your Documents
          </motion.h2>
          <p className="text-zinc-400 text-base">Support for PDF and Word documents (.pdf, .doc, .docx)</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-white/8 bg-white/[0.025] backdrop-blur-xl p-8 shadow-2xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <FileDropZone
              id="resume-drop"
              label="Upload Resume"
              icon={<FileText className="w-7 h-7 text-blue-400" />}
              file={resumeFile}
              onFile={setResumeFile}
              onClear={() => setResumeFile(null)}
              accentColor="blue"
            />
            <FileDropZone
              id="jd-drop"
              label="Upload Job Description"
              icon={<TrendingUp className="w-7 h-7 text-violet-400" />}
              file={jdFile}
              onFile={setJdFile}
              onClear={() => setJdFile(null)}
              accentColor="violet"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            id="analyze-btn"
            size="lg"
            disabled={!resumeFile || !jdFile || loading}
            onClick={handleAnalyze}
            className="w-full h-14 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold text-base rounded-xl shadow-[0_0_40px_-10px_rgba(99,102,241,0.6)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing with Gemini AI…
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Analyze Match
              </>
            )}
          </Button>
        </motion.div>
      </section>

      {/* ── Results Section ── */}
      <AnimatePresence>
        {result && (
          <motion.section
            ref={resultsRef}
            id="results"
            key="results"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 max-w-4xl mx-auto px-6 pb-32"
          >
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Analysis Complete
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold">Your Match Report</h2>
            </div>

            {/* Scores */}
            <div className="rounded-3xl border border-white/8 bg-white/[0.025] backdrop-blur-xl p-8 mb-6">
              <div className="flex flex-wrap justify-around gap-8">
                <ScoreRing score={result.overallScore} label="Overall Match" color="#6366f1" />
                <ScoreRing score={result.atsScore} label="ATS Score" color="#3b82f6" />
                <ScoreRing score={result.cultureFitScore} label="Culture Fit" color="#8b5cf6" />
              </div>
              {result.summary && (
                <p className="mt-8 text-center text-zinc-300 text-sm leading-relaxed max-w-2xl mx-auto">
                  {result.summary}
                </p>
              )}
            </div>

            {/* Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Matched */}
              <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] p-6">
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Matched Skills ({result.matchedSkills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.matchedSkills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {/* Missing */}
              <div className="rounded-2xl border border-rose-500/15 bg-rose-500/[0.04] p-6">
                <h3 className="text-sm font-bold text-rose-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <X className="w-4 h-4" /> Missing Skills ({result.missingSkills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-500/20">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendations & Experience */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" /> AI Recommendations
                </h3>
                <ul className="space-y-3">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-zinc-300">
                      <ChevronRight className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-violet-400" /> Experience Match
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {result.experienceMatch}
                </p>
              </div>
            </div>

            {/* Recruiter Insights */}
            <div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.04] p-6 mb-6">
              <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Recruiter Insights
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed italic">
                "{result.recruiterInsights}"
              </p>
            </div>

            {/* Keyword Density */}
            {Object.keys(result.keywordDensity).length > 0 && (
              <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Target className="w-4 h-4 text-violet-400" /> Keyword Density
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(result.keywordDensity).map(([kw, level]) => (
                    <span
                      key={kw}
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${densityColors[level] ?? "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"}`}
                    >
                      {kw}: {level}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* AI Debug Info */}
            {result.debug && (
              <div className="mt-4 flex items-center justify-center gap-4 text-[10px] text-zinc-600 font-mono">
                <span>Model: {result.debug.model}</span>
                <span>•</span>
                <span>Latency: {result.debug.responseTime}ms</span>
              </div>
            )}

            {/* Re-analyze */}
            <div className="text-center mt-10">
              <Button
                id="reanalyze-btn"
                variant="outline"
                onClick={() => { setResult(null); setResumeFile(null); setJdFile(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-full px-8 h-12"
              >
                Analyze Another
              </Button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-xs text-zinc-600">
        © {currentYear} MatchIQ · Powered by Gemini AI
      </footer>
    </div>
  );
}
