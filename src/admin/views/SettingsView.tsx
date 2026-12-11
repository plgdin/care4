import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  Loader2,
  RotateCcw,
  Server,
  ShieldCheck
} from 'lucide-react';
import type { ContentData } from '../../data/contentTypes';
import type { MeResponse, PublishState } from '../api';
import { ApiError, api } from '../api';
import { Button, Field, SectionHeader, TextInput, formatDate } from '../components/ui';
import { formatRelative } from '../helpers';

interface SettingsViewProps {
  me: MeResponse | null;
  content: ContentData;
  publishState: PublishState | null;
  notify: (toast: { tone: 'success' | 'error' | 'info'; title: string; message?: string }) => void;
  onReload: () => Promise<void> | void;
  onDiscardDraft: () => Promise<void>;
}

export function SettingsView({
  me,
  content,
  publishState,
  notify,
  onReload,
  onDiscardDraft
}: SettingsViewProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changing, setChanging] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState(false);

  const stats = useMemo(
    () => [
      { label: 'Products', value: content.products.length },
      { label: 'Visible', value: content.products.filter(product => !product.hidden).length },
      { label: 'Categories', value: content.categories.length },
      { label: 'Brands', value: content.brandRows.flat().length }
    ],
    [content]
  );

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 10) {
      setPasswordError('New password must be at least 10 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setChanging(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify({
        tone: 'success',
        title: 'Password updated',
        message: 'Use the new password next time you sign in.'
      });
    } catch (caught) {
      setPasswordError(
        caught instanceof ApiError ? caught.message : 'Could not update the password.'
      );
    } finally {
      setChanging(false);
    }
  };

  const downloadContent = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      content
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `care4-content-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const discard = async () => {
    if (
      !window.confirm(
        'Discard the current draft and reload the last published content? Unsaved draft edits will be lost.'
      )
    ) {
      return;
    }
    setDiscarding(true);
    try {
      await onDiscardDraft();
      notify({
        tone: 'success',
        title: 'Draft discarded',
        message: 'The editor now shows the published catalogue.'
      });
    } catch (caught) {
      notify({
        tone: 'error',
        title: 'Could not discard draft',
        message: caught instanceof Error ? caught.message : undefined
      });
    } finally {
      setDiscarding(false);
    }
  };

  return (
    <div className="adm-page">
      <SectionHeader
        title="Settings"
        description="Storage health, publish history and admin access."
      />

      <div className="adm-settings-grid">
        <section className="adm-card">
          <header className="adm-card-head">
            <Database size={17} />
            <h2>Storage & publishing</h2>
          </header>
          <dl className="adm-facts">
            <div>
              <dt>Private CMS store</dt>
              <dd>
                {me?.storageConfigured ? (
                  <span className="adm-ok">
                    <CheckCircle2 size={14} /> Connected
                  </span>
                ) : (
                  <span className="adm-bad">
                    <AlertTriangle size={14} /> Not configured
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt>Content version</dt>
              <dd className="adm-mono">{content.version ? `Version ${content.version}` : '—'}</dd>
            </div>
            <div>
              <dt>Last draft update</dt>
              <dd>{formatDate(content.updatedAt)}</dd>
            </div>
            <div>
              <dt>Last publish</dt>
              <dd>{publishState?.publishedAt ? formatDate(publishState.publishedAt) : 'Never published'}</dd>
            </div>
            <div>
              <dt>Deploy hook</dt>
              <dd>
                {publishState?.publishedAt ? (
                  publishState.deployTriggered ? (
                    <span className="adm-ok">
                      <CheckCircle2 size={14} /> Triggered
                    </span>
                  ) : (
                    <span className="adm-bad">
                      <AlertTriangle size={14} /> Not triggered
                    </span>
                  )
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>
          {publishState?.message && <p className="adm-card-note">{publishState.message}</p>}
        </section>

        <section className="adm-card">
          <header className="adm-card-head">
            <Server size={17} />
            <h2>Catalogue snapshot</h2>
          </header>
          <div className="adm-stats">
            {stats.map(stat => (
              <div key={stat.label} className="adm-stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
          <div className="adm-card-actions">
            <Button variant="secondary" size="sm" onClick={downloadContent}>
              <Download size={14} /> Download JSON
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void onReload()}>
              <RotateCcw size={14} /> Reload content
            </Button>
          </div>
          <p className="adm-card-note">
            Downloading gives you a point-in-time backup of the catalogue. Published versions are
            also backed up automatically in the private store.
          </p>
        </section>

        <section className="adm-card">
          <header className="adm-card-head">
            <KeyRound size={17} />
            <h2>Admin password</h2>
          </header>
          <form className="adm-password-form" onSubmit={changePassword}>
            <Field label="Current password" htmlFor="current-password">
              <TextInput
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)}
              />
            </Field>
            <Field label="New password" htmlFor="new-password" hint="At least 10 characters.">
              <TextInput
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
              />
            </Field>
            <Field label="Confirm new password" htmlFor="confirm-password">
              <TextInput
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
              />
            </Field>
            {passwordError && <p className="adm-field-error">{passwordError}</p>}
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={changing || !currentPassword || !newPassword}
            >
              {changing ? <Loader2 size={14} className="adm-spin" /> : <ShieldCheck size={14} />}
              {changing ? 'Updating…' : 'Update password'}
            </Button>
          </form>
        </section>

        <section className="adm-card adm-card-danger">
          <header className="adm-card-head">
            <AlertTriangle size={17} />
            <h2>Draft recovery</h2>
          </header>
          <p className="adm-card-note">
            The draft is what the admin edits; the public site only uses the last published
            snapshot. Discarding throws away the draft and reloads the published content.
          </p>
          <div className="adm-card-actions">
            <Button variant="danger" size="sm" onClick={() => void discard()} disabled={discarding}>
              {discarding ? <Loader2 size={14} className="adm-spin" /> : <RotateCcw size={14} />}
              {discarding ? 'Discarding…' : 'Discard draft'}
            </Button>
          </div>
          <p className="adm-card-note adm-muted">
            Published {publishState?.publishedAt ? formatRelative(publishState.publishedAt) : 'never'}.
          </p>
        </section>
      </div>
    </div>
  );
}
