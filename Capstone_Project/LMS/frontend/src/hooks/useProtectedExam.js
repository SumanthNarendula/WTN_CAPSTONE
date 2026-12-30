import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';

const cameraErrorMessage = (err) => {
    const name = err && err.name ? err.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
        return 'Camera permission was denied. Allow camera access for this site in your browser settings, then click “Retry camera”.';
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        return 'No camera was found on this device. Connect a camera or use a device with a built-in camera.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
        return 'The camera is already in use by another application. Close the other app and click “Retry camera”.';
    }
    if (name === 'AbortError') {
        return 'The camera request was aborted. Please click “Retry camera”.';
    }
    return 'The camera could not be started. Check your camera connection and browser permissions, then click “Retry camera”.';
};

const microphoneErrorMessage = (err) => {
    const name = err && err.name ? err.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
        return 'Microphone permission was denied. The camera preview still works; allow the microphone if your instructor requires audio monitoring.';
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        return 'No microphone was found. The camera preview still works.';
    }
    return 'Microphone access is unavailable. The camera preview still works.';
};

/**
 * Consent-based protected exam session.
 *
 * Security/privacy rules:
 * - Camera video is kept only for the live in-page preview; it is never recorded,
 *   streamed, or uploaded. Microphone access is checked separately and its tracks
 *   are stopped immediately so audio is not captured.
 * - Fullscreen is requested from the Start click before any async media prompt and
 *   can be retried if the browser blocks it or the student exits.
 * - Tab visibility, window focus and fullscreen changes are logged as metadata.
 * - If camera/microphone access is denied or unavailable, the exam remains usable
 *   with a clear message and a retry action (accommodation path).
 */
