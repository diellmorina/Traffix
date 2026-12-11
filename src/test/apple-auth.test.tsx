import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthPage } from '@/components/AuthPage';

const { signInWithOAuth, getSession, navigate } = vi.hoisted(() => ({
  signInWithOAuth: vi.fn(), getSession: vi.fn(), navigate: vi.fn(),
}));
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigate,
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock('@/integrations/lovable/index', () => ({ lovable: { auth: { signInWithOAuth } } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession } } }));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  signInWithOAuth.mockResolvedValue({ redirected: false });
  getSession.mockResolvedValue({ data: { session: { user: { id: 'apple-user' } } }, error: null });
});
describe('Apple account sign-in', () => {
  it.each(['login', 'signup'] as const)('uses the Apple broker on %s and confirms the session before navigation', async mode => {
    render(<AuthPage mode={mode} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Apple' }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith({ to: '/' }));
    expect(signInWithOAuth).toHaveBeenCalledWith('apple', { redirect_uri: window.location.origin });
    expect(getSession).toHaveBeenCalledOnce();
  });
  it('does not navigate when Apple redirects the browser', async () => {
    signInWithOAuth.mockResolvedValue({ redirected: true });
    render(<AuthPage mode="login" />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Apple' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue with Apple' })).toBeEnabled());
    expect(navigate).not.toHaveBeenCalled();
    expect(getSession).not.toHaveBeenCalled();
  });
  it('shows a recoverable error when Apple refuses sign-in', async () => {
    signInWithOAuth.mockResolvedValue({ error: new Error('unsupported provider') });
    render(<AuthPage mode="signup" />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Apple' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Apple sign-in could not be completed');
    expect(navigate).not.toHaveBeenCalled();
  });
  it('does not treat a missing session as signed in', async () => {
    getSession.mockResolvedValue({ data: { session: null }, error: null });
    render(<AuthPage mode="login" />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Apple' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Apple sign-in did not finish');
    expect(navigate).not.toHaveBeenCalled();
  });
});