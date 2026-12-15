import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, ExternalLink, FileText, Image as ImageIcon, Loader2, Search, Upload, X } from 'lucide-react';
import { ApiError, api, getSiteImages, type MediaBlob } from '../api';
import { formatBytes } from './ui';

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  currentUrl?: string;
  notify: (toast: { tone: 'success' | 'error' | 'info'; title: string; message?: string }) => void;
}

export function MediaPicker({ open, onClose, onSelect, currentUrl, notify }: MediaPickerProps) {
  const [uploads, setUploads] = useState<MediaBlob[]>([]);
  const [siteImages, setSiteImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<'all' | 'uploads' | 'site'>('all');
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [media, manifest] = await Promise.all([
        api.getMedia().catch(() => ({ blobs: [] as MediaBlob[] })),
        getSiteImages()
      ]);
      setUploads(media.blobs);
      setSiteImages(manifest.images);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      void load();
    }
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const result = await api.uploadMedia(file);
      notify({
        tone: 'success',
        title: 'Image uploaded',
        message: result.optimized ? 'Converted to WebP automatically.' : 'Stored original format.'
      });
      await load();
      onSelect(result.url);
      onClose();
    } catch (error) {
      notify({
        tone: 'error',
        title: 'Upload failed',
        message: error instanceof ApiError ? error.message : 'Try a smaller JPG, PNG or WebP.'
      });
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  if (!open) return null;

  const needle = query.trim().toLowerCase();
  const filteredUploads = uploads.filter(blob =>
    needle ? blob.pathname.toLowerCase().includes(needle) : true
  );
  const filteredSite = siteImages.filter(url =>
    needle ? url.toLowerCase().includes(needle) : true
  );

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Choose an image">
      <div className="adm-modal adm-modal-wide">
        <header className="adm-modal-head">
          <div>
            <h3>Choose an image</h3>
            <p>Use an existing site image or upload something new.</p>
          </div>
          <button type="button" className="adm-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        <div className="adm-picker-toolbar">
          <div className="adm-search">
            <Search size={15} />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search by filename…"
              aria-label="Search images"
            />
          </div>
          <div className="adm-segmented" role="group" aria-label="Image source">
            {(['all', 'uploads', 'site'] as const).map(key => (
              <button
                key={key}
                type="button"
                className={source === key ? 'is-active' : ''}
                onClick={() => setSource(key)}
              >
                {key === 'all' ? 'All' : key === 'uploads' ? 'Uploads' : 'Site images'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="adm-btn adm-btn-primary adm-btn-sm"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 size={15} className="adm-spin" /> : <Upload size={15} />}
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
            hidden
            onChange={event => void upload(event.target.files?.[0])}
          />
        </div>

        <div className="adm-picker-body">
          {loading ? (
            <div className="adm-picker-empty">
              <Loader2 size={20} className="adm-spin" /> Loading library…
            </div>
          ) : (
            <>
              {source !== 'site' && filteredUploads.length > 0 && (
                <section className="adm-picker-section">
                  <h4>Uploaded media</h4>
                  <div className="adm-picker-grid">
                    {filteredUploads.map(blob => (
                      <button
                        key={blob.pathname}
                        type="button"
                        className={`adm-picker-tile${blob.url === currentUrl ? ' is-selected' : ''}`}
                        onClick={() => {
                          onSelect(blob.url);
                          onClose();
                        }}
                      >
                        <img src={blob.url} alt="" loading="lazy" />
                        <span className="adm-picker-tile-meta">
                          <span>{blob.pathname.split('/').pop()}</span>
                          <em>{formatBytes(blob.size)}</em>
                        </span>
                        {blob.url === currentUrl && (
                          <span className="adm-picker-check">
                            <Check size={13} />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {source !== 'uploads' && filteredSite.length > 0 && (
                <section className="adm-picker-section">
                  <h4>Site images</h4>
                  <div className="adm-picker-grid">
                    {filteredSite.map(url => (
                      <button
                        key={url}
                        type="button"
                        className={`adm-picker-tile${url === currentUrl ? ' is-selected' : ''}`}
                        onClick={() => {
                          onSelect(url);
                          onClose();
                        }}
                      >
                        <img src={url} alt="" loading="lazy" />
                        <span className="adm-picker-tile-meta">
                          <span>{url.split('/').pop()}</span>
                        </span>
                        {url === currentUrl && (
                          <span className="adm-picker-check">
                            <Check size={13} />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {(source === 'all' || source === 'uploads') &&
                !loading &&
                filteredUploads.length === 0 &&
                filteredSite.length === 0 && (
                  <div className="adm-picker-empty">
                    <ImageIcon size={26} />
                    <strong>No images match that search</strong>
                    <p>Try a different term, or upload a new image.</p>
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  notify: MediaPickerProps['notify'];
  hint?: string;
}

export function ImageField({ label, value, onChange, notify, hint }: ImageFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="adm-field">
      <span className="adm-field-label">{label}</span>
      <div className="adm-image-field">
        <div className="adm-image-preview">
          {value ? (
            <img src={value} alt="" />
          ) : (
            <span className="adm-image-placeholder">
              <ImageIcon size={20} />
            </span>
          )}
        </div>
        <div className="adm-image-field-body">
          <input
            className="adm-input"
            value={value}
            onChange={event => onChange(event.target.value)}
            placeholder="/images/example.webp or https://…"
          />
          <div className="adm-image-field-actions">
            <button
              type="button"
              className="adm-btn adm-btn-secondary adm-btn-sm"
              onClick={() => setOpen(true)}
            >
              <ImageIcon size={14} /> Library
            </button>
            <button
              type="button"
              className="adm-btn adm-btn-ghost adm-btn-sm"
              onClick={() => onChange('')}
              disabled={!value}
            >
              Clear
            </button>
          </div>
          {hint && <span className="adm-field-hint">{hint}</span>}
        </div>
      </div>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onChange}
        currentUrl={value}
        notify={notify}
      />
    </div>
  );
}

interface BrochureFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  notify: MediaPickerProps['notify'];
  hint?: string;
}

export function BrochureField({ label, value, onChange, notify, hint }: BrochureFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const listId = useId();
  const inputId = useId();

  useEffect(() => {
    let active = true;
    Promise.all([
      getSiteImages(),
      api.getMedia('brochures').catch(() => ({ blobs: [] as MediaBlob[] }))
    ]).then(([manifest, uploaded]) => {
      if (!active) return;
      const merged = Array.from(
        new Set([...(manifest.brochures ?? []), ...uploaded.blobs.map(blob => blob.url)])
      );
      setOptions(merged);
    });
    return () => {
      active = false;
    };
  }, []);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const result = await api.uploadBrochure(file);
      onChange(result.url);
      setOptions(prev => (prev.includes(result.url) ? prev : [result.url, ...prev]));
      notify({
        tone: 'success',
        title: 'Catalogue PDF uploaded',
        message: result.compressed
          ? `${file.name} (compressed ${formatBytes(result.originalSize)} → ${formatBytes(result.size)})`
          : `${file.name} (${formatBytes(result.size)})`
      });
    } catch (error) {
      notify({
        tone: 'error',
        title: 'PDF upload failed',
        message: error instanceof ApiError ? error.message : 'Choose a PDF up to 50 MB.'
      });
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="adm-field">
      <label className="adm-field-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="adm-image-field-body">
        <input
          id={inputId}
          className="adm-input"
          list={listId}
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder="/brochures/example.pdf or https://…"
        />
        <datalist id={listId}>
          {options.map(url => (
            <option key={url} value={url} />
          ))}
        </datalist>
        <div className="adm-image-field-actions">
          <button
            type="button"
            className="adm-btn adm-btn-secondary adm-btn-sm"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 size={14} className="adm-spin" /> : <Upload size={14} />}
            {uploading ? 'Uploading…' : 'Upload PDF'}
          </button>
          {value && (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn-ghost adm-btn-sm"
            >
              <ExternalLink size={14} /> Open PDF
            </a>
          )}
          <button
            type="button"
            className="adm-btn adm-btn-ghost adm-btn-sm"
            onClick={() => onChange('')}
            disabled={!value}
          >
            <FileText size={14} /> Clear
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onChange={event => void upload(event.target.files?.[0])}
        />
        {hint && <span className="adm-field-hint">{hint}</span>}
      </div>
    </div>
  );
}
