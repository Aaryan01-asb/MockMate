import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useInterview } from '../context/InterviewContext';
import { uploadResume } from '../services/api';

const CATEGORIES = [
  'Software Engineering',
  'Web Development',
  'Data Science/Analytics',
  'HR/Behavioral',
  'Core CS (OS, DBMS, CN)',
  'Aptitude/General',
];

const DURATIONS = [5, 6, 7, 8, 9, 10];
const MAX_PDF_BYTES = 5 * 1024 * 1024;

export default function Setup() {
  const navigate = useNavigate();
  const { setup, updateSetup } = useInterview();
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState(
    setup.resumeText && !setup.resumeFileName ? 'paste' : 'upload'
  );
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const trimmedResumeLen = setup.resumeText ? setup.resumeText.trim().length : 0;
  const isReady = trimmedResumeLen > 0 && Boolean(setup.category);

  async function handleFile(file) {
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

    setUploading(true);
    try {
      const data = await uploadResume(file);
      updateSetup({
        resumeText: data.text,
        resumeFileName: file.name,
        resumeChars: data.chars ?? data.text.length,
      });
    } catch (err) {
      setError(err.message || 'Failed to parse PDF. Please paste your resume text instead.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  }

  function handleRemoveResume() {
    setError('');
    updateSetup({
      resumeText: '',
      resumeFileName: '',
      resumeChars: 0,
    });
  }

  function handleContinue(e) {
    e.preventDefault();
    if (!isReady) return;
    navigate('/lobby');
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB] flex flex-col">
      <Navbar />

      <div className="max-w-3xl w-full mx-auto py-8 px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#9CA3AF] hover:text-[#F9FAFB]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to dashboard
          </Link>
          <span className="text-xs font-medium text-[#A5B4FC] bg-[#5B5BF6]/15 border border-[#5B5BF6]/30 px-3 py-1 rounded-full">
            Step 1 of 2 · Setup
          </span>
        </div>

        <form
          onSubmit={handleContinue}
          className="bg-[#111827] rounded-2xl border border-white/[0.08] shadow-xl shadow-black/20 p-6 sm:p-8 space-y-6"
        >
          <div>
            <h1 className="text-2xl font-bold text-[#F9FAFB]">Configure your interview</h1>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Add your resume and choose the interview focus so your AI interviewer can tailor questions.
            </p>
          </div>

          {/* Resume section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-[#F9FAFB]">
                Resume <span className="text-rose-400">*</span>
              </label>
              <div className="inline-flex rounded-lg bg-[#0D1321] border border-white/10 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('upload');
                  }}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    mode === 'upload'
                      ? 'bg-[#5B5BF6] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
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
                      ? 'bg-[#5B5BF6] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  Paste resume text instead
                </button>
              </div>
            </div>

            {mode === 'upload' ? (
              setup.resumeText && setup.resumeFileName ? (
                <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F9FAFB] truncate">
                        {setup.resumeFileName}
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        {setup.resumeChars || setup.resumeText.length} characters extracted
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveResume}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 shrink-0"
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
                  onClick={() => !uploading && fileInputRef.current?.click()}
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
                      ? 'border-[#5B5BF6] bg-[#5B5BF6]/10'
                      : 'border-white/15 bg-[#0D1321] hover:border-[#5B5BF6]/60'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2 text-[#A5B4FC]">
                      <Loader2 className="w-8 h-8 animate-spin" />
                      <p className="text-sm font-medium">Extracting text from PDF...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-11 h-11 rounded-xl bg-[#5B5BF6]/15 text-[#A5B4FC] flex items-center justify-center">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-medium text-[#F9FAFB]">
                        Drag and drop your PDF here, or{' '}
                        <span className="text-[#A5B4FC] underline">browse</span>
                      </p>
                      <p className="text-xs text-[#6B7280]">PDF only · Max 5 MB</p>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div>
                <textarea
                  rows={7}
                  value={setup.resumeText}
                  onChange={(e) =>
                    updateSetup({
                      resumeText: e.target.value,
                      resumeFileName: '',
                      resumeChars: e.target.value.length,
                    })
                  }
                  placeholder="Paste your resume text here..."
                  className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
                />
                <div className="flex items-center justify-between mt-1.5 text-xs">
                  <span
                    className={
                      trimmedResumeLen > 0 ? 'text-[#10B981] font-medium' : 'text-[#6B7280]'
                    }
                  >
                    {trimmedResumeLen} characters
                  </span>
                  {setup.resumeText && (
                    <button
                      type="button"
                      onClick={handleRemoveResume}
                      className="text-[#9CA3AF] hover:text-rose-400 inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-300">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Category & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="category-select"
                className="block text-sm font-medium text-[#F9FAFB] mb-1.5"
              >
                Interview category <span className="text-rose-400">*</span>
              </label>
              <select
                id="category-select"
                value={setup.category}
                onChange={(e) => updateSetup({ category: e.target.value })}
                className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
              >
                <option value="">Select a category...</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="duration-select"
                className="block text-sm font-medium text-[#F9FAFB] mb-1.5"
              >
                Duration
              </label>
              <select
                id="duration-select"
                value={setup.durationMin}
                onChange={(e) => updateSetup({ durationMin: Number(e.target.value) })}
                className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
              >
                {DURATIONS.map((min) => (
                  <option key={min} value={min}>
                    {min} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interviewer selector */}
          <div>
            <label className="block text-sm font-medium text-[#F9FAFB] mb-2">
              Interviewer
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  id: 'aria',
                  name: 'Aria',
                  initial: 'A',
                  subtitle: 'Female — Warm & structured',
                  avatarClass: 'from-[#5B5BF6] to-violet-600',
                  comingSoon: false,
                },
                {
                  id: 'rohan',
                  name: 'Rohan',
                  initial: 'R',
                  subtitle: 'Male — Calm & technical',
                  avatarClass: 'from-sky-500 to-[#5B5BF6]',
                  comingSoon: false,
                },
                {
                  id: 'aryan',
                  name: 'Aryan',
                  initial: 'Ar',
                  subtitle: 'Custom Voice · Google AI Studio',
                  avatarClass: 'from-slate-600 to-slate-700',
                  comingSoon: true,
                },
              ].map((person) => {
                const selected = !person.comingSoon && (setup.interviewer || 'aria') === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    disabled={person.comingSoon}
                    onClick={() => {
                      if (!person.comingSoon) {
                        updateSetup({ interviewer: person.id });
                      }
                    }}
                    className={`relative flex flex-col justify-between p-3.5 rounded-xl border text-left transition-all ${
                      person.comingSoon
                        ? 'border-white/[0.06] bg-[#0D1321]/70 opacity-70 cursor-not-allowed'
                        : selected
                        ? 'border-[#5B5BF6] bg-[#5B5BF6]/15 ring-2 ring-[#5B5BF6]/30'
                        : 'border-white/10 bg-[#0D1321] hover:border-white/25'
                    }`}
                  >
                    {person.comingSoon && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Coming Soon
                      </span>
                    )}
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full bg-gradient-to-br ${person.avatarClass} text-white font-bold text-sm flex items-center justify-center shrink-0`}
                      >
                        {person.initial}
                      </div>
                      <div className="min-w-0 pr-14 md:pr-0">
                        <p className="text-sm font-semibold text-[#F9FAFB]">{person.name}</p>
                        <p className="text-xs text-[#9CA3AF]">{person.subtitle}</p>
                      </div>
                    </div>
                    {person.comingSoon && (
                      <p className="text-[11px] text-[#6B7280] italic mt-2">
                        Custom cloned AI voice launching soon.
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Mode selector */}
          <div>
            <label className="block text-sm font-medium text-[#F9FAFB] mb-2">
              Voice Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'instant',
                  title: 'Instant Voice (Recommended)',
                  desc: '0ms delay · Browser speech',
                },
                {
                  id: 'ai',
                  title: 'AI Voice (Gemini TTS)',
                  desc: 'Studio voice · Parallel fetch',
                },
              ].map((opt) => {
                const selected = (setup.voiceMode || 'instant') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSetup({ voiceMode: opt.id })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-[#5B5BF6] bg-[#5B5BF6]/15 ring-2 ring-[#5B5BF6]/30'
                        : 'border-white/10 bg-[#0D1321] hover:border-white/25'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#F9FAFB]">{opt.title}</p>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label
              htmlFor="tags-input"
              className="block text-sm font-medium text-[#F9FAFB] mb-1.5"
            >
              Focus tags <span className="text-[#6B7280] font-normal">(optional)</span>
            </label>
            <input
              id="tags-input"
              type="text"
              value={setup.tags}
              onChange={(e) => updateSetup({ tags: e.target.value })}
              placeholder="e.g. React, DSA, TCS-style, system design"
              className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
            />
          </div>

          {/* Privacy note */}
          <div className="rounded-xl bg-[#0D1321] border border-white/10 px-4 py-3 flex items-center gap-2.5 text-xs text-[#9CA3AF]">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
            <span>
              Your video is never recorded or uploaded. Only your transcript and scores are saved.
            </span>
          </div>

          {/* Continue */}
          <div className="flex items-center justify-end pt-2">
            <button
              type="button"
              disabled={!isReady || uploading}
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#4F46E5] hover:from-[#6366F1] hover:to-[#5B5BF6] text-white font-semibold text-sm shadow-lg shadow-[#5B5BF6]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Continue to Lobby
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
