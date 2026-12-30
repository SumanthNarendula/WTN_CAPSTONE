import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatCard, ProgressBar, Badge, EmptyState } from '../components/common/UI';

describe('Reusable UI components', () => {
  it('renders StatCard label and value', () => {
    render(<StatCard label="Enrolled Courses" value={4} hint="80% avg" />);
    expect(screen.getByText('Enrolled Courses')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('80% avg')).toBeInTheDocument();
  });

  it('clamps ProgressBar percentage cleanly', () => {
    render(<ProgressBar value={145} label="Completion" />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders Badge text', () => {
    render(<Badge tone="emerald">PUBLISHED</Badge>);
    expect(screen.getByText('PUBLISHED')).toBeInTheDocument();
  });

  it('renders EmptyState title and description', () => {
    render(<EmptyState title="Nothing here" description="Try adding an item." />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Try adding an item.')).toBeInTheDocument();
  });
});
