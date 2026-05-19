"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, FileText, CheckCircle, BrainCircuit, XCircle, AlertCircle, ArrowRight } from "lucide-react";

interface AnalysisResult {
  overallScore: number;
  atsScore: number;
  cultureFitScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
  keywordDensity: Record<string, string>;
}

export default function CandidateDashboardPage() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jdText.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const response = await fetch("http://localhost:5000/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jdText }),
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">AI Match Scanner</h1>
        <p className="text-zinc-400">Scan your resume against job descriptions to predict ATS scores and missing keywords.</p>
      </div>

      {!result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-[#111111] border-[#1f1f1f] shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">Your Resume</h2>
              </div>
              <textarea 
                className="w-full h-[400px] bg-[#0A0A0A] border border-[#1f1f1f] rounded-xl p-4 text-zinc-300 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 resize-none"
                placeholder="Paste your resume text here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
            </CardContent>
          </Card>

          <Card className="bg-[#111111] border-[#1f1f1f] shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <BriefcaseIcon className="w-5 h-5 text-violet-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">Job Description</h2>
              </div>
              <textarea 
                className="w-full h-[400px] bg-[#0A0A0A] border border-[#1f1f1f] rounded-xl p-4 text-zinc-300 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 resize-none"
                placeholder="Paste the job description here..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
              />
            </CardContent>
          </Card>

          <div className="lg:col-span-2 flex justify-center mt-4">
            <Button 
              onClick={handleAnalyze} 
              disabled={isAnalyzing || !resumeText || !jdText}
              className="h-14 px-8 text-lg bg-white text-black hover:bg-zinc-200 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all rounded-full min-w-[200px]"
            >
              {isAnalyzing ? (
                <>
                  <BrainCircuit className="w-5 h-5 mr-2 animate-pulse" />
                  Analyzing Match...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2 text-indigo-600" />
                  Generate AI Analysis
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <BrainCircuit className="text-indigo-400" /> Analysis Complete
              </h2>
              <Button variant="outline" onClick={() => setResult(null)} className="border-[#1f1f1f] text-zinc-300 hover:text-white">
                New Scan
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-[#111111] border-[#1f1f1f] overflow-hidden">
                <CardContent className="p-6 relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[50px] rounded-full" />
                  <p className="text-sm text-zinc-400 font-medium mb-4 uppercase tracking-wider">Overall Match Score</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-white">{result.overallScore}</span>
                    <span className="text-xl text-zinc-500">/ 100</span>
                  </div>
                  {result.overallScore > 80 ? (
                    <Badge className="mt-4 bg-emerald-500/20 text-emerald-400 border-none">High Fit</Badge>
                  ) : (
                    <Badge className="mt-4 bg-amber-500/20 text-amber-400 border-none">Needs Work</Badge>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-[#111111] border-[#1f1f1f] overflow-hidden">
                <CardContent className="p-6 relative">
                  <p className="text-sm text-zinc-400 font-medium mb-4 uppercase tracking-wider">ATS Compatibility</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-white">{result.atsScore}</span>
                    <span className="text-xl text-zinc-500">/ 100</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#111111] border-[#1f1f1f] overflow-hidden">
                <CardContent className="p-6 relative">
                  <p className="text-sm text-zinc-400 font-medium mb-4 uppercase tracking-wider">Culture Fit Estimate</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-white">{result.cultureFitScore}</span>
                    <span className="text-xl text-zinc-500">/ 100</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-[#111111] border-[#1f1f1f]">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400" /> Matched Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedSkills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/20">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#111111] border-[#1f1f1f]">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-rose-400" /> Missing Keywords (ATS Warning)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.missingSkills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border-rose-500/20">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-indigo-950/20 border-indigo-500/20">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-indigo-400" /> AI Optimization Suggestions
                </h3>
                <ul className="space-y-3">
                  {result.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <ArrowRight className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                      <span className="text-indigo-200">{rec}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Needed to avoid lucide-react Briefcase icon conflict with existing icon
function BriefcaseIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      <rect width="20" height="14" x="2" y="6" rx="2" />
    </svg>
  )
}
