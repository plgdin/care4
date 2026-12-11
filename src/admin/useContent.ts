import { useCallback, useEffect, useRef, useState } from 'react';
import type { ContentData } from '../data/contentTypes';
import { ApiError, api, type PublishState } from './api';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'conflict';

interface UseContentOptions {
  enabled: boolean;
  onUnauthorized: () => void;
  onPublished: (state: PublishState) => void;
}

const clone = <T,>(value: T): T =>
  typeof structuredClone === 'function'
    ? structuredClone(value)
    : (JSON.parse(JSON.stringify(value)) as T);

export function useContent({ enabled, onUnauthorized, onPublished }: UseContentOptions) {
  const [content, setContentState] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [publishState, setPublishState] = useState<PublishState | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const contentRef = useRef<ContentData | null>(null);
  const etagRef = useRef<string | null>(null);
  const revisionRef = useRef(0);
  const savingRef = useRef(false);
  const dirtyRef = useRef(false);
  const conflictRef = useRef(false);

  const applyContent = useCallback((next: ContentData | null) => {
    contentRef.current = next;
    setContentState(next);
  }, []);

  const load = useCallback(
    async (options: { silent?: boolean } = {}) => {
      if (!options.silent) setLoading(true);
      setLoadError(null);
      try {
        const response = await api.getContent();
        applyContent(response.content);
        etagRef.current = response.etag;
        setSavedAt(response.savedAt);
        setPublishState(response.publishState);
        setDirty(false);
        dirtyRef.current = false;
        setConflict(false);
        conflictRef.current = false;
        setStatus('idle');
        setSaveError(null);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          onUnauthorized();
          return;
        }
        setLoadError(error instanceof Error ? error.message : 'Could not load content');
      } finally {
        setLoading(false);
      }
    },
    [applyContent, onUnauthorized]
  );

  useEffect(() => {
    if (!enabled) return;
    void load();
  }, [enabled, load]);

  const update = useCallback((updater: (draft: ContentData) => ContentData) => {
    const current = contentRef.current;
    if (!current || conflictRef.current) return;
    const next = updater(clone(current));
    revisionRef.current += 1;
    applyContent(next);
    setDirty(true);
    dirtyRef.current = true;
    setStatus('saving');
  }, [applyContent]);

  const save = useCallback(async (): Promise<boolean> => {
    if (!contentRef.current || savingRef.current || conflictRef.current) return !dirtyRef.current;

    savingRef.current = true;
    const revision = revisionRef.current;
    setStatus('saving');
    setSaveError(null);

    try {
      const response = await api.saveContent(contentRef.current, etagRef.current);
      etagRef.current = response.etag;
      setSavedAt(response.savedAt);
      if (revision === revisionRef.current) {
        setDirty(false);
        dirtyRef.current = false;
        setStatus('saved');
      } else {
        // Edits landed while the save was in flight — save again shortly.
        setStatus('saving');
        setRetryTick(tick => tick + 1);
      }
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        onUnauthorized();
        return false;
      }
      if (error instanceof ApiError && error.status === 409) {
        setConflict(true);
        conflictRef.current = true;
        setStatus('conflict');
        return false;
      }
      setStatus('error');
      const apiError = error instanceof ApiError ? error : null;
      const detailText =
        apiError && Array.isArray(apiError.details)
          ? ` ${(apiError.details as unknown[]).map(String).join(' ')}`
          : '';
      setSaveError(
        `${error instanceof Error ? error.message : 'Could not save'}${detailText}`.slice(0, 900)
      );
      return false;
    } finally {
      savingRef.current = false;
    }
  }, [onUnauthorized]);

  useEffect(() => {
    if (!dirty || !content || savingRef.current || conflict) return;
    const timer = window.setTimeout(() => {
      void save();
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [content, dirty, save, conflict, retryTick]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const publish = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (savingRef.current) {
      const idle = await new Promise<boolean>(resolve => {
        let elapsed = 0;
        const timer = window.setInterval(() => {
          elapsed += 150;
          if (!savingRef.current) {
            window.clearInterval(timer);
            resolve(true);
          } else if (elapsed > 12000) {
            window.clearInterval(timer);
            resolve(false);
          }
        }, 150);
      });
      if (!idle) {
        return { ok: false, message: 'A save is still in progress. Try again in a moment.' };
      }
    }

    if (dirtyRef.current) {
      const saved = await save();
      if (!saved) {
        return { ok: false, message: 'Fix the save error before publishing.' };
      }
    }

    setPublishing(true);
    try {
      const result = await api.publish();
      const state: PublishState = {
        publishedAt: result.publishedAt,
        deployTriggered: result.deployTriggered,
        deployJobId: result.deployJobId,
        message: result.message
      };
      setPublishState(state);
      onPublished(state);
      return { ok: true, message: result.message };
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        onUnauthorized();
        return { ok: false, message: 'Session expired. Sign in again.' };
      }
      if (error instanceof ApiError && Array.isArray(error.details)) {
        return { ok: false, message: (error.details as string[]).join(' ') };
      }
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Publish failed'
      };
    } finally {
      setPublishing(false);
    }
  }, [onPublished, onUnauthorized, save]);

  const discardDraft = useCallback(async () => {
    await api.discardDraft();
    await load({ silent: true });
  }, [load]);

  return {
    content,
    loading,
    loadError,
    status,
    saveError,
    savedAt,
    dirty,
    conflict,
    publishState,
    publishing,
    update,
    save,
    reload: load,
    publish,
    discardDraft
  };
}
