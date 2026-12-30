import React, { useEffect, useState } from 'react';
import { Upload, FileText, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function NotesSummarizerPage() {
  const [docs, setDocs] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [selectedSummary, setSelectedSummary] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    try {
      const [dRes, sRes] = await Promise.all([api.get('/ai/documents'), api.get('/ai/summaries')]);
      setDocs(dRes.data.data || []);
      const sList = sRes.data.data || [];
      setSummaries(sList);
      if (!selectedSummary && sList.length > 0) setSelectedSummary(sList[0]);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      await api.post('/ai/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Uploaded! Extracting text and generating summary...');
      setTimeout(load, 1800);
      setTimeout(load, 4000);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const regenerateQuestions = async (docId) => {
    try {
      const res = await api.post(`/ai/documents/${docId}/generate-questions`);
      setSelectedSummary((prev) => ({ ...prev, practiceQuestions: res.data.data }));
      toast.success('Practice questions updated!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading your notes..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Notes Summarizer"
        subtitle="Upload PDF or text study notes to extract summaries, key points, definitions, and practice questions."
        action={
          <div className="flex gap-2">
            <button onClick={load} className="ls-btn-secondary">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <label className="ls-btn-primary cursor-pointer">
              <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload PDF Notes'}
              <input type="file" accept=".pdf,.txt,.md" onChange={handleUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="ls-card p-4 lg:col-span-1 space-y-2">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Uploaded Documents</h2>
          {docs.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No notes uploaded yet.</p>
          ) : (
            docs.map((doc) => {
              const summary = summaries.find((s) => s.documentId === doc.id);
              return (
                <button
                  key={doc.id}
                  onClick={() => summary && setSelectedSummary(summary)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    selectedSummary?.documentId === doc.id
                      ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10'
                      : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-brand-600" />
                      <span className="truncate text-sm font-semibold">{doc.originalFilename}</span>
                    </div>
                    <Badge tone={doc.status === 'COMPLETED' ? 'emerald' : doc.status === 'FAILED' ? 'rose' : 'amber'}>
                      {doc.status}
                    </Badge>
                  </div>
                  {doc.errorMessage && (
                    <p className="mt-1.5 flex items-start gap-1 text-xs text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" /> {doc.errorMessage}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="ls-card p-6 lg:col-span-2">
          {!selectedSummary ? (
            <div className="py-16 text-center text-slate-500">
              <Sparkles className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Upload a PDF note or select a completed document to view its summary.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedSummary.originalFilename}</h2>
                  <p className="text-xs text-slate-500">{selectedSummary.verificationNotice}</p>
                </div>
                <Badge tone="brand">{selectedSummary.providerUsed}</Badge>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Concise Summary</h3>
                <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed dark:bg-slate-800/50">
                  {selectedSummary.summary}
                </p>
              </div>

              {selectedSummary.keyPoints?.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Important Points</h3>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                    {selectedSummary.keyPoints.map((kp, i) => <li key={i}>{kp}</li>)}
                  </ul>
                </div>
              )}

              {selectedSummary.definitions?.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Key Definitions</h3>
                  <ul className="space-y-2 text-sm">
                    {selectedSummary.definitions.map((d, i) => (
                      <li key={i} className="rounded-xl bg-brand-50/50 px-3.5 py-2 dark:bg-brand-950/30">{d}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Practice Questions</h3>
                  <button onClick={() => regenerateQuestions(selectedSummary.documentId)} className="ls-btn-secondary py-1 px-2.5 text-xs">
                    Regenerate
                  </button>
                </div>
                <div className="space-y-2.5">
                  {(selectedSummary.practiceQuestions || []).map((pq, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                      <p className="text-sm font-semibold">Q{i + 1}. {pq.question}</p>
                      <p className="mt-1 text-xs text-slate-500">Suggested answer: {pq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
