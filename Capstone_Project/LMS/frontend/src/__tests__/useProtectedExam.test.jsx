import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

import useProtectedExam from '../hooks/useProtectedExam';

const { apiPost } = vi.hoisted(() => ({ apiPost: vi.fn() }));

vi.mock('../services/api', () => ({
  default: { post: apiPost },
  extractError: (err) => err?.message || 'Something went wrong.',
}));

let fullscreenElement;
let videoTrack;
let audioTrack;
let videoStream;
let audioStream;
let getUserMedia;

beforeEach(() => {
  apiPost.mockReset().mockResolvedValue({});

  videoTrack = { stop: vi.fn() };
  audioTrack = { stop: vi.fn() };
  videoStream = { getTracks: () => [videoTrack] };
  audioStream = { getTracks: () => [audioTrack] };
  getUserMedia = vi.fn((constraints) => Promise.resolve(constraints?.video ? videoStream : audioStream));

  Object.defineProperty(document, 'fullscreenElement', {
    configurable: true,
    get: () => fullscreenElement,
  });
  fullscreenElement = null;
  document.documentElement.requestFullscreen = vi.fn(() => {
    fullscreenElement = document.documentElement;
    return Promise.resolve();
  });

  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useProtectedExam camera and full-screen handling', () => {
  it('requests fullscreen immediately, keeps the camera live, and stops only the mic tracks', async () => {
    const { result } = renderHook(() => useProtectedExam('at1'));

    await act(async () => {
      await result.current.start();
    });

    await waitFor(() => expect(result.current.started).toBe(true));
    expect(result.current.isFullscreen).toBe(true);
    expect(result.current.cameraStatus).toBe('ACTIVE');
    expect(result.current.cameraStream).toBe(videoStream);
    expect(result.current.micStatus).toBe('GRANTED');
    expect(videoTrack.stop).not.toHaveBeenCalled();
    expect(audioTrack.stop).toHaveBeenCalled();

    act(() => {
      fullscreenElement = null;
      document.dispatchEvent(new Event('fullscreenchange'));
    });

    await waitFor(() => expect(result.current.warnings).toBe(1));
    expect(result.current.notice.type).toBe('FULLSCREEN_EXIT');
    expect(apiPost).toHaveBeenCalledWith('/attempts/at1/events', expect.objectContaining({
      eventType: 'FULLSCREEN_EXIT',
    }));
  });

  it('allows the student to return to fullscreen after a blocked request', async () => {
    document.documentElement.requestFullscreen = vi.fn(() => Promise.reject(new Error('denied')));

    const { result } = renderHook(() => useProtectedExam('at1'));

    await act(async () => {
      await result.current.start();
    });

    await waitFor(() => expect(result.current.started).toBe(true));
    expect(result.current.isFullscreen).toBe(false);
    expect(result.current.notice.type).toBe('FULLSCREEN_DENIED');
    expect(result.current.cameraStatus).toBe('ACTIVE');

    document.documentElement.requestFullscreen = vi.fn(() => {
      fullscreenElement = document.documentElement;
      return Promise.resolve();
    });

    await act(async () => {
      await result.current.requestFullscreen();
    });

    expect(result.current.isFullscreen).toBe(true);
    expect(result.current.notice?.type).not.toBe('FULLSCREEN_DENIED');
  });

  it('keeps the exam usable and shows a clear error when camera permission is denied', async () => {
    getUserMedia.mockImplementation((constraints) => Promise.reject(
      Object.assign(new Error('denied'), { name: 'NotAllowedError' }),
    ));

    const { result } = renderHook(() => useProtectedExam('at1'));

    await act(async () => {
      await result.current.start();
    });

    await waitFor(() => expect(result.current.started).toBe(true));
    expect(result.current.status).toBe('ACTIVE');
    expect(result.current.cameraStatus).toBe('ERROR');
    expect(result.current.cameraError).toMatch(/Camera permission was denied/i);
    expect(result.current.cameraStream).toBeNull();
  });

  it('shows a no-camera message when the device has no camera', async () => {
    getUserMedia.mockImplementation((constraints) => Promise.reject(
      Object.assign(new Error('missing'), { name: 'NotFoundError' }),
    ));

    const { result } = renderHook(() => useProtectedExam('at1'));

    await act(async () => {
      await result.current.start();
    });

    await waitFor(() => expect(result.current.started).toBe(true));
    expect(result.current.cameraStatus).toBe('ERROR');
    expect(result.current.cameraError).toMatch(/No camera was found/i);
  });

  it('keeps the camera working when microphone permission is denied', async () => {
    getUserMedia.mockImplementation((constraints) => {
      if (constraints?.video) return Promise.resolve(videoStream);
      return Promise.reject(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
    });

    const { result } = renderHook(() => useProtectedExam('at1'));

    await act(async () => {
      await result.current.start();
    });

    await waitFor(() => expect(result.current.started).toBe(true));
    expect(result.current.cameraStatus).toBe('ACTIVE');
    expect(result.current.cameraStream).toBe(videoStream);
    expect(result.current.micStatus).toBe('DENIED');
    expect(result.current.micError).toMatch(/Microphone permission was denied/i);
    expect(videoTrack.stop).not.toHaveBeenCalled();
  });

  it('retries a failed camera request without leaving the exam', async () => {
    getUserMedia.mockImplementation(() => Promise.reject(
      Object.assign(new Error('denied'), { name: 'NotAllowedError' }),
    ));

    const { result } = renderHook(() => useProtectedExam('at1'));

    await act(async () => {
      await result.current.start();
    });

    await waitFor(() => expect(result.current.cameraStatus).toBe('ERROR'));

    getUserMedia.mockImplementation((constraints) => Promise.resolve(
      constraints?.video ? videoStream : audioStream,
    ));

    await act(async () => {
      await result.current.startCamera();
    });

    expect(result.current.cameraStatus).toBe('ACTIVE');
    expect(result.current.cameraStream).toBe(videoStream);
    expect(result.current.cameraError).toBe('');
  });
});