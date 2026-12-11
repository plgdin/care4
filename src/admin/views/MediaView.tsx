import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  Upload
} from 'lucide-react';
import { ApiError, api, getSiteImages, type MediaBlob } from '../api';
import { Button, EmptyState, SectionHeader, formatBytes } from '../components/ui';
import { formatRelative } from '../helpers';

interface MediaViewProps {
  notify: (toast: { tone: 'success' | 'error' | 'info'; title: string; message?: string }) => void;
}

export function MediaView({ notify }: MediaViewProps) {
  const [uploads, setUploads] = useState<MediaBlob[]>([]);
  const [siteImages, setSiteImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<'uploads' | 'site'>('uploads');
  const [copied, setCopied] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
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
    void load();
  }, [load]);

  const uploadFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, 10);
    if (list.length === 0) return;
    setUploading(true);
    let uploaded = 0;
    for (const file of list) {
      try {
        await api.uploadMedia(file);
        uploaded += 1;
      } catch (error) {
        notify({
          tone: 'error',
          title: `Could not upload ${file.name}`,
          message: error instanceof ApiError ? error.message : 'Try a JPG, PNG or WebP under 4 MB.'
        });
      }
    }
    setUploading(false);
    if (uploaded > 0) {
      notify({
        tone: 'success',
        title: `${uploaded} image${uploaded === 1 ? '' : 's'} uploaded`,
        message: 'Optimised when possible and stored in the public media library.'
      });
      await load();
      setSource('uploads');
    }
    if (fileInput.current) fileInput.current.value = '';
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      window.setTimeout(() => setCopied(current => (current === url ? null : current)), 1600);
    } catch {
      notify({ tone: 'error', title: 'Could not copy', message: 'Copy the URL manually.' });
    }
  };

  const remove = async (blob: MediaBlob) => {
    if (!window.confirm(`Delete ${blob.pathname.split('/').pop()}? This cannot be undone.`)) return;
    try {
      await api.deleteMedia(blob.url);
      notify({ tone: 'success', title: 'Image deleted' });
      await load();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const details = Array.isArray(error.details) ? (error.details as string[]) : [];
        const force = window.confirm(
          `This image is still used in the catalogue:\n\n${details.join(
            '\n'
          )}\n\nDelete it anyway? Those products will show a broken image until fixed.`
        );
        if (force) {
          try {
            await api.deleteMedia(blob.url, true);
            notify({ tone: 'success', title: 'Image force-deleted' });
            await load();
          } catch (nested) {
            notify({
              tone: 'error',
              title: 'Delete failed',
              message: nested instanceof Error ? nested.message : 'Unknown error'
            });
          }
        }
        return;
      }
      notify({
        tone: 'error',
        title: 'Delete failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  const needle = query.trim().toLowerCase();
  const filteredUploads = uploads.filter(blob =>
    needle ? blob.pathname.toLowerCase().includes(needle) : true
  );
  const filteredSite = siteImages.filter(url => (needle ? url.toLowerCase().includes(needle) : true));

  const totalBytes = uploads.reduce((sum, blob) => sum + blob.size, 0);

  return (
    <div className="adm-page">
      <SectionHeader
        title="Media library"
        description="Uploaded images are stored in the public Vercel Blob store and can be reused anywhere on the site."
        actions={
          <Button
            variant="primary"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 size={16} className="adm-spin" /> : <Upload size={16} />}
            {uploading ? 'Uploading…' : 'Upload images'}
          </Button>
        }
      />

      <div
        className={`adm-dropzone${dragging ? ' is-dragging' : ''}`}
        onDragOver={event => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={event => {
          event.preventDefault();
          setDragging(false);
          if (event.dataTransfer.files.length > 0) void uploadFiles(event.dataTransfer.files);
        }}
      >
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
          multiple
          hidden
          onChange={event => {
            if (event.target.files) void uploadFiles(event.target.files);
          }}
        />
        <span className="adm-dropzone-icon">
          <Upload size={20} />
        </span>
        <div>
          <strong>Drop images here, or click to browse</strong>
          <p>JPG, PNG, WebP, AVIF or HEIC · up to 4 MB each · optimised to WebP when available.</p>
        </div>
      </div>

      <div className="adm-media-stats">
        <span>
          <strong>{uploads.length}</strong> uploaded files
        </span>
        <span>
          <strong>{formatBytes(totalBytes)}</strong> used
        </span>
        <span>
          <strong>{siteImages.length}</strong> bundled site images
        </span>
      </div>

      <div className="adm-media-toolbar">
        <div className="adm-segmented" role="group" aria-label="Media source">
          <button
            type="button"
            className={source === 'uploads' ? 'is-active' : ''}
            onClick={() => setSource('uploads')}
          >
            Uploads
          </button>
          <button
            type="button"
            className={source === 'site' ? 'is-active' : ''}
            onClick={() => setSource('site')}
          >
            Site images
          </button>
        </div>
        <div className="adm-search">
          <Search size={15} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search images…"
            aria-label="Search media"
          />
        </div>
      </div>

      {loading ? (
        <div className="adm-page-loading">
          <Loader2 size={22} className="adm-spin" /> Loading media…
        </div>
      ) : source === 'uploads' ? (
        filteredUploads.length === 0 ? (
          <EmptyState
            title={uploads.length === 0 ? 'No uploads yet' : 'No matching uploads'}
            description={
              uploads.length === 0
                ? 'Upload a product photo to get started. Images are optimised automatically.'
                : 'Try a different search term.'
            }
            action={
              uploads.length === 0 ? (
                <Button variant="primary" onClick={() => fileInput.current?.click()}>
                  <Upload size={15} /> Upload your first image
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="adm-media-grid">
            {filteredUploads.map(blob => (
              <figure key={blob.pathname} className="adm-media-card">
                <div className="adm-media-card-image">
                  <img src={blob.url} alt="" loading="lazy" />
                </div>
                <figcaption>
                  <strong title={blob.pathname}>{blob.pathname.split('/').pop()}</strong>
                  <span>
                    {formatBytes(blob.size)} · {formatRelative(blob.uploadedAt)}
                  </span>
                </figcaption>
                <div className="adm-media-card-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={() => void copy(blob.url)}
                  >
                    {copied === blob.url ? <Check size={14} /> : <Copy size={14} />}
                    {copied === blob.url ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    className="adm-icon-btn adm-icon-btn-danger"
                    aria-label="Delete image"
                    onClick={() => void remove(blob)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </figure>
            ))}
          </div>
        )
      ) : filteredSite.length === 0 ? (
        <EmptyState
          title="No matching site images"
          description="Bundled images live in /public/images. Try a different search term."
        />
      ) : (
        <div className="adm-media-grid">
          {filteredSite.map(url => (
            <figure key={url} className="adm-media-card">
              <div className="adm-media-card-image">
                <img src={url} alt="" loading="lazy" />
              </div>
              <figcaption>
                <strong title={url}>{url.split('/').pop()}</strong>
                <span>Bundled with the site</span>
              </figcaption>
              <div className="adm-media-card-actions">
                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm"
                  onClick={() => void copy(url)}
                >
                  {copied === url ? <Check size={14} /> : <Copy size={14} />}
                  {copied === url ? 'Copied' : 'Copy URL'}
                </button>
              </div>
            </figure>
          ))}
        </div>
      )}

      {!loading && source === 'site' && filteredSite.length > 0 && (
        <p className="adm-media-note">
          <ImageIcon size={14} /> Site images are versioned with the code and cannot be deleted here.
        </p>
      )}
    </div>
  );
}
