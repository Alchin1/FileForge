import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/render';
import { TOOLS } from '../tools';
import Home from './Home';

describe('Home page', () => {
  it('renders the headline and a card for every tool', () => {
    renderWithProviders(<Home />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your files. Your control.');
    for (const tool of TOOLS) {
      const heading = screen.getByRole('heading', { name: tool.name, level: 3 });
      expect(heading.closest('a')).toHaveAttribute('href', tool.path);
    }
  });

  it('groups tools into image and PDF sections near the top of the page', () => {
    const { container } = renderWithProviders(<Home />);
    const tools = container.querySelector('#tools') as HTMLElement;
    expect(within(tools).getByRole('heading', { name: 'Image tools' })).toBeInTheDocument();
    expect(within(tools).getByRole('heading', { name: 'PDF tools' })).toBeInTheDocument();
    expect(within(tools).getAllByRole('link')).toHaveLength(TOOLS.length);
    // The tools come straight after the introduction, before any other section.
    expect(container.querySelectorAll('section')[1]).toBe(tools);
  });
});
