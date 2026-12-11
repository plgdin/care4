import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  CloudUpload,
  FolderTree,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  X
} from 'lucide-react';
import { api, type MeResponse } from './api';
import { useContent } from './useContent';
import { LoginScreen } from './LoginScreen';
import { ProductsView } from './views/ProductsView';
import { TaxonomyView } from './views/TaxonomyView';
import { MediaView } from './views/MediaView';
import { InquiriesView } from './views/InquiriesView';
import { SettingsView } from './views/SettingsView';
import { formatRelative } from './helpers';

type Tab = 'products' | 'taxonomy' | 'media' | 'inquiries' | 'settings';

interface Toast {
  id: number;
  tone: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

const TABS: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
  { id: 'products', label: 'Products', icon: <LayoutGrid size={18} /> },
  { id: 'taxonomy', label: 'Categories & Brands', icon: <FolderTree size={18} /> },
  { id: 'media', label: 'Media library', icon: <ImageIcon size={18} /> },
  { id: 'inquiries', label: 'Inquiries', icon: <Inbox size={18} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} /> }
];

let toastId = 0;

export function AdminApp() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>('products');
  const [navOpen, setNavOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [newInquiryCount, setNewInquiryCount] = useState(0);

  const notify = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = ++toastId;
    setToasts(current => [...current, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts(current => current.filter(item => item.id !== id));
    }, toast.tone === 'error' ? 8000 : 5000);
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const response = await api.me();
      setMe(response);
      if (!response.authenticated) setNewInquiryCount(0);
    } catch {
      setMe({ authenticated: false, configured: false, storageConfigured: false });
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const onUnauthorized = useCallback(() => {
    setMe(current => (current ? { ...current, authenticated: false } : current));
    notify({ tone: 'error', title: 'Session expired', message: 'Sign in again to continue.' });
  }, [notify]);

  const authenticated = Boolean(me?.authenticated);

  const content = useContent({
    enabled: authenticated,
    onUnauthorized,
    onPublished: state => {
      notify({
        tone: state.deployTriggered ? 'success' : 'info',
        title: state.deployTriggered ? 'Published' : 'Published — rebuild needed',
        message: state.message
      });
    }
  });

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    api
      .getInquiries()
      .then(data => {
        if (cancelled) return;
        setNewInquiryCount(data.inquiries.filter(row => row.status === 'new').length);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authenticated, tab]);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      await api.login(email, password);
      await refreshMe();
    },
    [refreshMe]
  );

  const handleLogout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Cookie may already be gone.
    }
    setMe(current => (current ? { ...current, authenticated: false } : current));
  }, []);

  const handlePublish = useCallback(async () => {
    const result = await content.publish();
    if (!result.ok) {
      notify({ tone: 'error', title: 'Publish failed', message: result.message });
    }
  }, [content, notify]);

  const handleReload = useCallback(() => {
    if (
      content.dirty &&
      !window.confirm('Reload the draft? Unsaved edits in this tab will be lost.')
    ) {
      return;
    }
    void content.reload();
  }, [content]);

  const savedLabel = useMemo(() => {
    if (content.loading) return 'Loading…';
    if (content.conflict) return 'Conflict — reload';
    if (content.status === 'saving' || content.dirty) return 'Saving…';
    if (content.status === 'error') return 'Save failed';
    if (content.savedAt) return `Saved ${formatRelative(content.savedAt)}`;
    return 'All changes saved';
  }, [content.conflict, content.dirty, content.loading, content.savedAt, content.status]);

  if (checking) {
    return (
      <div className="adm-boot">
        <Loader2 size={26} className="adm-spin" />
        <span>Loading Care4 CMS…</span>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <LoginScreen
        configured={me?.configured ?? false}
        storageConfigured={me?.storageConfigured ?? false}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className={`adm-shell${navOpen ? ' is-nav-open' : ''}`}>
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <span className="adm-brand-mark">C4</span>
          <span className="adm-brand-copy">
            <strong>Care4 CMS</strong>
            <small>Catalogue manager</small>
          </span>
        </div>

        <nav className="adm-nav" aria-label="Admin sections">
          {TABS.map(item => (
            <button
              key={item.id}
              type="button"
              className={`adm-nav-item${tab === item.id ? ' is-active' : ''}`}
              onClick={() => {
                setTab(item.id);
                setNavOpen(false);
              }}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.id === 'inquiries' && newInquiryCount > 0 && (
                <span className="adm-nav-count">{newInquiryCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="adm-sidebar-foot">
          <a href="/" target="_blank" rel="noreferrer" className="adm-site-link">
            View live site <ArrowUpRight size={15} />
          </a>
          <button type="button" className="adm-nav-item adm-nav-item-quiet" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <button
            type="button"
            className="adm-menu-btn"
            aria-label="Toggle navigation"
            onClick={() => setNavOpen(open => !open)}
          >
            <Menu size={20} />
          </button>

          <div className={`adm-save-state adm-save-${content.status}`} aria-live="polite">
            {content.status === 'saving' || content.dirty ? (
              <Loader2 size={15} className="adm-spin" />
            ) : content.status === 'error' || content.conflict ? (
              <AlertTriangle size={15} />
            ) : (
              <CheckCircle2 size={15} />
            )}
            <span>{savedLabel}</span>
          </div>

          <div className="adm-topbar-actions">
            <button
              type="button"
              className="adm-btn adm-btn-secondary adm-btn-sm"
              onClick={handleReload}
              disabled={content.loading}
            >
              Reload
            </button>
            <button
              type="button"
              className="adm-btn adm-btn-accent adm-btn-md"
              onClick={handlePublish}
              disabled={content.publishing || content.loading}
            >
              {content.publishing ? (
                <>
                  <Loader2 size={16} className="adm-spin" /> Publishing…
                </>
              ) : (
                <>
                  <CloudUpload size={16} /> Publish changes
                </>
              )}
            </button>
          </div>
        </header>

        {content.publishState?.publishedAt && (
          <div className="adm-publish-strip">
            <ShieldCheck size={15} />
            <span>
              Last published {formatRelative(content.publishState.publishedAt)}
              {content.publishState.deployTriggered
                ? ' — live rebuild triggered.'
                : ' — rebuild not triggered.'}
            </span>
          </div>
        )}

        {content.loadError && (
          <div className="adm-alert">
            <AlertTriangle size={17} />
            <div>
              <strong>Could not load content</strong>
              <p>{content.loadError}</p>
            </div>
          </div>
        )}

        {content.saveError && (
          <div className="adm-alert adm-alert-error">
            <AlertTriangle size={17} />
            <div>
              <strong>Save failed</strong>
              <p>{content.saveError}</p>
            </div>
          </div>
        )}

        {content.conflict && (
          <div className="adm-alert adm-alert-error">
            <AlertTriangle size={17} />
            <div>
              <strong>Another tab saved newer changes</strong>
              <p>Reload to fetch the latest draft before editing again.</p>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-secondary adm-btn-sm"
              onClick={() => void content.reload()}
            >
              Reload draft
            </button>
          </div>
        )}

        <main className="adm-content">
          {content.loading ? (
            <div className="adm-page-loading">
              <Loader2 size={24} className="adm-spin" />
              <span>Loading catalogue…</span>
            </div>
          ) : !content.content ? (
            <div className="adm-empty">
              <strong>Could not load the catalogue</strong>
              <p>{content.loadError ?? 'The CMS content is unavailable right now.'}</p>
              <button
                type="button"
                className="adm-btn adm-btn-primary adm-btn-sm"
                onClick={() => void content.reload()}
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {tab === 'products' && (
                <ProductsView content={content.content} update={content.update} notify={notify} />
              )}
              {tab === 'taxonomy' && (
                <TaxonomyView content={content.content} update={content.update} notify={notify} />
              )}
              {tab === 'media' && <MediaView notify={notify} />}
              {tab === 'inquiries' && (
                <InquiriesView notify={notify} onCountChange={setNewInquiryCount} />
              )}
              {tab === 'settings' && (
                <SettingsView
                  me={me}
                  content={content.content}
                  publishState={content.publishState}
                  notify={notify}
                  onReload={content.reload}
                  onDiscardDraft={content.discardDraft}
                />
              )}
            </>
          )}
        </main>
      </div>

      {navOpen && (
        <button
          type="button"
          className="adm-nav-scrim"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <div className="adm-toasts" role="status" aria-live="polite">
        {toasts.map(toast => (
          <div key={toast.id} className={`adm-toast adm-toast-${toast.tone}`}>
            {toast.tone === 'success' ? (
              <CheckCircle2 size={18} />
            ) : toast.tone === 'error' ? (
              <AlertTriangle size={18} />
            ) : (
              <ShieldCheck size={18} />
            )}
            <div>
              <strong>{toast.title}</strong>
              {toast.message && <p>{toast.message}</p>}
            </div>
            <button
              type="button"
              className="adm-toast-close"
              aria-label="Dismiss"
              onClick={() => setToasts(current => current.filter(item => item.id !== toast.id))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
