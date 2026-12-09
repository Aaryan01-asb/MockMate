import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Home,
  Link2,
  LogIn,
  RefreshCw,
} from 'lucide-react';
import { claimSession, getSession } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ScoreRadar from '../components/ScoreRadar';
import ConfidenceGauge from '../components/ConfidenceGauge';
import AnswerCard from '../components/AnswerCard';
import Timeline from '../components/Timeline';

function formatTimestamp(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getInterviewerName(session) {
  const id = session?.interviewer || session?.setup?.interviewer;
  if (id === 'aryan') return 'Aryan';
  if (id === 'rohan') return 'Rohan';
  return 'Aria';
}

function buildPlainTranscript(session) {
  const turns = session?.turns || [];
  const interviewerName = getInterviewerName(session);
  const header = [
    `MockMate · AI Interview Coach Transcript`,
    `Interviewer: ${interviewerName}`,
    `Category: ${session?.setup?.category || 'N/A'}`,
    session?.setup?.tags ? `Tags: ${session.setup.tags}` : null,
    `Date: ${session?.createdAt ? new Date(session.createdAt).toLocaleString() : 'N/A'}`,
    `Overall Score: ${session?.report?.overall ?? 0}/100`,
    '----------------------------------------',
    '',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const body = turns
    .map((t) => {
      const time = formatTimestamp(t.startedAtSec);
      const ans = t.answer && t.answer.trim() ? t.answer.trim() : '(no answer)';
      return `[${time}] ${interviewerName}: ${t.question}\n[${time}] You: ${ans}\n`;
    })
    .join('\n');

  return `${header}${body}`;
}

export default function Report() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const loadSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSession(id);
      setSession(data);
    } catch (err) {
      setError({
        status: err.status || 500,
        message: err.message || 'Could not load your interview report.',
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (isAuthenticated && session?.isGuestSession && !claimed) {
      claimSession(id)
        .then(() => setClaimed(true))
        .catch(() => {});
    }
  }, [isAuthenticated, session, claimed, id]);

  const plainTranscript = useMemo(() => buildPlainTranscript(session), [session]);

  async function handleCopyTranscript() {
    try {
      await navigator.clipboard.writeText(plainTranscript);
      setCopiedTranscript(true);
      setTimeout(() => setCopiedTranscript(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleDownloadTxt() {
    const blob = new Blob([plainTranscript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mockmate-transcript-${id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F19]">
        <Navbar />
        <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 space-y-6 animate-pulse">
          <div className="h-40 rounded-2xl bg-[#111827]" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-72 rounded-2xl bg-[#111827]" />
            <div className="h-72 rounded-2xl bg-[#111827]" />
          </div>
          <div className="h-56 rounded-2xl bg-[#111827]" />
        </div>
      </div>
    );
  }

  if (error) {
    const isNotFound = error.status === 404;
    return (
      <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-[#111827] rounded-2xl border border-white/[0.08] p-8 text-center">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h1 className="text-xl font-bold text-[#F9FAFB] mb-2">
              {isNotFound ? 'Report not found' : 'Failed to load report'}
            </h1>
            <p className="text-sm text-[#9CA3AF] mb-6">
              {isNotFound
                ? 'We could not find an interview session with that ID. It may have expired or the link is incorrect.'
                : error.message}
            </p>
            <div className="flex items-center justify-center gap-3">
              {!isNotFound && (
                <button
                  type="button"
                  onClick={loadSession}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-sm font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              )}
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-[#0D1321] text-[#F9FAFB] text-sm font-medium hover:border-white/25"
              >
                <Home className="w-4 h-4" />
                Start new interview
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const report = session?.report || {};
  const turns = session?.turns || [];
  const overall = Math.max(0, Math.min(100, Math.round(Number(report.overall) || 0)));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (overall / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB]">
      <Navbar />
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
        {session?.isGuestSession && !isAuthenticated && (
          <div className="bg-[#5B5BF6]/10 border border-[#5B5BF6]/30 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#F9FAFB]">
              Want to keep this report in your History?
            </p>
            <Link
              to={`/login?redirect=${encodeURIComponent(`/report/${id}`)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-xs font-semibold self-start sm:self-auto"
            >
              <LogIn className="w-3.5 h-3.5" />
              Log in to save this report
            </Link>
          </div>
        )}

        {(claimed || session?.isOwner) && (
          <div className="bg-[#10B981]/10 border border-[#10B981]/30 rounded-2xl px-5 py-3 flex items-center gap-2 text-sm text-[#10B981] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Saved to your account</span>
          </div>
        )}

        {/* 1. Header: Overall Readiness Score & Summary */}
        <section className="bg-[#111827] rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#5B5BF6"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-[#F9FAFB]">{overall}</span>
              <span className="text-xs text-[#6B7280]">/ 100</span>
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#5B5BF6]/15 text-[#A5B4FC] border border-[#5B5BF6]/30">
                Overall Readiness
              </span>
              <span className="text-xs text-[#9CA3AF]">
                {getInterviewerName(session)} · {session?.setup?.category} ·{' '}
                {session?.setup?.durationMin} min
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#F9FAFB] mb-2">Interview Coaching Report</h1>
            <p className="text-sm text-[#9CA3AF] leading-relaxed">{report.summary}</p>
          </div>
        </section>

        {/* 2 & 3. RadarChart + Confidence Gauge */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ScoreRadar radar={report.radar} />
          <ConfidenceGauge confidenceScore={report.confidenceScore} totals={report.totals} />
        </section>

        {/* 4. Answer Cards */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#F9FAFB]">
            Question-by-Question Review ({turns.length})
          </h2>
          {turns.length === 0 ? (
            <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-6 text-sm text-[#9CA3AF]">
              No answers were recorded in this session.
            </div>
          ) : (
            turns.map((turn, idx) => <AnswerCard key={turn.index ?? idx} turn={turn} idx={idx} />)
          )}
        </section>

        {/* 5. Replay Timeline */}
        <section>
          <Timeline events={report.timeline || []} />
        </section>

        {/* 6. Full Transcript */}
        <section className="bg-[#111827] rounded-2xl border border-white/[0.08] overflow-hidden">
          <button
            type="button"
            onClick={() => setTranscriptOpen((v) => !v)}
            className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-[#A5B4FC]" />
              <div>
                <h2 className="text-base font-semibold text-[#F9FAFB]">Full transcript</h2>
                <p className="text-xs text-[#6B7280]">
                  {turns.length} {turns.length === 1 ? 'exchange' : 'exchanges'} recorded in order
                </p>
              </div>
            </div>
            {transcriptOpen ? (
              <ChevronUp className="w-5 h-5 text-[#9CA3AF]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#9CA3AF]" />
            )}
          </button>

          {transcriptOpen && (
            <div className="border-t border-white/10 px-6 py-5 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyTranscript}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/10 bg-[#0D1321] text-xs font-medium text-[#F9FAFB] hover:border-white/25"
                >
                  {copiedTranscript ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy transcript
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/10 bg-[#0D1321] text-xs font-medium text-[#F9FAFB] hover:border-white/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .txt
                </button>
              </div>

              {turns.length === 0 ? (
                <p className="text-sm text-[#6B7280] italic">No transcript entries available.</p>
              ) : (
                <div className="space-y-4">
                  {turns.map((t, idx) => (
                    <div
                      key={t.index ?? idx}
                      className="rounded-xl bg-[#0D1321] border border-white/10 p-4 space-y-2 text-sm"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-[#6B7280] mt-0.5 shrink-0">
                          {formatTimestamp(t.startedAtSec)}
                        </span>
                        <p className="text-[#F9FAFB]">
                          <strong className="text-[#A5B4FC]">{getInterviewerName(session)}:</strong>{' '}
                          {t.question}
                        </p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-[#6B7280] mt-0.5 shrink-0">
                          {formatTimestamp(t.endedAtSec)}
                        </span>
                        <p className="text-[#9CA3AF] whitespace-pre-wrap">
                          <strong className="text-[#F9FAFB]">You:</strong>{' '}
                          {t.answer && t.answer.trim() ? t.answer : '(no answer)'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Bottom action buttons */}
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 pt-2 pb-8">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/10 bg-[#111827] text-[#F9FAFB] text-sm font-semibold hover:border-white/25 transition-colors"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                Report link copied!
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4" />
                Copy report link
              </>
            )}
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#4F46E5] hover:from-[#6366F1] hover:to-[#5B5BF6] text-white text-sm font-semibold shadow-lg shadow-[#5B5BF6]/20 transition-all"
          >
            <Home className="w-4 h-4" />
            Start new interview
          </Link>
        </div>
      </div>
    </div>
  );
}
