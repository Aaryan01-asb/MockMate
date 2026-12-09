import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  History as HistoryIcon,
  Loader2,
  LogIn,
  Sparkles,
  Tag,
  Trash2,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  deleteAtsReport,
  deleteSession,
  getAtsReport,
  getHistory,
} from '../services/api';
import Navbar from '../components/Navbar';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
}

export default function History() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading, deleteAccount } = useAuth();

  const [activeTab, setActiveTab] = useState('interviews');
  const [interviews, setInterviews] = useState([]);
  const [atsReports, setAtsReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [expandedAtsId, setExpandedAtsId] = useState(null);
  const [atsDetails, setAtsDetails] = useState({});
  const [atsLoadingId, setAtsLoadingId] = useState(null);

  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const data = await getHistory();
      setInterviews(data.interviews || []);
      setAtsReports(data.atsReports || []);
    } catch (err) {
      setError(err.message || 'Failed to load your history.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadHistory();
    } else if (!authLoading && !isAuthenticated) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, loadHistory]);

  async function handleToggleAts(id) {
    if (expandedAtsId === id) {
      setExpandedAtsId(null);
      return;
    }
    setExpandedAtsId(id);
    if (atsDetails[id]) return;

    setAtsLoadingId(id);
    try {
      const full = await getAtsReport(id);
      setAtsDetails((prev) => ({ ...prev, [id]: full }));
    } catch (err) {
      setError(err.message || 'Failed to load ATS report details.');
    } finally {
      setAtsLoadingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteItem) return;
    setDeletingItem(true);
    setError('');
    try {
      if (confirmDeleteItem.type === 'interview') {
        await deleteSession(confirmDeleteItem.id);
        setInterviews((prev) => prev.filter((i) => i.sessionId !== confirmDeleteItem.id));
      } else {
        await deleteAtsReport(confirmDeleteItem.id);
        setAtsReports((prev) => prev.filter((a) => a.id !== confirmDeleteItem.id));
        if (expandedAtsId === confirmDeleteItem.id) setExpandedAtsId(null);
      }
      setConfirmDeleteItem(null);
    } catch (err) {
      setError(err.message || 'Failed to delete item.');
    } finally {
      setDeletingItem(false);
    }
  }

  async function handleDeleteAccount() {
    setDeletingAccount(true);
    setError('');
    try {
      await deleteAccount();
      setConfirmDeleteAccount(false);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to delete account.');
      setDeletingAccount(false);
    }
  }

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-[#111827] rounded-2xl border border-white/[0.08] shadow-xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#5B5BF6]/15 text-[#A5B4FC] flex items-center justify-center mx-auto">
              <HistoryIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[#F9FAFB]">Sign in to view your History</h1>
            <p className="text-sm text-[#9CA3AF]">
              Your saved mock interview reports, ATS scores, and AI resume improvements appear here
              once you log in.
            </p>
            <Link
              to="/login?redirect=/history"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-sm font-semibold"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#F9FAFB]">Your History</h1>
            <p className="text-sm text-[#9CA3AF]">
              Review past mock interviews, ATS reports, and saved resume improvements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmDeleteAccount(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-medium hover:bg-rose-500/20 self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete my account
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 flex items-start gap-2 text-sm text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="inline-flex rounded-xl bg-[#111827] border border-white/[0.08] p-1 text-sm">
          <button
            type="button"
            onClick={() => setActiveTab('interviews')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'interviews'
                ? 'bg-[#5B5BF6] text-white'
                : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            <Video className="w-4 h-4" />
            Mock Interviews ({interviews.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ats')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'ats'
                ? 'bg-[#5B5BF6] text-white'
                : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            <FileText className="w-4 h-4" />
            Resume ATS and Questions ({atsReports.length})
          </button>
        </div>

        {loading || authLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-20 rounded-2xl bg-[#111827]" />
            <div className="h-20 rounded-2xl bg-[#111827]" />
            <div className="h-20 rounded-2xl bg-[#111827]" />
          </div>
        ) : activeTab === 'interviews' ? (
          interviews.length === 0 ? (
            <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-10 text-center space-y-3">
              <Video className="w-8 h-8 text-[#6B7280] mx-auto" />
              <h2 className="text-base font-semibold text-[#F9FAFB]">No saved interviews yet</h2>
              <p className="text-sm text-[#9CA3AF]">
                Complete a mock interview while signed in to see your reports here.
              </p>
              <Link
                to="/setup"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-sm font-medium"
              >
                Start Interview
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {interviews.map((item) => (
                <div
                  key={item.sessionId}
                  className="bg-[#111827] rounded-2xl border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#F9FAFB]">
                        {item.setup?.category || 'Mock Interview'}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] font-medium border border-[#10B981]/30">
                        Readiness: {item.report?.overall ?? 0}/100
                      </span>
                      <span className="text-xs text-[#9CA3AF]">
                        Confidence: {item.report?.confidenceScore ?? 0}/100
                      </span>
                    </div>
                    <p className="text-xs text-[#6B7280]">{formatDate(item.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/report/${item.sessionId}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-xs font-semibold"
                    >
                      Open Report
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDeleteItem({
                          type: 'interview',
                          id: item.sessionId,
                          label: item.setup?.category || 'Mock Interview',
                        })
                      }
                      className="p-2 rounded-xl border border-white/10 text-[#9CA3AF] hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10"
                      title="Delete interview"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : atsReports.length === 0 ? (
          <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-[#6B7280] mx-auto" />
            <h2 className="text-base font-semibold text-[#F9FAFB]">No saved ATS reports yet</h2>
            <p className="text-sm text-[#9CA3AF]">
              Run a Resume ATS & 20 Questions check while signed in to save it here.
            </p>
            <Link
              to="/resume-ats"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-sm font-medium"
            >
              Run ATS Check
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {atsReports.map((item) => {
              const isExpanded = expandedAtsId === item.id;
              const detail = atsDetails[item.id];
              const isLoadingDetail = atsLoadingId === item.id;

              return (
                <div
                  key={item.id}
                  className="bg-[#111827] rounded-2xl border border-white/[0.08] overflow-hidden"
                >
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#F9FAFB]">
                          {item.targetRole || 'General Role'}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#5B5BF6]/15 text-[#A5B4FC] font-semibold border border-[#5B5BF6]/30">
                          ATS: {item.atsScore}/100 · {item.verdict}
                        </span>
                        {item.hasImprovementReport && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] font-medium border border-[#10B981]/30">
                            <Sparkles className="w-3 h-3" />
                            AI Rewrite Saved
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6B7280]">{formatDate(item.createdAt)}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleAts(item.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 bg-[#0D1321] text-[#F9FAFB] text-xs font-semibold hover:border-white/25"
                      >
                        {isExpanded ? 'Hide Details' : 'View Report'}
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteItem({
                            type: 'ats',
                            id: item.id,
                            label: item.targetRole || 'ATS Report',
                          })
                        }
                        className="p-2 rounded-xl border border-white/10 text-[#9CA3AF] hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10"
                        title="Delete ATS report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-white/10 bg-[#0D1321] p-5 space-y-5">
                      {isLoadingDetail || !detail ? (
                        <div className="flex items-center gap-2 text-sm text-[#9CA3AF]">
                          <Loader2 className="w-4 h-4 animate-spin text-[#5B5BF6]" />
                          Loading full ATS report...
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-[#9CA3AF] leading-relaxed">{detail.summary}</p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-[#111827] rounded-xl border border-white/[0.08] p-4 space-y-2">
                              <h3 className="text-xs font-semibold text-[#10B981] uppercase">
                                Strengths
                              </h3>
                              <ul className="space-y-1 text-xs text-[#9CA3AF]">
                                {(detail.strengths || []).map((s, idx) => (
                                  <li key={idx}>• {s}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/[0.08] p-4 space-y-2">
                              <h3 className="text-xs font-semibold text-[#A5B4FC] uppercase">
                                Improvements
                              </h3>
                              <ul className="space-y-1 text-xs text-[#9CA3AF]">
                                {(detail.improvements || []).map((imp, idx) => (
                                  <li key={idx}>• {imp}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/[0.08] p-4 space-y-2">
                              <h3 className="text-xs font-semibold text-amber-300 uppercase flex items-center gap-1">
                                <Tag className="w-3.5 h-3.5" />
                                Missing Keywords
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {(detail.missingKeywords || []).map((kw, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20"
                                  >
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {detail.improvementReport && (
                            <div className="bg-[#111827] rounded-xl border border-[#5B5BF6]/30 p-5 space-y-4">
                              <div className="flex items-center gap-2 text-[#A5B4FC] font-semibold text-sm">
                                <Sparkles className="w-4 h-4" />
                                <h3>Saved AI Resume Improvements</h3>
                              </div>
                              {detail.improvementReport.headlineSummary && (
                                <p className="text-xs text-[#9CA3AF] bg-[#5B5BF6]/10 rounded-lg p-3">
                                  {detail.improvementReport.headlineSummary}
                                </p>
                              )}
                              <div className="space-y-3">
                                {(detail.improvementReport.rewrittenBullets || []).map((b, idx) => (
                                  <div
                                    key={idx}
                                    className="rounded-lg border border-white/10 bg-[#0D1321] p-3 space-y-1.5 text-xs"
                                  >
                                    {b.original && (
                                      <p className="text-[#9CA3AF]">
                                        <strong className="text-[#F9FAFB]">Original:</strong>{' '}
                                        {b.original}
                                      </p>
                                    )}
                                    <p className="text-[#F9FAFB]">
                                      <strong className="text-[#10B981]">Improved:</strong>{' '}
                                      {b.improved}
                                    </p>
                                    {b.impactNote && (
                                      <p className="text-[#A5B4FC]">{b.impactNote}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="space-y-2">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                              All {detail.questions?.length || 0} Tailored Questions
                            </h3>
                            <div className="space-y-2">
                              {(detail.questions || []).map((q, idx) => (
                                <div
                                  key={q.id ?? idx}
                                  className="bg-[#111827] rounded-xl border border-white/[0.08] p-3.5 text-xs space-y-1"
                                >
                                  <div className="flex items-center justify-between text-[#6B7280]">
                                    <span>
                                      #{q.id ?? idx + 1} · {q.category}
                                    </span>
                                    <span>{q.difficulty}</span>
                                  </div>
                                  <p className="text-sm font-medium text-[#F9FAFB]">
                                    {q.question}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-[#111827] rounded-2xl border border-white/10 p-6 max-w-sm w-full shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-[#F9FAFB]">Delete saved item?</h2>
            <p className="text-sm text-[#9CA3AF]">
              Permanently delete <strong className="text-[#F9FAFB]">{confirmDeleteItem.label}</strong>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingItem}
                onClick={() => setConfirmDeleteItem(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-sm font-medium text-[#9CA3AF] hover:text-[#F9FAFB]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingItem}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingItem ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-[#111827] rounded-2xl border border-white/10 p-6 max-w-sm w-full shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-[#F9FAFB]">Delete your account?</h2>
            <p className="text-sm text-[#9CA3AF]">
              This will permanently delete your account, all saved interview reports, and all ATS &
              improvement reports.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setConfirmDeleteAccount(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-sm font-medium text-[#9CA3AF] hover:text-[#F9FAFB]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={handleDeleteAccount}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingAccount ? 'Deleting...' : 'Delete account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
