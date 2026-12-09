import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Lightbulb,
  Loader2,
  Sparkles,
  Tag,
  Trash2,
  UploadCloud,
  Wrench,
} from 'lucide-react';
import { analyzeResumeAts, improveResume } from '../services/api';
import Navbar from '../components/Navbar';

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const CATEGORIES = [
  'All',
  'Technical',
  'Project Deep-Dive',
  'Behavioral',
  'System/Problem Solving',
];

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Hard: 'bg-rose-50 text-rose-700 border-rose-200',
};

function getVerdictStyle(score) {
  if (score >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (score >= 60) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (score >= 40) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

function getScoreStroke(score) {
  if (score >= 80) return '#059669';
  if (score >= 60) return '#4f46e5';
  if (score >= 40) return '#d97706';
  return '#e11d48';
}

export default function ResumeATS() {
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState('upload');
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [activeCategory, setActiveCategory] = useState('All');
  const [expandedHints, setExpandedHints] = useState({});
  const [copiedAll, setCopiedAll] = useState(false);

  const [improving, setImproving] = useState(false);
  const [improveError, setImproveError] = useState('');
  const [improveResult, setImproveResult] = useState(null);

  const canAnalyze =
    !loading && (mode === 'upload' ? Boolean(selectedFile) : resumeText.trim().length > 0);

  function handleSelectFile(file) {
    setError('');
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Please upload a PDF file (.pdf only).');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError('File size must be 5 MB or less.');
      return;
    }
    setSelectedFile(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleSelectFile(file);
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!canAnalyze) return;
    setError('');
    setLoading(true);
    setExpandedHints({});
    setActiveCategory('All');
    setImproveResult(null);
    setImproveError('');

    try {
      const data = await analyzeResumeAts({
        file: mode === 'upload' ? selectedFile : null,
        resumeText: mode === 'paste' ? resumeText : '',
        targetRole,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleImproveResume() {
    if (!result || improving) return;
    setImproving(true);
    setImproveError('');
    try {
      const data = await improveResume({
        resumeText: result.resumeText || resumeText,
        targetRole,
        missingKeywords: result.missingKeywords || [],
        improvements: result.improvements || [],
        analysisId: result.analysisId || null,
      });
      setImproveResult(data);
    } catch (err) {
      setImproveError(err.message || 'Failed to generate resume improvements.');
    } finally {
      setImproving(false);
    }
  }

  function toggleHint(id) {
    setExpandedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const filteredQuestions = useMemo(() => {
    const list = result?.questions || [];
    if (activeCategory === 'All') return list;
    return list.filter((q) => q.category === activeCategory);
  }, [result, activeCategory]);

  const categoryCounts = useMemo(() => {
    const list = result?.questions || [];
    const counts = { All: list.length };
    for (const cat of CATEGORIES.slice(1)) {
      counts[cat] = list.filter((q) => q.category === cat).length;
    }
    return counts;
  }, [result]);

  async function handleCopyAllQuestions() {
    const list = result?.questions || [];
    if (list.length === 0) return;
    const formatted = list
      .map(
        (q, i) =>
          `${i + 1}. [${q.category} · ${q.difficulty}] ${q.question}${
            q.focusHint ? `\n   Look for: ${q.focusHint}` : ''
          }`
      )
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  const atsScore = Math.max(0, Math.min(100, Math.round(Number(result?.atsScore) || 0)));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (atsScore / 100) * circumference;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Input Form Card */}
        <form
          onSubmit={handleAnalyze}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Resume ATS Check & 20 Tailored Questions
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Get an instant ATS readiness score, missing keywords, and 20 interview questions built directly from your resume.
              </p>
            </div>
          </div>

          {/* Resume Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-800">
                Your Resume <span className="text-rose-500">*</span>
              </label>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('upload');
                  }}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    mode === 'upload'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Upload PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('paste');
                  }}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    mode === 'paste'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Paste resume text
                </button>
              </div>
            </div>

            {mode === 'upload' ? (
              selectedFile ? (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Ready to analyze
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleSelectFile(e.target.files?.[0])}
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium text-slate-800">
                      Drag and drop your PDF here, or{' '}
                      <span className="text-indigo-600 underline">browse</span>
                    </p>
                    <p className="text-xs text-slate-500">PDF only · Max 5 MB</p>
                  </div>
                </div>
              )
            ) : (
              <textarea
                rows={6}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            )}
          </div>

          {/* Optional Target Role */}
          <div>
            <label
              htmlFor="target-role-input"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Target Role <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="target-role-input"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Software Engineer, Frontend Developer, Data Analyst"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!canAnalyze}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Resume & Generating 20 Questions...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Resume & Generate 20 Questions
                </>
              )}
            </button>
          </div>
        </form>

        {/* Loading Skeleton */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-800">
              Scanning keywords, scoring ATS compatibility, and crafting 20 tailored questions...
            </p>
            <p className="text-xs text-slate-500">This usually takes 5–15 seconds.</p>
          </div>
        )}

        {/* Results View */}
        {result && !loading && (
          <div className="space-y-6">
            {/* ATS Score Gauge & Summary */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={getScoreStroke(atsScore)}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-slate-900">{atsScore}</span>
                  <span className="text-xs text-slate-500">/ 100</span>
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ATS Readiness Score
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getVerdictStyle(
                      atsScore
                    )}`}
                  >
                    {result.verdict}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>
              </div>
            </section>

            {/* 3 Cards: Strengths, Improvements, Missing Keywords */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <h2>Strengths</h2>
                </div>
                <ul className="space-y-2">
                  {(result.strengths || []).map((item, idx) => (
                    <li key={idx} className="text-xs text-slate-700 leading-relaxed flex gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
                  <Wrench className="w-4 h-4 shrink-0" />
                  <h2>Actionable Improvements</h2>
                </div>
                <ul className="space-y-2">
                  {(result.improvements || []).map((item, idx) => (
                    <li key={idx} className="text-xs text-slate-700 leading-relaxed flex gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm">
                  <Tag className="w-4 h-4 shrink-0" />
                  <h2>Missing Keywords</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(result.missingKeywords || []).map((kw, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Improve My Resume with AI */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">AI Resume Rewriter</h2>
                  <p className="text-xs text-slate-500">
                    Rewrite weak bullets into measurable, ATS-friendly statements tailored to your target role.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={improving}
                  onClick={handleImproveResume}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 self-start sm:self-auto"
                >
                  {improving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Improving resume...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Improve my resume with AI
                    </>
                  )}
                </button>
              </div>

              {improveError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{improveError}</span>
                </div>
              )}

              {improveResult && (
                <div className="space-y-4 pt-2 border-t border-slate-200">
                  {improveResult.headlineSummary && (
                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 mb-1">
                        Suggested Summary
                      </p>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {improveResult.headlineSummary}
                      </p>
                    </div>
                  )}

                  <div className="space-y-3">
                    {(improveResult.rewrittenBullets || []).map((b, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                      >
                        {b.original && (
                          <p className="text-xs text-slate-500">
                            <strong className="text-slate-700">Original:</strong> {b.original}
                          </p>
                        )}
                        <p className="text-sm text-slate-900 font-medium">
                          <strong className="text-emerald-700">Improved:</strong> {b.improved}
                        </p>
                        {b.impactNote && (
                          <p className="text-xs text-indigo-600">{b.impactNote}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 20 Tailored Resume Questions */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {result.questions?.length || 20} Tailored Resume Questions
                  </h2>
                  <p className="text-xs text-slate-500">
                    Generated specifically from your projects, skills, and experience
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAllQuestions}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
                >
                  {copiedAll ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied All!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy All 20 Questions
                    </>
                  )}
                </button>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeCategory === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat} ({categoryCounts[cat] ?? 0})
                  </button>
                ))}
              </div>

              {/* Question Cards */}
              <div className="space-y-3">
                {filteredQuestions.map((q) => {
                  const isOpen = Boolean(expandedHints[q.id]);
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-semibold text-slate-500">
                            #{q.id}
                          </span>
                          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {q.category}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                            DIFFICULTY_STYLES[q.difficulty] || DIFFICULTY_STYLES.Medium
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-slate-900 leading-relaxed">
                        {q.question}
                      </p>

                      {q.focusHint && (
                        <div>
                          <button
                            type="button"
                            onClick={() => toggleHint(q.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>What interviewers look for</span>
                            {isOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {isOpen && (
                            <p className="mt-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed">
                              {q.focusHint}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
