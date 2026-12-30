import React, { useEffect, useState } from 'react';
import { BadgeCheck, Search, ShieldAlert, Plus, RotateCcw, X } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  PageHeader, Badge, Modal, LoadingSpinner, EmptyState,
} from '../../components/common/UI';
import { SearchInput, Pagination, ErrorState } from '../../components/admin/AdminQuery';

const emptyIssue = { studentId: '', courseId: '', batchId: '', issueReason: '' };

export default function AdminCertificatesPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);

  const [issueOpen, setIssueOpen] = useState(false);
  const [issueForm, setIssueForm] = useState(emptyIssue);
  const [issuing, setIssuing] = useState(false);

  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revoking, setRevoking] = useState(false);

  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyNumber, setVerifyNumber] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const toast = useToast();

  const cleanParams = (params) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

  const load = async (pageOverride = page, overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/certificates', {
        params: cleanParams({
          page: pageOverride,
          size,
          q: overrides.q !== undefined ? overrides.q : (q || undefined),
          status: overrides.status !== undefined ? overrides.status : (status || undefined),
          courseId: overrides.courseId !== undefined ? overrides.courseId : (courseId || undefined),
        }),
      });
      const data = res.data?.data;
      setItems(data?.items || []);
      setTotal(data?.totalElements || 0);
      setPage(data?.page ?? pageOverride);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const loadMeta = async () => {
    try {
      const [studentRes, courseRes, batchRes] = await Promise.all([
        api.get('/admin/users', { params: { role: 'STUDENT', page: 0, size: 100 } }),
        api.get('/courses', { params: { size: 100 } }),
        api.get('/admin/batches', { params: { page: 0, size: 100 } }),
      ]);
      const studentData = studentRes.data?.data;
      const courseData = courseRes.data?.data;
      const batchData = batchRes.data?.data;
      setStudents(studentData?.items || []);
      setCourses(Array.isArray(courseData) ? courseData : courseData?.items || []);
      setBatches(batchData?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  useEffect(() => { load(); loadMeta(); }, []);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    load(0, { q });
  };

  const changeStatusFilter = (next) => {
    setStatus(next);
    setPage(0);
    load(0, { status: next });
  };

  const changeCourseFilter = (next) => {
    setCourseId(next);
    setPage(0);
    load(0, { courseId: next });
  };

  const openIssue = () => {
    setIssueForm(emptyIssue);
    setIssueOpen(true);
  };

  const issue = async (event) => {
    event.preventDefault();
    setIssuing(true);
    try {
      await api.post('/admin/certificates', issueForm);
      toast.success('Certificate issued');
      setIssueOpen(false);
      setIssueForm(emptyIssue);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setIssuing(false);
    }
  };

  const openRevoke = (item) => {
    setRevokeTarget(item);
    setRevokeReason('');
  };

  const confirmRevoke = async (event) => {
    event.preventDefault();
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await api.patch(`/admin/certificates/${revokeTarget.id}/revoke`, { reason: revokeReason || 'Revoked by admin' });
      toast.success('Certificate revoked');
      setRevokeTarget(null);
      setRevokeReason('');
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setRevoking(false);
    }
  };

  const restore = async (item) => {
    try {
      await api.patch(`/admin/certificates/${item.id}/restore`);
      toast.success('Certificate restored');
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const openVerify = (item) => {
    setVerifyOpen(true);
    setVerifyNumber(item.certificateNumber || '');
    setVerifyResult(null);
  };

  const runVerify = async (event) => {
    event.preventDefault();
    if (!verifyNumber.trim()) return;
    setVerifying(true);
    try {
      const res = await api.get(`/admin/certificates/verify/${encodeURIComponent(verifyNumber.trim())}`);
      setVerifyResult(res.data?.data);
    } catch (err) {
      setVerifyResult({ found: false, message: extractError(err) });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificate Management"
        subtitle="Issue course certificates, verify certificate numbers, and revoke or restore records when required."
        action={<button type="button" onClick={openIssue} className="ls-btn-primary"><Plus className="h-4 w-4" /> Issue Certificate</button>}
      />

      <form onSubmit={applySearch} className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search certificate number, student or course..." />
        <select value={status} onChange={(event) => changeStatusFilter(event.target.value)} className="ls-input w-44" aria-label="Filter by certificate status">
          <option value="">All statuses</option>
          <option value="VERIFIED">Verified</option>
          <option value="REVOKED">Revoked</option>
        </select>
        <select value={courseId} onChange={(event) => changeCourseFilter(event.target.value)} className="ls-input min-w-56" aria-label="Filter by course">
          <option value="">All courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button type="submit" className="ls-btn-primary">Search</button>
          <button type="button" className="ls-btn-secondary" onClick={() => { setQ(''); setStatus(''); setCourseId(''); setPage(0); load(0, { q: '', status: '', courseId: '' }); }}>
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading certificates..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={BadgeCheck}
          title="No certificates found"
          description={q || status || courseId ? 'Try a different search or filter.' : 'Issue a certificate to get started.'}
          action={<button type="button" onClick={openIssue} className="ls-btn-primary"><Plus className="h-4 w-4" /> Issue Certificate</button>}
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-5 py-3">Certificate</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Course / batch</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Issued</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                          <BadgeCheck className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{item.certificateNumber}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{item.issueReason || 'Course completion'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-100">{item.studentName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.studentEmail}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-700 dark:text-slate-200">{item.courseTitle || '—'}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.batchName || 'No batch'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={item.status === 'VERIFIED' ? 'emerald' : 'rose'}>
                        {item.status === 'VERIFIED' ? 'Verified' : 'Revoked'}
                      </Badge>
                      {item.revokedReason && <p className="mt-1 max-w-[220px] text-xs text-rose-600 dark:text-rose-400">{item.revokedReason}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.issuedAt ? new Date(item.issuedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openVerify(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">Verify</button>
                        {item.status === 'VERIFIED' ? (
                          <button type="button" onClick={() => openRevoke(item)} className="ls-btn-secondary px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400">
                            <ShieldAlert className="h-3.5 w-3.5" /> Revoke
                          </button>
                        ) : (
                          <button type="button" onClick={() => restore(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                            <RotateCcw className="h-3.5 w-3.5" /> Restore
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={total} onPageChange={(next) => { setPage(next); load(next); }} />
        </div>
      )}

      <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title="Issue Certificate">
        <form onSubmit={issue} className="space-y-3.5">
          <div>
            <label className="ls-label">Student *</label>
            <select required value={issueForm.studentId} onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })} className="ls-input">
              <option value="">Select student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>{student.fullName} — {student.email}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="ls-label">Course *</label>
            <select required value={issueForm.courseId} onChange={(e) => setIssueForm({ ...issueForm, courseId: e.target.value })} className="ls-input">
              <option value="">Select course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>{course.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="ls-label">Batch (optional)</label>
            <select value={issueForm.batchId} onChange={(e) => setIssueForm({ ...issueForm, batchId: e.target.value })} className="ls-input">
              <option value="">No batch</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>{batch.name} — {batch.code}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="ls-label">Issue reason</label>
            <textarea rows={2} value={issueForm.issueReason} onChange={(e) => setIssueForm({ ...issueForm, issueReason: e.target.value })} className="ls-input" placeholder="Course completion, exam success..." />
          </div>
          <button type="submit" disabled={issuing} className="ls-btn-primary w-full py-3">
            {issuing ? 'Issuing...' : 'Issue Certificate'}
          </button>
        </form>
      </Modal>

      <Modal open={Boolean(revokeTarget)} onClose={() => setRevokeTarget(null)} title="Revoke Certificate">
        <form onSubmit={confirmRevoke} className="space-y-3.5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Revoke <span className="font-semibold">{revokeTarget?.certificateNumber}</span> for {revokeTarget?.studentName}?
            This notifies the student and keeps an audit trail.
          </p>
          <div>
            <label className="ls-label">Reason *</label>
            <textarea required rows={3} value={revokeReason} onChange={(e) => setRevokeReason(e.target.value)} className="ls-input" placeholder="Explain why this certificate is being revoked" />
          </div>
          <div className="flex gap-2">
            <button type="button" className="ls-btn-secondary flex-1" onClick={() => setRevokeTarget(null)}>Cancel</button>
            <button type="submit" disabled={revoking} className="ls-btn-primary flex-1 bg-rose-600 hover:bg-rose-700">
              {revoking ? 'Revoking...' : 'Revoke Certificate'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="Verify Certificate">
        <form onSubmit={runVerify} className="space-y-3.5">
          <div>
            <label className="ls-label">Certificate number</label>
            <input value={verifyNumber} onChange={(e) => setVerifyNumber(e.target.value)} className="ls-input" placeholder="LS-2026-XXXXXX" />
          </div>
          <button type="submit" disabled={verifying} className="ls-btn-primary w-full py-3">
            {verifying ? 'Checking...' : 'Verify Certificate'}
          </button>
        </form>
        {verifyResult && (
          <div className="mt-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
            {verifyResult.found ? (
              <>
                <div className="flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 text-emerald-600" />
                  <p className="font-semibold text-slate-900 dark:text-white">Valid certificate</p>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Student</span><span className="text-slate-800 dark:text-slate-100">{verifyResult.certificate?.studentName}</span>
                  <span>Course</span><span className="text-slate-800 dark:text-slate-100">{verifyResult.certificate?.courseTitle}</span>
                  <span>Status</span><span className="text-slate-800 dark:text-slate-100">{verifyResult.certificate?.status}</span>
                  <span>Issued</span><span className="text-slate-800 dark:text-slate-100">{verifyResult.certificate?.issuedAt ? new Date(verifyResult.certificate.issuedAt).toLocaleDateString() : '—'}</span>
                </div>
                {verifyResult.certificate?.revokedReason && (
                  <p className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{verifyResult.certificate.revokedReason}</p>
                )}
              </>
            ) : (
              <p className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <ShieldAlert className="h-5 w-5" /> No certificate found for that number.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
