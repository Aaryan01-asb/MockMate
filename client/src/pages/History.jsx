import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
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

  const [activeTab, setActiveTab] = useState('interviews'); // 'interviews' | 'ats'
  const [interviews, setInterviews] = useState([]);
  const [atsReports, setAtsReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Expandable ATS report cache
  const [expandedAtsId, setExpandedAtsId] = useState(null);
  const [atsDetails, setAtsDetails] = useState({});
  const [atsLoadingId, setAtsLoadingId] = useState(null);

  // Confirmations
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null); // { type: 'interview'|'ats', id, label }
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
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <HistoryIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Sign in to view your History</h1>
            <p className="text-sm text-slate-600">
              Your saved mock interview reports, ATS scores, and AI resume improvements appear here
              once you log in.
            </p>
            <Link
              to="/login?redirect=/history"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your History</h1>
            <p className="text-sm text-slate-600">
              Review past mock interviews, ATS reports, and saved resume improvements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmDeleteAccount(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-rose-700 text-xs font-medium hover:bg-rose-50 self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete my account
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1 text-sm">
          <button
            type="button"
            onClick={() => setActiveTab('interviews')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'interviews'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Video className="w-4 h-4 text-indigo-600" />
            Mock Interviews ({interviews.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ats')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'ats'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-indigo-600" />
            Resume ATS and Questions ({atsReports.length})
          </button>
        </div>

        {/* Loading skeleton */}
        {loading || authLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-20 rounded-2xl bg-slate-200" />
            <div className="h-20 rounded-2xl bg-slate-200" />
            <div className="h-20 rounded-2xl bg-slate-200" />
          </div>
        ) : activeTab === 'interviews' ? (
          interviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <Video className="w-8 h-8 text-slate-400 mx-auto" />
              <h2 className="text-base font-semibold text-slate-900">No saved interviews yet</h2>
              <p className="text-sm text-slate-500">
                Complete a mock interview while signed in to see your reports here.
              </p>
              <Link
                to="/setup"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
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
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {item.setup?.category || 'Mock Interview'}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium border border-indigo-100">
                        Readiness: {item.report?.overall ?? 0}/100
                      </span>
                      <span className="text-xs text-slate-500">
                        Confidence: {item.report?.confidenceScore ?? 0}/100
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{formatDate(item.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/report/${item.sessionId}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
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
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50"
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
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-slate-400 mx-auto" />
            <h2 className="text-base font-semibold text-slate-900">No saved ATS reports yet</h2>
            <p className="text-sm text-slate-500">
              Run a Resume ATS & 20 Questions check while signed in to save it here.
            </p>
            <Link
              to="/resume-ats"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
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
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {item.targetRole || 'General Role'}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                          ATS: {item.atsScore}/100 · {item.verdict}
                        </span>
                        {item.hasImprovementReport && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200">
                            <Sparkles className="w-3 h-3" />
                            AI Rewrite Saved
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{formatDate(item.createdAt)}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleAts(item.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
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
                        className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                        title="Delete ATS report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-slate-50/60 p-5 space-y-5">
                      {isLoadingDetail || !detail ? (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                          Loading full ATS report...
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-slate-700 leading-relaxed">{detail.summary}</p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                              <h3 className="text-xs font-semibold text-emerald-700 uppercase">
                                Strengths
                              </h3>
                              <ul className="space-y-1 text-xs text-slate-700">
                                {(detail.strengths || []).map((s, idx) => (
                                  <li key={idx}>• {s}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                              <h3 className="text-xs font-semibold text-indigo-700 uppercase">
                                Improvements
                              </h3>
                              <ul className="space-y-1 text-xs text-slate-700">
                                {(detail.improvements || []).map((imp, idx) => (
                                  <li key={idx}>• {imp}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                              <h3 className="text-xs font-semibold text-amber-700 uppercase flex items-center gap-1">
                                <Tag className="w-3.5 h-3.5" />
                                Missing Keywords
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {(detail.missingKeywords || []).map((kw, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 rounded-full text-xs bg-amber-50 text-amber-800 border border-amber-200"
                                  >
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Saved Improve my resume report */}
                          {detail.improvementReport && (
                            <div className="bg-white rounded-xl border border-indigo-200 p-5 space-y-4">
                              <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
                                <Sparkles className="w-4 h-4" />
                                <h3>Saved AI Resume Improvements</h3>
                              </div>
                              {detail.improvementReport.headlineSummary && (
                                <p className="text-xs text-slate-700 bg-indigo-50/50 rounded-lg p-3">
                                  {detail.improvementReport.headlineSummary}
                                </p>
                              )}
                              <div className="space-y-3">
                                {(detail.improvementReport.rewrittenBullets || []).map((b, idx) => (
                                  <div
                                    key={idx}
                                    className="rounded-lg border border-slate-200 p-3 space-y-1.5 text-xs"
                                  >
                                    {b.original && (
                                      <p className="text-slate-500">
                                        <strong>Original:</strong> {b.original}
                                      </p>
                                    )}
                                    <p className="text-slate-900">
                                      <strong className="text-emerald-700">Improved:</strong>{' '}
                                      {b.improved}
                                    </p>
                                    {b.impactNote && (
                                      <p className="text-indigo-600">{b.impactNote}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* All 20 questions */}
                          <div className="space-y-2">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                              All {detail.questions?.length || 0} Tailored Questions
                            </h3>
                            <div className="space-y-2">
                              {(detail.questions || []).map((q, idx) => (
                                <div
                                  key={q.id ?? idx}
                                  className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs space-y-1"
                                >
                                  <div className="flex items-center justify-between text-slate-500">
                                    <span>
                                      #{q.id ?? idx + 1} · {q.category}
                                    </span>
                                    <span>{q.difficulty}</span>
                                  </div>
                                  <p className="text-sm font-medium text-slate-900">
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

      {/* Delete Item Confirmation */}
      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Delete saved item?</h2>
            <p className="text-sm text-slate-600">
              Permanently delete <strong>{confirmDeleteItem.label}</strong>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingItem}
                onClick={() => setConfirmDeleteItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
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

      {/* Delete Account Confirmation */}
      {confirmDeleteAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Delete your account?</h2>
            <p className="text-sm text-slate-600">
              This will permanently delete your account, all saved interview reports, and all ATS &
              improvement reports.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setConfirmDeleteAccount(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
