import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Database,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatCAD } from '../../shared/brand';
import type { QuestionType } from '../../shared/types';
import { EASE_EDITORIAL, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

interface AdminOverviewResp {
  kpis: {
    totalStudents: number;
    paidOrders: number;
    grossRevenueCents: number;
    completedAttempts: number;
    platformAvgScorePct: number;
  };
  exams: Array<{
    id: string;
    slug: string;
    title: string;
    short_title: string;
    agency: string;
    price_cents: number;
    access_days: number;
    pass_threshold_pct: number;
    published_version: number;
    is_published: number;
    section_count: number;
    question_count: number;
  }>;
  recentOrders: Array<{
    id: string;
    student_email: string;
    package_type: string;
    exam_title: string | null;
    amount_cents: number;
    tax_cents: number;
    status: string;
    created_at: string;
  }>;
}

interface AdminQuestionsResp {
  sections: Array<{
    id: string;
    title: string;
    competency_key: string;
    section_type: string;
  }>;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  questions: Array<{
    id: string;
    section_id: string;
    question_type: QuestionType;
    competency_tag: string;
    sub_skill_tag: string;
    prompt: string;
    correct_answer: string;
    explanation: string;
    target_seconds: number;
  }>;
}

export function AdminPage() {
  const { user, state } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState<AdminOverviewResp | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string>('exam_oacp_sspo');
  const [qData, setQData] = useState<AdminQuestionsResp | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterSectionId, setFilterSectionId] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  // Inline Exam Settings Editor
  const [editPriceDollars, setEditPriceDollars] = useState<number>(49);
  const [editAccessDays, setEditAccessDays] = useState<number>(180);
  const [editPassPct, setEditPassPct] = useState<number>(70);
  const [savingExam, setSavingExam] = useState(false);

  // Bulk JSON Question Importer
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkJson, setBulkJson] = useState('');
  const [importingBulk, setImportingBulk] = useState(false);

  // New Question Form State
  const [sectionId, setSectionId] = useState('');
  const [questionType, setQuestionType] = useState<QuestionType>('mcq');
  const [competencyTag, setCompetencyTag] = useState('');
  const [subSkillTag, setSubSkillTag] = useState('Custom Drill');
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [targetSeconds, setTargetSeconds] = useState(35);
  const [creating, setCreating] = useState(false);

  const loadOverview = useCallback(async () => {
    const res = await apiRequest<AdminOverviewResp>('/api/admin/overview');
    setOverview(res);
  }, []);

  const loadQuestions = useCallback(
    async (examId: string, pageNum = 1, q = '', secFilter = '') => {
      const params = new URLSearchParams({
        page: String(pageNum),
        limit: '50',
      });
      if (q.trim()) params.set('q', q.trim());
      if (secFilter) params.set('sectionId', secFilter);

      const res = await apiRequest<AdminQuestionsResp>(
        `/api/admin/exams/${encodeURIComponent(examId)}/questions?${params.toString()}`
      );
      setQData(res);
      if (res.sections[0] && !sectionId) {
        setSectionId(res.sections[0].id);
        setCompetencyTag(res.sections[0].competency_key);
      }
    },
    [sectionId]
  );

  // 300ms debounced search for server-side filtering across 5,000+ questions
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  // Reset pagination & filters when switching exams
  useEffect(() => {
    setPage(1);
    setFilterSectionId('');
    setSectionId('');
  }, [selectedExamId]);

  useEffect(() => {
    if (state.status === 'guest') {
      navigate('/login?next=/admin');
      return;
    }
    if (state.status === 'authenticated' && user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    if (state.status === 'authenticated') {
      void loadOverview();
    }
  }, [loadOverview, navigate, state.status, user?.role]);

  useEffect(() => {
    if (state.status === 'authenticated' && user?.role === 'admin' && selectedExamId) {
      void loadQuestions(selectedExamId, page, debouncedSearch, filterSectionId);
      const activeEx = overview?.exams.find((e) => e.id === selectedExamId);
      if (activeEx) {
        setEditPriceDollars(Math.round(activeEx.price_cents / 100));
        setEditAccessDays(activeEx.access_days);
        setEditPassPct(activeEx.pass_threshold_pct);
      }
    }
  }, [debouncedSearch, filterSectionId, loadQuestions, overview?.exams, page, selectedExamId, state.status, user?.role]);

  async function handleSaveExamSettings(e: React.FormEvent) {
    e.preventDefault();
    if (savingExam) return;
    setSavingExam(true);
    setToast(null);
    try {
      const res = await apiRequest<{ publishedVersion: number }>(
        `/api/admin/exams/${encodeURIComponent(selectedExamId)}`,
        {
          method: 'PATCH',
          body: {
            priceCents: Math.round(editPriceDollars * 100),
            accessDays: editAccessDays,
            passThresholdPct: editPassPct,
          },
        }
      );
      setToast(`Updated exam pricing/cutoff and republished KV cache (v${res.publishedVersion}).`);
      await loadOverview();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Exam update failed.');
    } finally {
      setSavingExam(false);
    }
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    if (importingBulk || !sectionId) return;
    setImportingBulk(true);
    setToast(null);
    try {
      const parsed = JSON.parse(bulkJson);
      const questionsArr = Array.isArray(parsed) ? parsed : parsed?.questions;
      if (!Array.isArray(questionsArr) || questionsArr.length === 0) {
        throw new Error('Provide a non-empty JSON array of question objects.');
      }
      const res = await apiRequest<{ importedCount: number; publishedVersion: number }>(
        '/api/admin/questions/bulk',
        {
          method: 'POST',
          body: { examId: selectedExamId, sectionId, questions: questionsArr },
        }
      );
      setToast(`Bulk imported ${res.importedCount} questions atomically and republished KV cache (v${res.publishedVersion}).`);
      setBulkJson('');
      setBulkMode(false);
      await Promise.all([loadQuestions(selectedExamId, page, debouncedSearch, filterSectionId), loadOverview()]);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Bulk JSON import failed.');
    } finally {
      setImportingBulk(false);
    }
  }

  async function handlePublishKv(examId: string) {
    setPublishing(true);
    try {
      const res = await apiRequest<{ slug: string; publishedVersion: number; cachedQuestions: number }>(
        `/api/admin/exams/${encodeURIComponent(examId)}/publish-cache`,
        { method: 'POST' }
      );
      setToast(
        `Published ${res.slug} v${res.publishedVersion} to Cloudflare KV Edge Cache (${res.cachedQuestions} questions).`
      );
      await loadOverview();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'KV publish failed.');
    } finally {
      setPublishing(false);
    }
  }

  async function handleCreateQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (creating || !sectionId) return;
    setCreating(true);
    setToast(null);
    try {
      const options =
        questionType === 'yes_no'
          ? [
              { id: 'YES', label: 'Yes — Spelled Correctly' },
              { id: 'NO', label: 'No — Misspelled' },
            ]
          : [
              { id: 'A', label: optA },
              { id: 'B', label: optB },
              { id: 'C', label: optC },
              { id: 'D', label: optD },
            ].filter((o) => o.label.trim().length > 0);

      const res = await apiRequest<{ id: string; publishedVersion: number }>('/api/admin/questions', {
        method: 'POST',
        body: {
          examId: selectedExamId,
          sectionId,
          questionType,
          competencyTag: competencyTag || 'General',
          subSkillTag: subSkillTag || 'Custom',
          prompt,
          options,
          correctAnswer,
          explanation,
          targetSeconds,
        },
      });
      setToast(`Question ${res.id} added and KV cache updated to v${res.publishedVersion}.`);
      setPrompt('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanation('');
      await Promise.all([loadQuestions(selectedExamId, page, debouncedSearch, filterSectionId), loadOverview()]);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to create question.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteQuestion(qId: string) {
    try {
      await apiRequest(`/api/admin/questions/${encodeURIComponent(qId)}`, { method: 'DELETE' });
      setToast('Question removed and KV edge pack republished.');
      await Promise.all([loadQuestions(selectedExamId, page, debouncedSearch, filterSectionId), loadOverview()]);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  if (!overview) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const filteredQuestions = qData?.questions ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#0C192C]/10">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B4232C]">
            <ShieldCheck className="w-4 h-4" /> Administrator Console
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0C192C] mt-1">
            Question Bank CMS &amp; Edge Cache Manager
          </h1>
        </div>
        <button
          type="button"
          disabled={publishing}
          onClick={() => void handlePublishKv(selectedExamId)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-xs font-medium cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${publishing ? 'animate-spin' : ''}`} />
          Publish Active Exam to KV Edge Cache
        </button>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            className="rounded-md bg-emerald-50 border border-emerald-300 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-950 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Executive KPIs */}
      <StaggerGroup immediate stagger={0.06} className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {[
          { label: 'Students', value: String(overview.kpis.totalStudents) },
          { label: 'Paid Orders', value: String(overview.kpis.paidOrders) },
          { label: 'Gross Revenue', value: formatCAD(overview.kpis.grossRevenueCents) },
          { label: 'Attempts Graded', value: String(overview.kpis.completedAttempts) },
          { label: 'Avg Score', value: `${overview.kpis.platformAvgScorePct}%` },
        ].map((k) => (
          <StaggerItem key={k.label} distance={14} className="civic-card rounded-lg p-4">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              {k.label}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#0C192C] mt-1 tabular-nums">{k.value}</p>
          </StaggerItem>
        ))}
      </StaggerGroup>

      {/* Exam Switcher Bar */}
      <section className="civic-card rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-[#0C192C] text-sm">
          <Database className="w-4 h-4 text-[#B4232C]" />
          Select Exam Bank to Manage (D1 + Cloudflare KV Versioned)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {overview.exams.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedExamId(ex.id)}
              className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                selectedExamId === ex.id
                  ? 'border-[#0C192C] bg-[#0C192C] text-white'
                  : 'border-[#0C192C]/14 bg-[#F7F6F2] hover:border-[#0C192C]/35 text-[#0C192C]'
              }`}
            >
              <span className="text-sm font-semibold block">{ex.short_title}</span>
              <span className={`font-mono text-[11px] block mt-0.5 ${selectedExamId === ex.id ? 'text-slate-300' : 'text-slate-600'}`}>
                {ex.question_count} Qs · {formatCAD(ex.price_cents)} · KV v{ex.published_version}
              </span>
            </button>
          ))}
        </div>

        {/* Inline Exam Settings Bar (Price CAD, Access Days, Pass Cutoff) */}
        <form
          onSubmit={handleSaveExamSettings}
          className="pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 items-end text-xs"
        >
          <div>
            <label htmlFor="ex-price" className="block font-semibold text-slate-700 mb-1">
              Price (CAD $)
            </label>
            <input
              id="ex-price"
              type="number"
              min={0}
              max={999}
              value={editPriceDollars}
              onChange={(e) => setEditPriceDollars(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="ex-days" className="block font-semibold text-slate-700 mb-1">
              Access Days
            </label>
            <input
              id="ex-days"
              type="number"
              min={7}
              max={730}
              value={editAccessDays}
              onChange={(e) => setEditAccessDays(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="ex-pass" className="block font-semibold text-slate-700 mb-1">
              Pass Cutoff (%)
            </label>
            <input
              id="ex-pass"
              type="number"
              min={10}
              max={100}
              value={editPassPct}
              onChange={(e) => setEditPassPct(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-bold text-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={savingExam}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-[#0B1628] hover:bg-slate-800 disabled:opacity-60 text-white font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savingExam ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </section>

      {/* Main Split: Question List + Create New Question Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Existing Questions */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Active Questions ({(qData?.pagination?.total ?? filteredQuestions.length).toLocaleString()})
              </h2>
              {qData?.pagination && (
                <p className="text-[11px] font-mono text-slate-500">
                  Page {qData.pagination.page} of {qData.pagination.totalPages} · Showing {filteredQuestions.length} items
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by section"
                value={filterSectionId}
                onChange={(e) => {
                  setFilterSectionId(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-slate-50 text-slate-800 max-w-[200px]"
              >
                <option value="">All sections</option>
                {(qData?.sections ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search bank (prompt, tag)..."
                  className="pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs w-full sm:w-56"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredQuestions.map((q) => (
              <div key={q.id} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      {q.question_type}
                    </span>
                    <span className="font-semibold text-slate-700">{q.competency_tag}</span>
                    <span className="text-emerald-800 font-mono font-bold">Ans: {q.correct_answer}</span>
                    <span className="text-slate-500">({q.target_seconds}s)</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete question"
                    onClick={() => void handleDeleteQuestion(q.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-900 line-clamp-2">{q.prompt}</p>
              </div>
            ))}
          </div>

          {qData?.pagination && qData.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-xs">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                ← Previous 50
              </button>
              <span className="font-mono text-slate-600">
                Page {qData.pagination.page} / {qData.pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= qData.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                Next 50 →
              </button>
            </div>
          )}
        </section>

        {/* Add Question / Bulk JSON Importer Panel */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-extrabold text-slate-900 text-base">
              {bulkMode ? <Upload className="w-5 h-5 text-[#B91C1C]" /> : <Plus className="w-5 h-5 text-[#B91C1C]" />}
              {bulkMode ? 'Bulk JSON Importer' : 'Add Calibrated Question'}
            </div>
            <button
              type="button"
              onClick={() => setBulkMode((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-800 cursor-pointer"
            >
              {bulkMode ? 'Single Form' : 'Bulk JSON'}
            </button>
          </div>

          {bulkMode ? (
            <form onSubmit={handleBulkImport} className="space-y-3 text-xs">
              <div>
                <label htmlFor="bulk-section" className="block font-semibold text-slate-700 mb-1">
                  Target Section
                </label>
                <select
                  id="bulk-section"
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-slate-50 text-slate-900"
                >
                  {(qData?.sections ?? []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between">
                <label htmlFor="bulk-json" className="font-semibold text-slate-700">
                  JSON Array (1–100 Questions)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setBulkJson(
                      JSON.stringify(
                        [
                          {
                            questionType: 'yes_no',
                            competencyTag: competencyTag || 'Spelling',
                            subSkillTag: 'Bulk Sample',
                            prompt: 'Is "JURISDICTION" spelled correctly?',
                            options: [
                              { id: 'YES', label: 'Yes — Spelled Correctly' },
                              { id: 'NO', label: 'No — Misspelled' },
                            ],
                            correctAnswer: 'YES',
                            explanation: 'Jurisdiction is spelled accurately.',
                            targetSeconds: 12,
                          },
                        ],
                        null,
                        2
                      )
                    )
                  }
                  className="underline text-[#B91C1C] font-semibold cursor-pointer"
                >
                  Load Sample JSON
                </button>
              </div>
              <textarea
                id="bulk-json"
                required
                rows={11}
                value={bulkJson}
                onChange={(e) => setBulkJson(e.target.value)}
                placeholder='[{"questionType":"mcq","competencyTag":"Spelling","prompt":"...","options":[...],"correctAnswer":"A","explanation":"..."}]'
                className="w-full rounded-lg border border-slate-300 p-2.5 font-mono text-[11px] text-slate-900"
              />
              <button
                type="submit"
                disabled={importingBulk}
                className="w-full py-2.5 rounded-xl bg-[#B91C1C] hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer"
              >
                {importingBulk ? 'Importing & Republishing KV...' : 'Import Batch & Republish KV'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreateQuestion} className="space-y-3 text-xs">
            <div>
              <label htmlFor="q-section" className="block font-semibold text-slate-700 mb-1">
                Target Section
              </label>
              <select
                id="q-section"
                value={sectionId}
                onChange={(e) => {
                  setSectionId(e.target.value);
                  const sec = qData?.sections.find((s) => s.id === e.target.value);
                  if (sec) setCompetencyTag(sec.competency_key);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-slate-50 text-slate-900"
              >
                {(qData?.sections ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="q-type" className="block font-semibold text-slate-700 mb-1">
                  Engine Type
                </label>
                <select
                  id="q-type"
                  value={questionType}
                  onChange={(e) => {
                    const next = e.target.value as QuestionType;
                    setQuestionType(next);
                    setCorrectAnswer(next === 'yes_no' ? 'YES' : 'A');
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-slate-50"
                >
                  <option value="mcq">Standard MCQ (A–D)</option>
                  <option value="yes_no">Rapid Yes/No (Spelling)</option>
                  <option value="sjt">Situational Judgment</option>
                  <option value="memory_recall">Memory Recall MCQ</option>
                  <option value="editing_mcq">Report Editing MCQ</option>
                </select>
              </div>

              <div>
                <label htmlFor="q-sec-target" className="block font-semibold text-slate-700 mb-1">
                  Target Pace (sec)
                </label>
                <input
                  id="q-sec-target"
                  type="number"
                  min={10}
                  max={180}
                  value={targetSeconds}
                  onChange={(e) => setTargetSeconds(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="q-comp" className="block font-semibold text-slate-700 mb-1">
                  Competency Tag
                </label>
                <input
                  id="q-comp"
                  required
                  value={competencyTag}
                  onChange={(e) => setCompetencyTag(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="q-sub" className="block font-semibold text-slate-700 mb-1">
                  Sub-Skill Tag
                </label>
                <input
                  id="q-sub"
                  required
                  value={subSkillTag}
                  onChange={(e) => setSubSkillTag(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label htmlFor="q-prompt" className="block font-semibold text-slate-700 mb-1">
                Question Prompt
              </label>
              <textarea
                id="q-prompt"
                required
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Write the exact scenario or question stem..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>

            {questionType !== 'yes_no' && (
              <div className="space-y-2">
                <input
                  required
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  placeholder="Option A"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  required
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  placeholder="Option B"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                  placeholder="Option C"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  value={optD}
                  onChange={(e) => setOptD(e.target.value)}
                  placeholder="Option D"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            )}

            <div>
              <label htmlFor="q-correct" className="block font-semibold text-slate-700 mb-1">
                Correct Option Key
              </label>
              <select
                id="q-correct"
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-slate-50 font-mono font-bold"
              >
                {questionType === 'yes_no' ? (
                  <>
                    <option value="YES">YES</option>
                    <option value="NO">NO</option>
                  </>
                ) : (
                  <>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label htmlFor="q-exp" className="block font-semibold text-slate-700 mb-1">
                Official Explanation &amp; Rationale
              </label>
              <textarea
                id="q-exp"
                required
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explain clearly why the correct answer wins..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-xl bg-[#B91C1C] hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer"
            >
              {creating ? 'Saving & Updating KV Cache...' : 'Save Question & Republish KV'}
            </button>
          </form>
          )}
        </section>
      </div>

      {/* Recent Paid Orders Ledger */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">Recent Order Ledger (CAD)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="py-2 pr-4">Order ID</th>
                <th className="py-2 pr-4">Applicant</th>
                <th className="py-2 pr-4">Package</th>
                <th className="py-2 pr-4">Subtotal + Tax</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentOrders.map((ord) => (
                <tr key={ord.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">{ord.id}</td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">{ord.student_email}</td>
                  <td className="py-2.5 pr-4 text-slate-700">
                    {ord.package_type === 'bundle_all' ? 'All-Canada 5-Exam Pass' : ord.exam_title || 'Single Exam'}
                  </td>
                  <td className="py-2.5 pr-4 font-mono tabular-nums">
                    {formatCAD(ord.amount_cents)} + {formatCAD(ord.tax_cents)}
                  </td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold uppercase">
                      {ord.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
