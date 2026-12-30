import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';

function CurrentRoute() {
  const { pathname, hash } = useLocation();
  return <output aria-label="Current route">{pathname}{hash}</output>;
}

function visit(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
        <CurrentRoute />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Public CallFlow pages', () => {
  const scrollIntoView = vi.fn();
  const originalScroll = HTMLElement.prototype.scrollIntoView;

  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));
  });

  afterEach(() => {
    HTMLElement.prototype.scrollIntoView = originalScroll;
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('loads engineering information and checks for Swagger only after opening Developers', async () => {
    const user = userEvent.setup();
    visit();
    expect(screen.queryByText('Key REST endpoints')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Telephone evolution')).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('link', { name: 'Developers' }));
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/developers');
    expect(screen.getByText('Key REST endpoints')).toBeInTheDocument();
    expect(screen.getByText('Testing and local benchmarks')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(['architecture', 'benchmarks', 'api-overview'])('preserves the old #%s link', async (id) => {
    visit('/#' + id);
    await screen.findByRole('heading', { name: 'CallFlow for developers' });
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/developers#' + id);
    expect(scrollIntoView.mock.contexts).toContain(document.getElementById(id));
  });

  it('starts a demo without the API and lets visitors resume it from the homepage', async () => {
    const user = userEvent.setup();
    visit();
    await user.click(screen.getByRole('button', { name: 'Try interactive demo' }));
    expect(await screen.findByText('Operations Dashboard')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /back to overview/i }));
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Resume demo' }));
    expect(await screen.findByText('Operations Dashboard')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});
