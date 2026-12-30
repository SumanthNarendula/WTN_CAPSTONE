import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import CameraPreview from '../components/exams/CameraPreview';

let playMock;

beforeEach(() => {
  playMock = vi.fn(() => Promise.resolve());
  HTMLMediaElement.prototype.play = playMock;
});

afterEach(() => {
  delete HTMLMediaElement.prototype.play;
  vi.restoreAllMocks();
});

describe('CameraPreview', () => {
  it('attaches a live stream to the video element and shows a LIVE badge', () => {
    const stream = { id: 'camera-stream' };
    render(
      <CameraPreview
        stream={stream}
        status="ACTIVE"
        error=""
        micStatus="GRANTED"
        micError=""
        onRetry={vi.fn()}
      />,
    );

    const video = screen.getByTestId('camera-video');
    expect(video).toBeInTheDocument();
    expect(video.srcObject).toBe(stream);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
    expect(playMock).toHaveBeenCalled();
    expect(screen.getByText(/Microphone permission checked/i)).toBeInTheDocument();
  });

  it('shows the camera denial message and retries when requested', () => {
    const onRetry = vi.fn();
    render(
      <CameraPreview
        stream={null}
        status="ERROR"
        error="Camera permission was denied. Allow camera access for this site."
        micStatus="NOT_REQUESTED"
        micError=""
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/Camera permission was denied/i);
    fireEvent.click(screen.getByRole('button', { name: /retry camera/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('explains a skipped camera and allows the student to enable it', () => {
    const onRetry = vi.fn();
    render(
      <CameraPreview
        stream={null}
        status="SKIPPED"
        error="Camera was not started because you chose to continue without device monitoring."
        micStatus="NOT_REQUESTED"
        micError=""
        onRetry={onRetry}
      />,
    );

    expect(screen.getByText(/Camera not started/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /enable camera/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});