export default function useProtectedExam(attemptId) {
    const [started, setStarted] = useState(false);
    const [status, setStatus] = useState('IDLE'); // IDLE | REQUESTING | ACTIVE | FALLBACK
    const [warnings, setWarnings] = useState(0);
    const [notice, setNotice] = useState(null);
    const [events, setEvents] = useState([]);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [cameraStatus, setCameraStatus] = useState('IDLE'); // IDLE | REQUESTING | ACTIVE | ERROR | SKIPPED
    const [cameraError, setCameraError] = useState('');
    const [cameraStream, setCameraStream] = useState(null);
    const [micStatus, setMicStatus] = useState('NOT_REQUESTED'); // NOT_REQUESTED | GRANTED | DENIED | UNAVAILABLE
    const [micError, setMicError] = useState('');
    const streamRef = useRef(null);
    const lastEventRef = useRef({ type: null, at: 0 });

    const report = useCallback(async (eventType, details) => {
        if (!attemptId) return;
        const now = Date.now();
        if (lastEventRef.current.type === eventType && now - lastEventRef.current.at < 2000) return;
        lastEventRef.current = { type: eventType, at: now };
        setEvents((prev) => [...prev, { eventType, details, at: now }]);
        try {
            await api.post(`/attempts/${attemptId}/events`, { eventType, details });
        } catch {
            // Keep the local event if the network is unavailable; the page still records it.
        }
    }, [attemptId]);

    const warn = useCallback((eventType, details) => {
        setWarnings((w) => w + 1);
        setNotice({ type: eventType, details, at: new Date() });
        report(eventType, details);
    }, [report]);

    const requestFullscreen = useCallback(async () => {
        const el = document.documentElement;
        if (typeof el.requestFullscreen !== 'function') {
            setIsFullscreen(false);
            setNotice({
                type: 'FULLSCREEN_UNAVAILABLE',
                details: 'Fullscreen is not supported in this browser. Tab/visibility monitoring remains active; you can continue the exam.',
                at: new Date(),
            });
            report('FULLSCREEN_UNAVAILABLE', 'api unavailable');
            return false;
        }
        try {
            await el.requestFullscreen();
            setIsFullscreen(true);
            setNotice((prev) => (prev && prev.type === 'FULLSCREEN_DENIED' ? null : prev));
            return true;
        } catch (err) {
            setIsFullscreen(false);
            setNotice({
                type: 'FULLSCREEN_DENIED',
                details: 'Fullscreen was blocked by your browser. Click “Return to full-screen” or press F11. You can continue the exam; tab/visibility monitoring remains active.',
                at: new Date(),
            });
            report('FULLSCREEN_DENIED', err && err.name ? err.name : 'request failed');
            return false;
        }
    }, [report]);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setCameraStream(null);
        setCameraStatus('IDLE');
    }, []);

    const startCamera = useCallback(async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCameraStatus('ERROR');
            setCameraError('Camera is not available in this browser. Use a supported browser such as Chrome and allow camera access.');
            setMicStatus('UNAVAILABLE');
            setMicError('');
            report('CAMERA_UNAVAILABLE', 'media devices API unavailable');
            return false;
        }

        setCameraStatus('REQUESTING');
        setCameraError('');
        setMicStatus('NOT_REQUESTED');
        setMicError('');

        try {
            // Request video first so a microphone denial can never block the camera.
            const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });

            let micGranted = false;
            try {
                const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                micGranted = true;
                // Check microphone access, then stop the tracks: no audio is recorded or streamed.
                audioStream.getTracks().forEach((track) => track.stop());
            } catch (err) {
                setMicStatus('DENIED');
                setMicError(microphoneErrorMessage(err));
                report('MICROPHONE_UNAVAILABLE', err && err.name ? err.name : 'denied');
            }

            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
            }
            streamRef.current = videoStream;
            setCameraStream(videoStream);
            setCameraStatus('ACTIVE');
            if (micGranted) setMicStatus('GRANTED');
            setStatus('ACTIVE');
            return true;
        } catch (err) {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
            }
            setCameraStream(null);
            setCameraStatus('ERROR');
            setCameraError(cameraErrorMessage(err));
            report('CAMERA_UNAVAILABLE', err && err.name ? err.name : 'camera error');
            return false;
        }
    }, [report]);

    const start = useCallback(async ({ skipMedia = false } = {}) => {
        setStatus('REQUESTING');
        // Request fullscreen immediately from the Start click, before any async media prompt.
        await requestFullscreen();

        if (skipMedia) {
            setCameraStatus('SKIPPED');
            setCameraError('Camera was not started because you chose to continue without device monitoring. You can enable it below.');
            setMicStatus('NOT_REQUESTED');
            setMicError('');
            setStatus('FALLBACK');
            setNotice((prev) => prev || {
                type: 'FALLBACK_START',
                details: 'Device monitoring was not started by student choice. Tab/visibility monitoring remains active; contact your instructor if an accommodation is required.',
                at: new Date(),
            });
            report('FALLBACK_START', 'student chose fallback');
        } else {
            // The exam stays active even if the camera is unavailable; the camera panel
            // shows the exact browser error and a retry action.
            await startCamera();
            setStatus('ACTIVE');
        }

        setStarted(true);
        return true;
    }, [report, requestFullscreen, startCamera]);

    useEffect(() => {
        if (!started) return undefined;

        const handleVisibility = () => {
            if (document.hidden) warn('TAB_SWITCH', 'document became hidden');
        };
        const handleBlur = () => {
            if (!document.hidden) warn('WINDOW_BLUR', 'window lost focus');
        };
        const handleFullscreenChange = () => {
            const active = !!document.fullscreenElement;
            setIsFullscreen(active);
            if (!active) warn('FULLSCREEN_EXIT', 'fullscreen was exited');
        };
        const handleDeviceChange = () => {
            // Device/permission changes are reported as metadata; no capture is performed.
            if (navigator.mediaDevices && navigator.mediaDevices.ondevicechange !== undefined) {
                report('DEVICE_CHANGE', 'media device list changed');
            }
        };

        document.addEventListener('visibilitychange', handleVisibility);
        window.addEventListener('blur', handleBlur);
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
            navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
        }

        // Poll the actual browser state so fullscreen exits that do not fire the
        // event (or older WebKit prefixes) still update the student's status.
        const fullscreenPoll = setInterval(() => {
            setIsFullscreen(!!document.fullscreenElement);
        }, 2000);

        return () => {
            clearInterval(fullscreenPoll);
            document.removeEventListener('visibilitychange', handleVisibility);
            window.removeEventListener('blur', handleBlur);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            if (navigator.mediaDevices && navigator.mediaDevices.removeEventListener) {
                navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
            }
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
            }
        };
    }, [started, warn, report]);

    // Stop the camera if the exam component unmounts (submit, navigation, tab close).
    useEffect(() => () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
    }, []);

    return {
        started,
        start,
        status,
        warnings,
        notice,
        events,
        setNotice,
        isFullscreen,
        requestFullscreen,
        cameraStatus,
        cameraError,
        cameraStream,
        micStatus,
        micError,
        startCamera,
        stopCamera,
    };
}