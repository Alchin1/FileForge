import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SizeComparison } from './SizeComparison';

describe('SizeComparison', () => {
  it('shows before and after sizes with the reduction', () => {
    render(<SizeComparison before={2048} after={512} />);
    expect(screen.getByText('2 KB')).toBeInTheDocument();
    expect(screen.getByText('512 B')).toBeInTheDocument();
    expect(screen.getByText('−75%')).toBeInTheDocument();
  });

  it('flags growth', () => {
    render(<SizeComparison before={1000} after={1500} showBars={false} />);
    expect(screen.getByText('+50%')).toBeInTheDocument();
  });
});
