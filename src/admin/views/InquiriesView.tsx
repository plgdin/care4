import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCheck,
  Download,
  Inbox,
  Loader2,
  Mail,
  Phone,
  Search,
  Trash2
} from 'lucide-react';
import { api, type InquiryRow } from '../api';
import { Badge, Button, EmptyState, SectionHeader } from '../components/ui';
import { formatRelative } from '../helpers';

interface InquiriesViewProps {
  notify: (toast: { tone: 'success' | 'error' | 'info'; title: string; message?: string }) => void;
  onCountChange: (count: number) => void;
}

const STATUS_LABEL: Record<InquiryRow['status'], string> = {
  new: 'New',
  read: 'Read',
  archived: 'Archived'
};

export function InquiriesView({ notify, onCountChange }: InquiriesViewProps) {
  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'all' | InquiryRow['status']>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getInquiries();
      setRows(data.inquiries);
      onCountChange(data.inquiries.filter(row => row.status === 'new').length);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load inquiries');
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      new: rows.filter(row => row.status === 'new').length,
      read: rows.filter(row => row.status === 'read').length,
      archived: rows.filter(row => row.status === 'archived').length
    }),
    [rows]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter(row => {
      if (status !== 'all' && row.status !== status) return false;
      if (!needle) return true;
      return [row.name, row.company, row.email, row.phone, row.message, row.industry]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, status, query]);

  const active = rows.find(row => row.id === selected) ?? null;

  const changeStatus = async (row: InquiryRow, next: InquiryRow['status']) => {
    setBusy(true);
    try {
      await api.updateInquiry(row.pathname, next);
      setRows(current =>
        current.map(item => (item.id === row.id ? { ...item, status: next } : item))
      );
      onCountChange(
        rows.filter(item => (item.id === row.id ? next : item.status) === 'new').length
      );
    } catch (caught) {
      notify({
        tone: 'error',
        title: 'Could not update inquiry',
        message: caught instanceof Error ? caught.message : undefined
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row: InquiryRow) => {
    if (!window.confirm(`Delete the inquiry from ${row.name}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api.deleteInquiry(row.pathname);
      const next = rows.filter(item => item.id !== row.id);
      setRows(next);
      onCountChange(next.filter(item => item.status === 'new').length);
      setSelected(null);
      notify({ tone: 'success', title: 'Inquiry deleted' });
    } catch (caught) {
      notify({
        tone: 'error',
        title: 'Could not delete inquiry',
        message: caught instanceof Error ? caught.message : undefined
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-page adm-page-full">
      <SectionHeader
        title="Inquiry inbox"
        description="Quote requests and contact messages submitted from the public site."
        actions={
          <a className="adm-btn adm-btn-secondary adm-btn-sm" href={api.exportInquiriesUrl}>
            <Download size={15} /> Export CSV
          </a>
        }
      />

      <div className="adm-inbox-toolbar">
        <div className="adm-segmented" role="group" aria-label="Filter by status">
          {(['all', 'new', 'read', 'archived'] as const).map(key => (
            <button
              key={key}
              type="button"
              className={status === key ? 'is-active' : ''}
              onClick={() => setStatus(key)}
            >
              {key === 'all' ? 'All' : STATUS_LABEL[key]}
              <span className="adm-segmented-count">{counts[key]}</span>
            </button>
          ))}
        </div>
        <div className="adm-search">
          <Search size={15} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search name, company, email…"
            aria-label="Search inquiries"
          />
        </div>
      </div>

      {loading ? (
        <div className="adm-page-loading">
          <Loader2 size={22} className="adm-spin" /> Loading inquiries…
        </div>
      ) : error ? (
        <div className="adm-alert adm-alert-error">
          <p>{error}</p>
          <Button size="sm" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={rows.length === 0 ? 'No inquiries yet' : 'Nothing in this view'}
          description={
            rows.length === 0
              ? 'New quote requests and contact messages from the website will appear here.'
              : 'Try a different filter or search term.'
          }
          action={
            <Button size="sm" variant="secondary" onClick={() => void load()}>
              Refresh
            </Button>
          }
        />
      ) : (
        <div className="adm-inbox">
          <div className="adm-inbox-list">
            {filtered.map(row => (
              <button
                key={row.id}
                type="button"
                className={`adm-inbox-row${row.id === selected ? ' is-active' : ''}${
                  row.status === 'new' ? ' is-new' : ''
                }`}
                onClick={() => setSelected(row.id)}
              >
                <span className={`adm-inbox-dot adm-inbox-dot-${row.status}`} aria-hidden="true" />
                <span className="adm-inbox-row-copy">
                  <span className="adm-inbox-row-top">
                    <strong>{row.name}</strong>
                    <em>{formatRelative(row.createdAt)}</em>
                  </span>
                  <span className="adm-inbox-row-sub">
                    {row.company || row.email || row.phone || 'No company'} · {row.type === 'quote' ? 'Quote request' : 'Contact'}
                  </span>
                  <span className="adm-inbox-snippet">{row.message || 'No message'}</span>
                </span>
                {row.status === 'new' && <Badge tone="red">New</Badge>}
              </button>
            ))}
          </div>

          <div className="adm-inbox-detail">
            {active ? (
              <>
                <header className="adm-inbox-detail-head">
                  <div>
                    <div className="adm-inbox-detail-tags">
                      <Badge tone={active.status === 'new' ? 'red' : active.status === 'archived' ? 'neutral' : 'blue'}>
                        {STATUS_LABEL[active.status]}
                      </Badge>
                      <Badge tone="neutral">
                        {active.type === 'quote' ? 'Quote request' : 'Contact message'}
                      </Badge>
                    </div>
                    <h2>{active.name}</h2>
                    <p>
                      {active.company || 'No company'} · Received {formatRelative(active.createdAt)}
                    </p>
                  </div>
                  <div className="adm-inbox-detail-actions">
                    {active.status !== 'read' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busy}
                        onClick={() => void changeStatus(active, 'read')}
                      >
                        <CheckCheck size={14} /> Mark read
                      </Button>
                    )}
                    {active.status !== 'archived' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busy}
                        onClick={() => void changeStatus(active, 'archived')}
                      >
                        <Archive size={14} /> Archive
                      </Button>
                    )}
                    <button
                      type="button"
                      className="adm-icon-btn adm-icon-btn-danger"
                      aria-label="Delete inquiry"
                      disabled={busy}
                      onClick={() => void remove(active)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </header>

                <div className="adm-inbox-contact-grid">
                  <a href={`mailto:${active.email}`} className={active.email ? '' : 'is-empty'}>
                    <Mail size={15} />
                    <span>{active.email || 'No email'}</span>
                  </a>
                  <a href={`tel:${active.phone}`} className={active.phone ? '' : 'is-empty'}>
                    <Phone size={15} />
                    <span>{active.phone || 'No phone'}</span>
                  </a>
                  <div>
                    <span className="adm-meta-label">Industry</span>
                    <span>{active.industry || '—'}</span>
                  </div>
                  <div>
                    <span className="adm-meta-label">Submitted from</span>
                    <span className="adm-mono">{active.page || '—'}</span>
                  </div>
                </div>

                {active.items.length > 0 && (
                  <div className="adm-inbox-block">
                    <h3>Requested items</h3>
                    <ul className="adm-item-list">
                      {active.items.map((item, index) => (
                        <li key={`${item.name}-${index}`}>
                          <strong>{item.name}</strong>
                          {item.quantity ? <span>Qty {item.quantity}</span> : null}
                          {item.notes ? <em>{item.notes}</em> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="adm-inbox-block">
                  <h3>Message</h3>
                  <p className="adm-inbox-message">{active.message || 'No message provided.'}</p>
                </div>

                <footer className="adm-inbox-foot">
                  <span>ID {active.id.slice(0, 8)}</span>
                  <a className="adm-btn adm-btn-secondary adm-btn-sm" href={`mailto:${active.email}?subject=Re: your Care4 inquiry`}>
                    <Mail size={14} /> Reply by email
                  </a>
                </footer>
              </>
            ) : (
              <div className="adm-editor-empty">
                <span className="adm-editor-empty-icon">
                  <Inbox size={26} />
                </span>
                <h2>Select an inquiry</h2>
                <p>Open a message to read the full request and reply.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
