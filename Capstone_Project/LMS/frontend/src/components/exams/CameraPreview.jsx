import React, { useEffect, useRef } from 'react';
import { Video, VideoOff, RefreshCw, Mic, MicOff } from 'lucide-react';

export default function CameraPreview({ stream, status, error, micStatus, micError, onRetry }) {
    const videoRef = useRef(null);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return undefined;
        if (stream) {
            video.srcObject = stream;
            if (typeof video.play === 'function') {
                video.play().catch(() => {
                    // Autoplay policies can block playback; the browser chrome still
                    // shows the camera and the user can tap the video to play.
                });
            }
        } else {
            video.srcObject = null;
        }
        return () => {
            video.srcObject = null;
        };
    }, [stream]);

    const active = status === 'ACTIVE' && !!stream;
    const retryLabel = status === 'SKIPPED' ? 'Enable camera' : 'Retry camera';

    return (
        <div className="fixed bottom-4 right-4 z-30 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-100">
                    <Video className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    Camera
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    active
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : status === 'REQUESTING'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            : status === 'SKIPPED'
                                ? 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                }`}>
                    {active ? 'LIVE' : status === 'REQUESTING' ? 'REQUESTING' : status === 'SKIPPED' ? 'OFF' : 'ERROR'}
                </span>
            </div>

            <div className="relative aspect-video bg-slate-950">
                {active ? (
                    <video
                        ref={videoRef}
                        data-testid="camera-video"
                        autoPlay
                        playsInline
                        muted
                        aria-label="Live camera preview"
                        className="h-full w-full object-cover"
                        style={{ transform: 'scaleX(-1)' }}
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-slate-400">
                        {status === 'REQUESTING' ? (
                            <>
                                <VideoOff className="h-7 w-7 animate-pulse" />
                                <p className="text-xs font-medium">Requesting camera...</p>
                            </>
                        ) : (
                            <>
                                <VideoOff className="h-7 w-7" />
                                <p className="text-xs font-medium">
                                    {status === 'SKIPPED' ? 'Camera not started' : 'No camera image'}
                                </p>
                                <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                                    {status === 'SKIPPED'
                                        ? 'Enable the camera to show a live preview.'
                                        : 'Connect a camera or allow browser access.'}
                                </p>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="space-y-2 p-3 text-xs">
                {micStatus === 'DENIED' && (
                    <p className="flex items-start gap-1.5 text-amber-700 dark:text-amber-300">
                        <MicOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {micError || 'Microphone unavailable. The camera preview still works.'}
                    </p>
                )}
                {micStatus === 'GRANTED' && (
                    <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Mic className="h-3.5 w-3.5 shrink-0" />
                        Microphone permission checked (no audio recorded).
                    </p>
                )}
                {error && (
                    <p role="alert" className="text-rose-600 dark:text-rose-400">
                        {error}
                    </p>
                )}
                {!error && status === 'ACTIVE' && micStatus !== 'GRANTED' && micStatus !== 'DENIED' && (
                    <p className="text-slate-500 dark:text-slate-400">Camera is active for this exam.</p>
                )}
                <button
                    type="button"
                    onClick={onRetry}
                    disabled={status === 'REQUESTING'}
                    className="ls-btn-secondary flex w-full items-center justify-center gap-1.5 py-1.5 text-[11px]"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {retryLabel}
                </button>
            </div>
        </div>
    );
}