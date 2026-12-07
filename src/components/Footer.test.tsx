import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/render';
import { TOOLS } from '../tools';
import { Footer } from './Footer';

describe('Footer', () => {
  it('shows the copyright and author credit', () => {
    renderWithProviders(<Footer />);
    expect(screen.getByText('© 2026 FileForge. Created by Alchin Daryabarijavad.')).toBeInTheDocument();
  });

  it('links to every tool and the info pages', () => {
    renderWithProviders(<Footer />);
    for (const tool of TOOLS) {
      expect(screen.getByRole('link', { name: tool.name })).toHaveAttribute('href', tool.path);
    }
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/faq');
  });
});
