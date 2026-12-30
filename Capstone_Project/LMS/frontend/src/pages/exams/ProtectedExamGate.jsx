import React from 'react';
import { AlertTriangle, Camera, Clock, Monitor, ShieldCheck } from 'lucide-react';

export default function ProtectedExamGate({ attempt, status, notice, onStart, onFallback }) {
    const totalMinutes = attempt?.durationMinutes || attempt?.exam?.durationMinutes || 0;
    const mins = Math.floor(totalMinutes / 60);
    const secs = totalMinutes % 60;

    return (
        <div className="mx-auto max-w-3xl space-y-5 p-4 sm:p-8">
            <div className="ls-card p-6 space-y-4">
                <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                        <ShieldCheck className="h-6 w-6" />
                    </span>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Protected examination mode</h1>
                        <p className="text-sm text-slate-500">{attempt?.examTitle || 'Examination'}</p>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                        <Clock className="mb-1 h-4 w-4 text-slate-400" />
                        <p className="text-xs font-semibold text-slate-500">Duration</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : 'See exam'}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                        <Monitor className="mb-1 h-4 w-4 text-slate-400" />
                        <p className="text-xs font-semibold text-slate-500">Fullscreen</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {status === 'FALLBACK' ? 'Fallback mode' : 'Requested on start'}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                        <Camera className="mb-1 h-4 w-4 text-slate-400" />
                        <p className="text-xs font-semibold text-slate-500">Camera / mic</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {status === 'FALLBACK' ? 'Not monitored' : 'Live preview on start'}
                        </p>
                    </div>
                </div>

                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    <p className="font-semibold">Privacy and consent</p>
                    <p className="mt-1">
                        Camera video is used only for the live in-page preview and is never recorded, streamed or
                        uploaded. Microphone access is checked separately and its tracks are stopped immediately, so
                        no audio is captured. Fullscreen exit, tab switching and window focus changes are logged as
                        metadata for instructor review. If the camera or microphone is unavailable, the exam continues
                        with a clear message and a retry action; use the fallback option for no device monitoring.
                    </p>
                </div>

                {attempt?.extraMinutesApplied > 0 && (
                    <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        Accommodation applied: +{attempt.extraMinutesApplied} minute{attempt.extraMinutesApplied === 1 ? '' : 's'}.
                        Contact your instructor before the exam if you need additional support.
                    </div>
                )}

                {notice && (
                    <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-900 dark:bg-rose-950 dark:text-rose-200">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{notice.details}</span>
                    </div>
                )}

                <div className="flex flex-wrap gap-3">
                    <button onClick={onStart} className="ls-btn-primary">
                        <ShieldCheck className="h-4 w-4" /> Start protected exam
                    </button>
                    <button onClick={onFallback} className="ls-btn-secondary">
                        Start without device monitoring
                    </button>
                </div>

                <p className="text-xs text-slate-500">
                    If you cannot use a camera or microphone, choose the fallback option or contact your instructor
                    for an accommodation. Your answers and timer are saved automatically.
                </p>
            </div>
        </div>
    );
}
