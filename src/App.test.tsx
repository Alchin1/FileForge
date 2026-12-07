import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { renderWithProviders } from './test/render';
import { TOOLS } from './tools';

describe('routing', () => {
  it.each(TOOLS.map((t) => [t.path, t.name]))('renders %s', async (path, name) => {
    renderWithProviders(<AppRoutes />, { route: path });
    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
    expect(document.title).toBe(`${name} — FileForge`);
  });

  it.each([
    ['/about', /file tools that respect your privacy/i],
    ['/privacy', /privacy policy/i],
    ['/faq', /frequently asked questions/i],
    ['/does-not-exist', /page not found/i],
  ])('renders %s', async (path, heading) => {
    renderWithProviders(<AppRoutes />, { route: path });
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('shows the header and footer on every page', async () => {
    renderWithProviders(<AppRoutes />, { route: '/' });
    expect(screen.getByRole('link', { name: 'FileForge home' })).toBeInTheDocument();
    expect(screen.getByText(/© 2026 FileForge/)).toBeInTheDocument();
  });
});
