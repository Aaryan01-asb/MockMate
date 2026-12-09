import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Clock,
  FileText,
  History,
  ListChecks,
  LogIn,
  MessageSquare,
  Mic,
  ShieldCheck,
  Sparkles,
  Upload,
  Video,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  {
    icon: Upload,
    title: '1. Upload your resume',
    desc: 'Drop a PDF or paste your resume text so your AI interviewer tailors questions to your experience.',
  },
  {
    icon: ListChecks,
    title: '2. Pick interviewer, domain & time',
    desc: 'Choose Aria or Rohan (plus upcoming Aryan custom voice), tags like React or TCS-style, and a 5–10 min timer.',
  },
  {
    icon: Video,
    title: '3. Interview live by voice',
    desc: 'Join a realistic video-call room where Aria or Rohan asks resume-based questions and listens in real time.',
  },
  {
    icon: BarChart3,
    title: '4. Get your coaching report',
    desc: 'Review your readiness score, improved answer rewrites, replay timeline, and downloadable transcript.',
  },
];

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Real-Time Voice Interviews (Aria & Rohan)',
    desc: 'Practice with Aria (warm & structured) or Rohan (calm & technical), with adaptive follow-up questions based on your actual words.',
  },
  {
    icon: FileText,
    title: 'Resume ATS Score & 20 Tailored Questions',
    desc: 'Check your ATS readiness score, uncover missing keywords, rewrite weak bullets with AI, and practice 20 resume-specific questions.',
  },
  {
    icon: Mic,
    title: 'Speech Analytics & Confidence Score',
    desc: 'Tracks filler words, speaking pace (WPM), and long pauses to calculate an objective delivery Confidence Score.',
  },
  {
    icon: Sparkles,
    title: 'Side-by-Side Answer Rewrite & Timeline',
    desc: 'Compare your spoken response against an improved version and jump through timestamped highlights on your replay timeline.',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19] text-[#F9FAFB]">
      <Navbar />

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-12 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#5B5BF6]/15 text-[#A5B4FC] text-xs font-medium mb-6 border border-[#5B5BF6]/30">
            <Sparkles className="w-3.5 h-3.5" />
            Voice-first AI mock interviews & ATS coaching
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F9FAFB] mb-4">
            AI Interview Coach
          </h1>
          <p className="text-lg sm:text-xl font-medium text-[#A5B4FC] mb-4">
            Not just a mock interviewer, but a coach that shows you exactly where and how to improve.
          </p>
          <p className="max-w-2xl mx-auto text-[#9CA3AF] text-base leading-relaxed mb-8">
            Upload your resume, step into a live video-call interview with Aria or Rohan, and
            practice speaking your answers aloud. Get instant follow-up questions, speech delivery
            metrics, ATS keyword analysis, and concrete answer rewrites in one clear report.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/setup"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#4F46E5] hover:from-[#6366F1] hover:to-[#5B5BF6] text-white font-semibold text-base shadow-lg shadow-[#5B5BF6]/25 transition-all"
            >
              Start Mock Interview
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/resume-ats"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/10 bg-[#111827] text-[#F9FAFB] font-semibold text-base hover:border-[#5B5BF6]/60 transition-all"
            >
              <FileText className="w-5 h-5 text-[#A5B4FC]" />
              Check Resume ATS
            </Link>
            <Link
              to={isAuthenticated ? '/history' : '/login'}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/10 bg-[#0D1321] text-[#9CA3AF] font-semibold text-base hover:text-[#F9FAFB] hover:border-white/25 transition-all"
            >
              {isAuthenticated ? (
                <>
                  <History className="w-5 h-5 text-[#10B981]" />
                  History & Reports
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 text-[#A5B4FC]" />
                  Sign In / History
                </>
              )}
            </Link>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] text-center mb-6">
            How it works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="bg-[#111827] rounded-2xl border border-white/[0.08] p-5 shadow-lg shadow-black/20"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#5B5BF6]/15 border border-[#5B5BF6]/30 text-[#A5B4FC] flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-[#F9FAFB] mb-1 text-sm">{step.title}</h3>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Feature cards */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] text-center mb-6">
            What you get
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="bg-[#111827] rounded-2xl border border-white/[0.08] p-6 shadow-lg shadow-black/20 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#5B5BF6] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#5B5BF6]/25">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#F9FAFB] mb-1">{feat.title}</h3>
                    <p className="text-sm text-[#9CA3AF] leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Fifth small card: Full transcript & optional history */}
          <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-4 shadow-lg shadow-black/20 flex items-center justify-between gap-4 max-w-2xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-[#F9FAFB] text-sm">
                  Full transcript & optional account history
                </h3>
                <p className="text-xs text-[#9CA3AF]">
                  Use every feature as a guest, copy or download your .txt transcript, or sign in optionally to save reports.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0D121F] py-6 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            <span>Your video is never recorded or uploaded</span>
          </div>
          <span>Best in Google Chrome</span>
        </div>
      </footer>
    </div>
  );
}
