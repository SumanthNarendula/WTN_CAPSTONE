import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, LoadingSpinner } from '../../components/common/UI';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api.get('/admin/settings')
      .then((res) => setSettings(res.data.data))
      .catch((err) => toast.error(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/admin/settings', settings);
      setSettings(res.data.data);
      toast.success('Platform settings updated!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading || !settings) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Platform Settings" subtitle="Configure global defaults for LearnSphere." />
      <form onSubmit={save} className="ls-card p-6 space-y-4">
        <div>
          <label className="ls-label">Platform Name</label>
          <input value={settings.platformName || ''} onChange={(e) => setSettings({ ...settings, platformName: e.target.value })} className="ls-input" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="ls-label">Default Attendance Window (min)</label>
            <input type="number" value={settings.defaultAttendanceWindowMinutes || 15} onChange={(e) => setSettings({ ...settings, defaultAttendanceWindowMinutes: Number(e.target.value) })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Max Upload Size (MB)</label>
            <input type="number" value={settings.maxUploadSizeMb || 15} onChange={(e) => setSettings({ ...settings, maxUploadSizeMb: Number(e.target.value) })} className="ls-input" />
          </div>
        </div>
        <div>
          <label className="ls-label">Support Email</label>
          <input value={settings.supportEmail || ''} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} className="ls-input" />
        </div>
        <div className="space-y-2.5 pt-2 text-sm">
          <label className="flex items-center gap-2.5">
            <input type="checkbox" checked={!!settings.allowPublicRegistration} onChange={(e) => setSettings({ ...settings, allowPublicRegistration: e.target.checked })} className="h-4 w-4 accent-brand-600" />
            Allow public student registration
          </label>
          <label className="flex items-center gap-2.5">
            <input type="checkbox" checked={!!settings.aiFeaturesEnabled} onChange={(e) => setSettings({ ...settings, aiFeaturesEnabled: e.target.checked })} className="h-4 w-4 accent-brand-600" />
            Enable AI assistant and notes summarization
          </label>
        </div>
        <button type="submit" className="ls-btn-primary"><Save className="h-4 w-4" /> Save Settings</button>
      </form>
    </div>
  );
}
