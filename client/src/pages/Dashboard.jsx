import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  AudioLines,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
  UploadCloud,
  Video,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useInterview } from '../context/InterviewContext';
import { analyzeResumeAts, getHistory, uploadResume } from '../services/api';

const CATEGORIES = [
  'Software Engineering',
  'Web Development',
  'Data Science/Analytics',
  'HR/Behavioral',
  'Core CS (OS, DBMS, CN)',
  'Aptitude/General',
];

const EXPERIENCE_LEVELS = [
  'Entry / Fresher (0–1 yrs)',
  'Mid-Level (2–4 yrs)',
  'Senior (5+ yrs)',
];

const DURATIONS = [5, 6, 7, 8, 9, 10];
const MAX_PDF_BYTES = 5 * 1024 * 1024;

function formatRelativeTime(dateStr) {
  if (!dateStr) return 'Recently';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { setup, updateSetup, hasValidSetup } = useInterview();

  const [experienceLevel, setExperienceLevel] = useState(EXPERIENCE_LEVELS[1]);

  // Right card: ATS quick analyzer state
  const atsFileInputRef = useRef(null);
  const [atsFile, setAtsFile] = useState(null);
  const [atsDragging, setAtsDragging] = useState(false);
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsError, setAtsError] = useState('');
  const [atsResult, setAtsResult] = useState(null);

  // Left card: quick resume upload if none in context
  const setupFileRef = useRef(null);
  const [setupUploading, setSetupUploading] = useState(false);
  const [setupError, setSetupError] = useState('');

  // Recent history
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [recentAts, setRecentAts] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setRecentInterviews([]);
      setRecentAts([]);
      return undefined;
    }
    setHistoryLoading(true);
    getHistory()
      .then((data) => {
        if (!active) return;
        setRecentInterviews((data.interviews || []).slice(0, 3));
        setRecentAts((data.atsReports || []).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  function handleAtsFile(file) {
    setAtsError('');
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setAtsError('Please upload a PDF file (.pdf only).');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setAtsError('File size must be 5 MB or less.');
      return;
    }
    setAtsFile(file);
  }

  async function handleRunAts() {
    const fallbackText = setup.resumeText?.trim();
    if (!atsFile && !fallbackText) {
      setAtsError('Upload a PDF resume above to run the ATS check.');
      return;
    }
    setAtsError('');
    setAtsLoading(true);
    try {
      const data = await analyzeResumeAts({
        file: atsFile,
        resumeText: atsFile ? '' : fallbackText,
        targetRole,
      });
      setAtsResult(data);
      // Also mirror extracted text into InterviewContext so user can launch an interview right away!
      if (data.resumeText && !setup.resumeText) {
        updateSetup({
          resumeText: data.resumeText,
          resumeFileName: atsFile?.name || 'Resume.pdf',
          resumeChars: data.extractedChars || data.resumeText.length,
        });
      }
    } catch (err) {
      setAtsError(err.message || 'ATS analysis failed. Please try again.');
    } finally {
      setAtsLoading(false);
    }
  }

  async function handleQuickSetupPdf(file) {
    setSetupError('');
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setSetupError('Please upload a PDF file (.pdf only).');
      return;
    }
    setSetupUploading(true);
    try {
      const data = await uploadResume(file);
      updateSetup({
        resumeText: data.text,
        resumeFileName: file.name,
        resumeChars: data.chars ?? data.text.length,
      });
    } catch (err) {
      setSetupError(err.message || 'Could not parse PDF. Try full Setup page.');
    } finally {
      setSetupUploading(false);
    }
  }

  function handleStartInterview() {
    // Merge experience level into tags if tags are empty
    if (!setup.tags && experienceLevel) {
      updateSetup({ tags: experienceLevel });
    }
    if (hasValidSetup) {
      navigate('/lobby');
    } else {
      navigate('/setup');
    }
  }

  const atsScore = atsResult
    ? Math.max(0, Math.min(100, Math.round(Number(atsResult.atsScore) || 0)))
    : 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (atsScore / 100) * circumference;

  const firstName = user?.name?.trim()?.split(' ')[0] || user?.email?.split('@')[0] || '';

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F9FAFB]">
              {firstName ? `Welcome back, ${firstName}` : 'Welcome to MockMate'}
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Launch a real-time mock interview or check your resume ATS score.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111827] border border-white/[0.08]">
              <Zap className="w-3.5 h-3.5 text-[#10B981]" />
              Best in Google Chrome · Video never recorded
            </span>
          </div>
        </div>

        {/* Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT CARD: Configure AI Mock Interview */}
          <section className="lg:col-span-7 bg-[#111827] border border-white/[0.08] rounded-2xl p-6 space-y-6 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#F9FAFB]">
                  Configure AI Mock Interview
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  Tailored follow-up questions based on your resume and target domain
                </p>
              </div>
              <Link
                to="/setup"
                className="text-xs font-medium text-[#A5B4FC] hover:text-white transition-colors shrink-0"
              >
                Full setup →
              </Link>
            </div>

            {/* Dropdowns: Category, Experience Level, Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Interview Category
                </label>
                <select
                  value={setup.category}
                  onChange={(e) => updateSetup({ category: e.target.value })}
                  className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3 py-2.5 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3 py-2.5 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Duration
                </label>
                <select
                  value={setup.durationMin}
                  onChange={(e) => updateSetup({ durationMin: Number(e.target.value) })}
                  className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3 py-2.5 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
                >
                  {DURATIONS.map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Resume quick status */}
            <div className="rounded-xl bg-[#0D1321] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {hasValidSetup ? (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#F9FAFB] truncate">
                    {hasValidSetup
                      ? `Resume ready: ${setup.resumeFileName || 'Pasted text'} (${
                          setup.resumeChars || setup.resumeText.length
                        } chars)`
                      : 'No resume loaded yet'}
                  </p>
                  {setupError && <p className="text-[11px] text-rose-400 mt-0.5">{setupError}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={setupFileRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => handleQuickSetupPdf(e.target.files?.[0])}
                />
                <button
                  type="button"
                  disabled={setupUploading}
                  onClick={() => setupFileRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-[#111827] border border-white/10 text-xs font-medium text-[#F9FAFB] hover:border-[#5B5BF6]/60 disabled:opacity-50"
                >
                  {setupUploading ? 'Uploading...' : hasValidSetup ? 'Replace PDF' : 'Upload PDF'}
                </button>
                <Link
                  to="/setup"
                  className="px-3 py-1.5 rounded-lg bg-[#111827] border border-white/10 text-xs font-medium text-[#9CA3AF] hover:text-[#F9FAFB]"
                >
                  Paste text
                </Link>
              </div>
            </div>

            {/* Choose Your Interviewer (3-card grid) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">
                  Choose Your Interviewer
                </label>
                <div className="inline-flex rounded-lg bg-[#0D1321] border border-white/10 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => updateSetup({ voiceMode: 'instant' })}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      (setup.voiceMode || 'instant') === 'instant'
                        ? 'bg-[#5B5BF6] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    ⚡ Instant Voice
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSetup({ voiceMode: 'ai' })}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      setup.voiceMode === 'ai'
                        ? 'bg-[#5B5BF6] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    ✨ AI Voice
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    id: 'aria',
                    name: 'Aria',
                    initial: 'A',
                    role: 'Senior HR Recruiter',
                    subtitle: 'Female · Warm & structured',
                    badge: 'Popular',
                    badgeClass: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
                    avatarClass: 'from-[#5B5BF6] to-violet-600',
                    comingSoon: false,
                  },
                  {
                    id: 'rohan',
                    name: 'Rohan',
                    initial: 'R',
                    role: 'Engineering Lead',
                    subtitle: 'Male · Calm & technical',
                    badge: 'Tech Focus',
                    badgeClass: 'bg-[#5B5BF6]/15 text-[#A5B4FC] border-[#5B5BF6]/30',
                    avatarClass: 'from-sky-500 to-[#5B5BF6]',
                    comingSoon: false,
                  },
                  {
                    id: 'aryan',
                    name: 'Aryan',
                    initial: 'Ar',
                    role: 'Google AI Studio',
                    subtitle: 'Custom cloned AI voice',
                    badge: 'Coming Soon',
                    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                    avatarClass: 'from-slate-600 to-slate-700',
                    comingSoon: true,
                  },
                ].map((person) => {
                  const selected =
                    !person.comingSoon && (setup.interviewer || 'aria') === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      disabled={person.comingSoon}
                      onClick={() => {
                        if (!person.comingSoon) updateSetup({ interviewer: person.id });
                      }}
                      className={`relative flex flex-col justify-between p-4 rounded-xl border text-left transition-all ${
                        person.comingSoon
                          ? 'bg-[#0D1321]/70 border-white/[0.06] opacity-70 cursor-not-allowed'
                          : selected
                          ? 'bg-gradient-to-br from-[#5B5BF6]/20 via-[#111827] to-[#4F46E5]/10 border-[#5B5BF6] ring-2 ring-[#5B5BF6]/30 shadow-[0_0_24px_rgba(91,91,246,0.2)]'
                          : 'bg-[#0D1321] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div
                          className={`w-9 h-9 rounded-full bg-gradient-to-br ${person.avatarClass} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {person.initial}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${person.badgeClass}`}
                        >
                          {person.badge}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-[#F9FAFB]">{person.name}</p>
                          {person.comingSoon ? (
                            <Lock className="w-3.5 h-3.5 text-[#6B7280]" />
                          ) : (
                            <AudioLines
                              className={`w-3.5 h-3.5 ${
                                selected ? 'text-[#A5B4FC]' : 'text-[#6B7280]'
                              }`}
                            />
                          )}
                        </div>
                        <p className="text-[11px] font-medium text-[#9CA3AF] mt-0.5">
                          {person.role}
                        </p>
                        <p className="text-[11px] text-[#6B7280] mt-0.5">{person.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            <div className="pt-1 space-y-2">
              <button
                type="button"
                onClick={handleStartInterview}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#4F46E5] hover:from-[#6366F1] hover:to-[#5B5BF6] text-white font-semibold text-sm shadow-lg shadow-[#5B5BF6]/25 transition-all"
              >
                <Video className="w-4 h-4" />
                <span>Start AI Mock Interview</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-center text-xs text-[#6B7280]">
                Launches instantly in ~2 seconds
              </p>
            </div>
          </section>

          {/* RIGHT CARD: Resume ATS Check & 20 Tailored Questions */}
          <section className="lg:col-span-5 bg-[#111827] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-[#F9FAFB]">
                  Resume ATS Check & 20 Questions
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  Score your resume & generate 20 tailored interview questions
                </p>
              </div>
              <Link
                to="/resume-ats"
                className="text-xs font-medium text-[#A5B4FC] hover:text-white shrink-0"
              >
                Full view →
              </Link>
            </div>

            {/* Dashed Drop Zone */}
            {atsFile ? (
              <div className="rounded-xl border border-white/10 bg-[#0D1321] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#5B5BF6]/15 text-[#A5B4FC] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F9FAFB] truncate">{atsFile.name}</p>
                    <p className="text-xs text-[#10B981]">
                      {(atsFile.size / 1024).toFixed(1)} KB · Ready to analyze
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={atsLoading}
                  onClick={() => {
                    setAtsFile(null);
                    if (atsFileInputRef.current) atsFileInputRef.current.value = '';
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium hover:bg-rose-500/20 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setAtsDragging(true);
                }}
                onDragLeave={() => setAtsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setAtsDragging(false);
                  handleAtsFile(e.dataTransfer?.files?.[0]);
                }}
                onClick={() => atsFileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    atsFileInputRef.current?.click();
                  }
                }}
                className={`rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                  atsDragging
                    ? 'border-[#5B5BF6] bg-[#5B5BF6]/10'
                    : 'border-white/15 bg-[#0D1321] hover:border-[#5B5BF6]/60'
                }`}
              >
                <input
                  ref={atsFileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => handleAtsFile(e.target.files?.[0])}
                />
                <UploadCloud className="w-7 h-7 text-[#5B5BF6] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#F9FAFB]">
                  Drop resume PDF or <span className="text-[#A5B4FC] underline">browse</span>
                </p>
                <p className="text-xs text-[#6B7280] mt-1">PDF up to 5 MB</p>
              </div>
            )}

            {/* Target Role + Analyze CTA */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Software Engineer, Frontend Developer"
                  className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
                />
              </div>

              {atsError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{atsError}</span>
                </div>
              )}

              <button
                type="button"
                disabled={atsLoading}
                onClick={handleRunAts}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white font-semibold text-sm disabled:opacity-50 transition-colors"
              >
                {atsLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing & Generating 20 Questions...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze Resume & Generate 20 Questions
                  </>
                )}
              </button>
            </div>

            {/* Compact ATS Match Insights Panel */}
            <div className="rounded-xl bg-[#0D1321] border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  ATS Match Insights
                </span>
                <Link
                  to="/resume-ats"
                  className="text-xs font-medium text-[#A5B4FC] hover:text-white"
                >
                  Open 20 Questions →
                </Link>
              </div>

              {atsResult ? (
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="6"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        stroke={atsScore >= 70 ? '#10B981' : '#5B5BF6'}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-bold text-[#F9FAFB]">{atsScore}</span>
                      <span className="text-[10px] text-[#6B7280]">/ 100</span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#10B981]">
                        {atsResult.verdict}
                      </span>
                      <span className="text-xs text-[#6B7280]">
                        · {atsResult.questions?.length || 20} questions ready
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(atsResult.missingKeywords || []).slice(0, 4).map((kw, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-full text-[11px] bg-amber-500/10 text-amber-300 border border-amber-500/20"
                        >
                          +{kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#6B7280]">
                  Upload a resume above to preview your ATS score, missing keywords, and 20 tailored
                  questions.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Bottom Section: Recent Interview History */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#F9FAFB]">
              Your Recent Interview History
            </h2>
            <Link
              to="/history"
              className="text-xs font-medium text-[#A5B4FC] hover:text-white transition-colors"
            >
              View all history →
            </Link>
          </div>

          {!isAuthenticated ? (
            <div className="bg-[#111827] border border-white/[0.08] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#F9FAFB]">
                  Sign in to save your interview & ATS history
                </p>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  Guests can use every feature freely — sign in anytime to track reports across
                  sessions.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
              >
                Sign In / Create Account
              </Link>
            </div>
          ) : historyLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
              <div className="h-24 rounded-2xl bg-[#111827]" />
              <div className="h-24 rounded-2xl bg-[#111827]" />
              <div className="h-24 rounded-2xl bg-[#111827]" />
            </div>
          ) : recentInterviews.length === 0 && recentAts.length === 0 ? (
            <div className="bg-[#111827] border border-white/[0.08] rounded-2xl p-6 text-center text-sm text-[#9CA3AF]">
              No saved sessions yet. Launch a mock interview or run an ATS check above to see it
              here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentInterviews.map((item) => (
                <div
                  key={item.sessionId}
                  className="bg-[#111827] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium text-[#A5B4FC]">Mock Interview</span>
                      <h3 className="text-sm font-semibold text-[#F9FAFB] mt-0.5">
                        {item.setup?.category || 'Interview'}
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                      {item.report?.overall ?? 0}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(item.createdAt)}
                    </span>
                    <Link
                      to={`/report/${item.sessionId}`}
                      className="inline-flex items-center gap-1 text-[#A5B4FC] hover:text-white font-medium"
                    >
                      View Report
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}

              {recentAts.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#111827] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium text-amber-300">ATS Report</span>
                      <h3 className="text-sm font-semibold text-[#F9FAFB] mt-0.5">
                        {item.targetRole || 'General Role'}
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#5B5BF6]/15 text-[#A5B4FC] border border-[#5B5BF6]/30">
                      {item.atsScore}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(item.createdAt)}
                    </span>
                    <Link
                      to="/history"
                      className="inline-flex items-center gap-1 text-[#A5B4FC] hover:text-white font-medium"
                    >
                      View Report
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
