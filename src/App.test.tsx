import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { renderWithProviders } from './test/render';
import { TOOLS } from './tools';

describe('routing', () => {
  beforeEach(() => {
    // Start each test with a blank title so a value left by a previous test cannot satisfy the assertion.
    document.title = '';
  });

  it.each(TOOLS.map((t) => [t.path, t.name]))('renders %s', async (path, name) => {
    renderWithProviders(<AppRoutes />, { route: path });
    // Tool pages are lazy-loaded, so wait for the page and its title instead of assuming they arrive together.
    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(`${name} — FileForge`));
  });

  it.each([
    ['/about', /file tools that respect your privacy/i, 'File tools that respect your privacy — FileForge'],
    ['/privacy', /privacy policy/i, 'Privacy Policy — FileForge'],
    ['/faq', /frequently asked questions/i, 'Frequently asked questions — FileForge'],
    ['/does-not-exist', /page not found/i, 'Page not found — FileForge'],
  ])('renders %s', async (path, heading, title) => {
    renderWithProviders(<AppRoutes />, { route: path });
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(title));
  });

  it('sets the default title on the homepage', async () => {
    renderWithProviders(<AppRoutes />, { route: '/' });
    await waitFor(() => expect(document.title).toBe('FileForge — Private file tools in your browser'));
  });

  it('shows the header and footer on every page', () => {
    renderWithProviders(<AppRoutes />, { route: '/' });
    expect(screen.getByRole('link', { name: 'FileForge home' })).toBeInTheDocument();
    expect(screen.getByText(/© 2026 FileForge/)).toBeInTheDocument();
  });
});
