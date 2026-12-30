import React, { useEffect, useState } from 'react';
import { Briefcase, Upload, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, ProgressBar, LoadingSpinner } from '../../components/common/UI';

const CATEGORIES = ['ALL', 'APTITUDE', 'REASONING', 'VERBAL', 'TECHNICAL', 'COMPANY'];

export default function PlacementPage() {
  const toast = useToast();
  const [tab, setTab] = useState('resume');
  const [resources, setResources] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [roles, setRoles] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedRoleKey, setSelectedRoleKey] = useState('');
  const [reports, setReports] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [interviewForm, setInterviewForm] = useState({ targetRole: '', interviewType: 'TECHNICAL', notes: '' });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [resR, roleR, rsmR, repR, intR] = await Promise.all([
        api.get('/placement/resources'),
        api.get('/placement/job-roles'),
        api.get('/placement/resumes'),
        api.get('/placement/skill-gaps'),
        api.get('/placement/mock-interviews'),
      ]);
      setResources(resR.data.data || []);
      const roleList = roleR.data.data || [];
      setRoles(roleList);
      if (roleList.length && !selectedRoleKey) setSelectedRoleKey(roleList[0].roleKey);
      const rsmList = rsmR.data.data || [];
      setResumes(rsmList);
      if (rsmList.length && !selectedResumeId) setSelectedResumeId(rsmList[0].id);
      setReports(repR.data.data || []);
      setInterviews(intR.data.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const uploadResume = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await api.post('/placement/resumes/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const rsm = res.data.data;
      setResumes((prev) => [rsm, ...prev]);
      setSelectedResumeId(rsm.id);
      toast.success('Resume uploaded! Review your extracted skills below.');
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const runAnalysis = async () => {
    if (!selectedResumeId || !selectedRoleKey) {
      toast.error('Upload a resume and select a target role first.');
      return;
    }
    try {
      const res = await api.post(`/placement/resumes/${selectedResumeId}/analyze`, { roleKey: selectedRoleKey });
      setReports((prev) => [res.data.data, ...prev]);
      toast.success('Skill-gap report generated!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const scheduleInterview = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/placement/mock-interviews', {
        ...interviewForm,
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      });
      setInterviews((prev) => [res.data.data, ...prev]);
      setInterviewForm({ targetRole: '', interviewType: 'TECHNICAL', notes: '' });
      toast.success('Mock interview scheduled!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading Placement Preparation Center..." />;

  const filteredResources = category === 'ALL' ? resources : resources.filter((r) => r.category === category);
  const currentResume = resumes.find((r) => r.id === selectedResumeId);
  const latestReport = reports[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Preparation Center"
        subtitle="Aptitude, technical prep, mock interviews, and keyword-based resume skill-gap analysis."
      />

      <div className="flex gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { id: 'resume', label: 'Resume Skill-Gap Analyzer' },
          { id: 'resources', label: 'Prep Resources' },
          { id: 'interviews', label: 'Mock Interviews' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={tab === t.id ? 'ls-btn-primary py-2 text-xs' : 'ls-btn-secondary py-2 text-xs'}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'resume' && (
        <div className="space-y-6">
          <div className="ls-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Upload Resume & Compare Role Requirements</h2>
                <p className="text-xs text-slate-500">
                  Disclaimer: Keyword extraction highlights possible gaps for self-review. It does not verify actual skill mastery or guarantee placement.
                </p>
              </div>
              <label className="ls-btn-primary cursor-pointer">
                <Upload className="h-4 w-4" /> {uploading ? 'Analyzing...' : 'Upload Resume PDF'}
                <input type="file" accept=".pdf,.txt" onChange={uploadResume} className="hidden" disabled={uploading} />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="ls-label">Select Resume</label>
                <select value={selectedResumeId} onChange={(e) => setSelectedResumeId(e.target.value)} className="ls-input">
                  <option value="">— Choose uploaded resume —</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>{r.originalFilename}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="ls-label">Target Job Role</label>
                <select value={selectedRoleKey} onChange={(e) => setSelectedRoleKey(e.target.value)} className="ls-input">
                  {roles.map((r) => (
                    <option key={r.roleKey} value={r.roleKey}>{r.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button onClick={runAnalysis} className="ls-btn-primary w-full">
                  Analyze Skill Gaps
                </button>
              </div>
            </div>

            {currentResume && (
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
                <p className="mb-2 text-xs font-bold uppercase text-slate-500">Extracted Skills (Review)</p>
                <div className="flex flex-wrap gap-1.5">
                  {(currentResume.extractedSkills || []).length === 0 ? (
                    <span className="text-xs text-slate-500">No catalog keywords detected automatically.</span>
                  ) : (
                    currentResume.extractedSkills.map((sk) => <Badge key={sk} tone="brand">{sk}</Badge>)
                  )}
                </div>
              </div>
            )}
          </div>

          {latestReport && (
            <div className="ls-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">{latestReport.jobRoleTitle}</h3>
                  <p className="text-xs text-slate-500">{latestReport.disclaimer}</p>
                </div>
                <Badge tone={latestReport.matchPercentage >= 70 ? 'emerald' : 'amber'}>
                  {latestReport.matchPercentage}% Keyword Match
                </Badge>
              </div>
              <ProgressBar value={latestReport.matchPercentage} label="Role Requirement Keyword Coverage" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Matched Skills ({latestReport.matchedSkills?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(latestReport.matchedSkills || []).map((s) => <Badge key={s} tone="emerald">{s}</Badge>)}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4" /> Possible Missing Skills ({latestReport.missingSkills?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(latestReport.missingSkills || []).map((s) => <Badge key={s} tone="amber">{s}</Badge>)}
                  </div>
                </div>
              </div>
              {latestReport.recommendedChallenges?.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-bold uppercase text-slate-500">Recommended Practice Challenges</p>
                  <div className="flex flex-wrap gap-2">
                    {latestReport.recommendedChallenges.map((c) => <Badge key={c} tone="slate">{c}</Badge>)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={category === c ? 'ls-btn-primary py-1.5 px-3 text-xs' : 'ls-btn-secondary py-1.5 px-3 text-xs'}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((r) => (
              <div key={r.id} className="ls-card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge tone="brand">{r.category}</Badge>
                  <Badge tone="slate">{r.difficulty || 'ALL'}</Badge>
                </div>
                <h3 className="text-base font-bold">{r.title}</h3>
                <p className="text-xs text-slate-500">{r.description}</p>
                {r.content && <p className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800/50">{r.content}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'interviews' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={scheduleInterview} className="ls-card p-5 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2"><Calendar className="h-4 w-4" /> Schedule Mock Interview</h2>
            <div>
              <label className="ls-label">Target Role</label>
              <input
                required
                value={interviewForm.targetRole}
                onChange={(e) => setInterviewForm({ ...interviewForm, targetRole: e.target.value })}
                placeholder="e.g. Software Development Engineer"
                className="ls-input"
              />
            </div>
            <div>
              <label className="ls-label">Interview Type</label>
              <select
                value={interviewForm.interviewType}
                onChange={(e) => setInterviewForm({ ...interviewForm, interviewType: e.target.value })}
                className="ls-input"
              >
                <option value="TECHNICAL">Technical & DSA</option>
                <option value="SYSTEM_DESIGN">System Design</option>
                <option value="HR">HR & Behavioral</option>
                <option value="APTITUDE">Aptitude Screening</option>
              </select>
            </div>
            <div>
              <label className="ls-label">Focus Notes</label>
              <textarea
                rows={3}
                value={interviewForm.notes}
                onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                placeholder="Topics or projects to practice..."
                className="ls-input"
              />
            </div>
            <button type="submit" className="ls-btn-primary w-full">Schedule Practice Session</button>
          </form>

          <div className="ls-card p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2"><Briefcase className="h-4 w-4" /> My Mock Interviews</h2>
            {interviews.length === 0 ? (
              <p className="text-sm text-slate-500">No mock interviews scheduled yet.</p>
            ) : (
              interviews.map((i) => (
                <div key={i.id} className="rounded-xl border border-slate-100 p-3.5 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{i.targetRole}</span>
                    <Badge tone="brand">{i.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{i.interviewType} • {i.notes || 'Self-guided mock interview'}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
