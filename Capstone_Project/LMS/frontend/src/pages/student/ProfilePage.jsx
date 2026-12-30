import React, { useEffect, useState } from 'react';
import { Save, Shield } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, LoadingSpinner } from '../../components/common/UI';

export default function ProfilePage() {
  const { highContrast, toggleHighContrast, fontScale, setFontScale } = useTheme();
  const toast = useToast();
  const [form, setForm] = useState({ fullName: '', department: '', bio: '', institution: '', targetRole: '', githubUrl: '', linkedinUrl: '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/me')
      .then((res) => {
        const d = res.data.data;
        setForm({
          fullName: d.fullName || '',
          department: d.department || '',
          bio: d.profile?.bio || '',
          institution: d.profile?.institution || '',
          targetRole: d.profile?.targetRole || '',
          githubUrl: d.profile?.githubUrl || '',
          linkedinUrl: d.profile?.linkedinUrl || '',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/users/me', form);
      toast.success('Profile saved!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/me/change-password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password updated!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Profile & Accessibility Settings" subtitle="Manage your account details and display preferences." />

      <form onSubmit={saveProfile} className="ls-card p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="ls-label">Full Name</label>
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Department</label>
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Institution</label>
            <input value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Target Placement Role</label>
            <input value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} className="ls-input" />
          </div>
        </div>
        <div>
          <label className="ls-label">Bio</label>
          <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="ls-input" />
        </div>
        <button type="submit" className="ls-btn-primary"><Save className="h-4 w-4" /> Save Profile</button>
      </form>

      <div className="ls-card p-6 space-y-4">
        <h2 className="text-base font-bold">Accessibility Preferences</h2>
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={toggleHighContrast} className="ls-btn-secondary">
            High Contrast: {highContrast ? 'ON' : 'OFF'}
          </button>
          <div className="flex items-center gap-2 text-sm">
            <span>Text Scale:</span>
            <select value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} className="ls-input w-24 py-1.5">
              <option value={90}>90%</option>
              <option value={100}>100%</option>
              <option value={115}>115%</option>
              <option value={130}>130%</option>
            </select>
          </div>
        </div>
      </div>

      <form onSubmit={changePassword} className="ls-card p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2"><Shield className="h-4 w-4" /> Change Password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="ls-label">Current Password</label>
            <input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">New Password</label>
            <input type="password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="ls-input" />
          </div>
        </div>
        <button type="submit" className="ls-btn-secondary">Update Password</button>
      </form>
    </div>
  );
}
