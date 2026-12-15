import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useAccessibleModal } from '../hooks/useAccessibleModal';

interface ImageLightboxModalProps {
  isOpen: boolean;
  images: string[];
  activeIndex: number;
  title: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
const ZOOM_STEP = 0.5;

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  isOpen,
  images,
  activeIndex,
  title,
  onIndexChange,
  onClose
}) => {
  const dialogRef = useAccessibleModal(isOpen && images.length > 0, onClose);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const safeIndex = images.length > 0 ? ((activeIndex % images.length) + images.length) % images.length : 0;
  const currentSrc = images[safeIndex];

  // Reset zoom and pan whenever popup opens or active image changes
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [isOpen, safeIndex]);

  // Arrow-key navigation between gallery images
  useEffect(() => {
    if (!isOpen || images.length <= 1) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onIndexChange((safeIndex - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onIndexChange((safeIndex + 1) % images.length);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, images.length, safeIndex, onIndexChange]);

  if (!isOpen || !currentSrc) return null;

  const updateZoom = (next: number) => {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1) {
      setPan({ x: 0, y: 0 });
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    updateZoom(zoom + delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
    }
    setPan({ x: drag.origX + dx, y: drag.origY + dy });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag && drag.id === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
    }
  };

  const handleImageClick = () => {
    if (dragRef.current?.moved) return;
    updateZoom(zoom > 1 ? 1 : 2);
  };

  return (
    <div className="ilb-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="ilb-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`${title} image viewer`}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
      >
        <header className="ilb-header">
          <div className="ilb-title-wrap">
            <span className="ilb-title">{title}</span>
            {images.length > 1 && (
              <span className="ilb-count">
                {safeIndex + 1} / {images.length}
              </span>
            )}
          </div>

          <div className="ilb-controls">
            <button
              type="button"
              className="ilb-btn"
              onClick={() => updateZoom(zoom - ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              title="Zoom out"
            >
              <ZoomOut size={17} />
            </button>
            <span className="ilb-zoom-pct">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="ilb-btn"
              onClick={() => updateZoom(zoom + ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              title="Zoom in"
            >
              <ZoomIn size={17} />
            </button>
            <button
              type="button"
              className="ilb-btn"
              onClick={() => updateZoom(1)}
              disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
              aria-label="Reset zoom"
              title="Reset zoom"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              className="ilb-btn ilb-close"
              onClick={onClose}
              aria-label="Close image popup"
              title="Close (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div
          className={`ilb-stage ${zoom > 1 ? 'is-zoomed' : ''} ${dragging ? 'is-dragging' : ''}`}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {images.length > 1 && (
            <button
              type="button"
              className="ilb-nav ilb-prev"
              onClick={() => onIndexChange((safeIndex - 1 + images.length) % images.length)}
              aria-label="Previous image"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <img
            src={currentSrc}
            alt={`${title} enlarged view`}
            className="ilb-img"
            draggable={false}
            onClick={handleImageClick}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`
            }}
          />

          {images.length > 1 && (
            <button
              type="button"
              className="ilb-nav ilb-next"
              onClick={() => onIndexChange((safeIndex + 1) % images.length)}
              aria-label="Next image"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>

        <footer className="ilb-footer">
          <span>
            {zoom > 1
              ? 'Drag to pan · Scroll or click image to zoom out'
              : 'Click image or scroll to zoom in'}
          </span>
        </footer>
      </div>

      <style>{`
        .ilb-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(8, 15, 28, 0.86);
          backdrop-filter: blur(8px);
          z-index: 1200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: ilbFadeIn 0.18s ease-out;
        }
        @keyframes ilbFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .ilb-dialog {
          width: min(1100px, 100%);
          height: min(90vh, 840px);
          background: #0f172a;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
          outline: none;
        }
        .ilb-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 18px;
          background: rgba(15, 23, 42, 0.96);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          color: #f8fafc;
        }
        .ilb-title-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .ilb-title {
          font-size: 0.96rem;
          font-weight: 700;
          color: #ffffff;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ilb-count {
          font-size: 0.78rem;
          font-weight: 600;
          color: #cbd5e1;
          background: rgba(255, 255, 255, 0.1);
          padding: 3px 9px;
          border-radius: 9999px;
          flex-shrink: 0;
        }
        .ilb-controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .ilb-btn {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.15s ease, border-color 0.15s ease;
        }
        .ilb-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.35);
        }
        .ilb-btn:disabled {
          opacity: 0.38;
          cursor: not-allowed;
        }
        .ilb-close {
          margin-left: 4px;
        }
        .ilb-zoom-pct {
          min-width: 46px;
          text-align: center;
          font-size: 0.82rem;
          font-weight: 700;
          color: #e2e8f0;
          font-variant-numeric: tabular-nums;
        }
        .ilb-stage {
          position: relative;
          flex: 1;
          min-height: 0;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: radial-gradient(circle at center, #1e293b 0%, #0b1220 100%);
          cursor: zoom-in;
          touch-action: none;
          user-select: none;
        }
        .ilb-stage.is-zoomed {
          cursor: grab;
        }
        .ilb-stage.is-dragging {
          cursor: grabbing;
        }
        .ilb-img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 8px;
          box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .ilb-stage.is-dragging .ilb-img {
          transition: none;
        }
        .ilb-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 2;
          width: 42px;
          height: 42px;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(15, 23, 42, 0.78);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.15s ease, transform 0.15s ease;
        }
        .ilb-nav:hover {
          background: rgba(2, 52, 141, 0.9);
          transform: translateY(-50%) scale(1.06);
        }
        .ilb-prev { left: 16px; }
        .ilb-next { right: 16px; }
        .ilb-footer {
          padding: 9px 18px;
          background: rgba(15, 23, 42, 0.96);
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          text-align: center;
          font-size: 0.78rem;
          color: #94a3b8;
          font-weight: 500;
        }
        @media (max-width: 640px) {
          .ilb-backdrop {
            padding: 0;
          }
          .ilb-dialog {
            width: 100%;
            height: 100vh;
            height: 100dvh;
            border-radius: 0;
            border: none;
          }
          .ilb-btn {
            width: 40px;
            height: 40px;
          }
        }
      `}</style>
    </div>
  );
};

