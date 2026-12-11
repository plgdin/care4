import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Loader2, LockKeyhole } from 'lucide-react';
import { ApiError } from './api';

interface LoginScreenProps {
  configured: boolean;
  storageConfigured: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
}

const DEFAULT_EMAIL = 'admin@care4.com';

export function LoginScreen({ configured, storageConfigured, onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onLogin(email.trim(), password);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Could not sign in. Check your connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login">
      <section className="adm-login-brand">
        <div className="adm-login-brand-inner">
          <span className="adm-brand-mark adm-brand-mark-lg">C4</span>
          <p className="adm-login-eyebrow">Care4 Associates</p>
          <h1>Catalogue control room.</h1>
          <p className="adm-login-lede">
            Update products, categories, brands and media. Edits are saved as a draft and go live
            only when you press Publish.
          </p>
          <ul className="adm-login-points">
            <li>Autosaved drafts, one-click publish</li>
            <li>Image uploads served from Vercel Blob</li>
            <li>Quote and contact inquiries in one inbox</li>
          </ul>
        </div>
        <p className="adm-login-foot">Thiruvananthapuram · Kerala</p>
      </section>

      <section className="adm-login-panel">
        <div className="adm-login-card">
          <span className="adm-login-lock">
            <LockKeyhole size={20} />
          </span>
          <h2>Sign in</h2>
          <p className="adm-login-sub">Sign in with the Care4 admin email and password.</p>

          {!configured && (
            <div className="adm-inline-warning">
              <AlertTriangle size={16} />
              <span>
                Admin is not configured yet. Set <code>ADMIN_PASSWORD</code> and{' '}
                <code>SESSION_SECRET</code> in Vercel, then redeploy.
              </span>
            </div>
          )}

          {!storageConfigured && (
            <div className="adm-inline-warning">
              <AlertTriangle size={16} />
              <span>
                Storage is not connected. Add the <code>CMS_BLOB_STORE_ID</code> and media store
                environment variables.
              </span>
            </div>
          )}

          <form onSubmit={submit} className="adm-login-form">
            <label className="adm-field-label" htmlFor="admin-email">
              Admin email
            </label>
            <input
              id="admin-email"
              className="adm-input"
              type="email"
              autoComplete="username"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="admin@care4.com"
              autoFocus
            />

            <label className="adm-field-label" htmlFor="admin-password">
              Admin password
            </label>
            <input
              id="admin-password"
              className="adm-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="••••••••••••"
            />
            {error && <p className="adm-login-error">{error}</p>}
            <button
              type="submit"
              className="adm-btn adm-btn-primary adm-btn-lg adm-login-submit"
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 size={17} className="adm-spin" /> Signing in…
                </>
              ) : (
                <>
                  Enter CMS <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="adm-login-hint">
            Forgot the password? Update <code>ADMIN_PASSWORD</code> in Vercel, then delete{' '}
            <code>cms/auth.json</code> from the private Blob store to re-bootstrap.
          </p>
        </div>
      </section>
    </div>
  );
}
