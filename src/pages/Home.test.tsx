import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/render';
import { TOOLS } from '../tools';
import Home from './Home';

describe('Home page', () => {
  it('renders the hero and a card for every tool', () => {
    renderWithProviders(<Home />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/every file tool you need/i);
    for (const tool of TOOLS) {
      const heading = screen.getByRole('heading', { name: tool.name, level: 3 });
      expect(heading.closest('a')).toHaveAttribute('href', tool.path);
    }
  });

  it('groups tools into image and PDF sections', () => {
    renderWithProviders(<Home />);
    expect(screen.getByRole('heading', { name: 'Image tools' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'PDF tools' })).toBeInTheDocument();
  });
});
