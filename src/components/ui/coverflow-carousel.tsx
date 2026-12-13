"use client";

import * as React from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export interface CoverflowSlide {
  id?: string;
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  width?: number;
  height?: number;
  meta?: { label: string; value: string }[];
}

export interface CoverflowCarouselProps {
  slides: CoverflowSlide[];
  /** Degrees the first neighbour tilts. */
  rotate?: number;
  /** How far the first neighbour recedes, as a fraction of card width. */
  depth?: number;
  /** Viewer distance as a multiple of card width — smaller is a wider lens. */
  perspective?: number;
  /** Exponent on distance. Below 1 the rake eases off as cards travel out. */
  falloff?: number;
  /** Opacity lost per step from the centre. */
  fade?: number;
  /** Any CSS length. Everything else is derived from it, so the rake scales. */
  cardWidth?: string;
  /** Space between cards, as a fraction of card width. */
  gap?: number;
  loop?: boolean;
  showCaption?: boolean;
  showPagination?: boolean;
  showNavigation?: boolean;
  /** Called when the active centered slide (or its Explore CTA) is tapped. */
  onSlideSelect?: (slide: CoverflowSlide, index: number) => void;
  /** Names the carousel for assistive tech. */
  label?: string;
  className?: string;
  cardClassName?: string;
}

export function CoverflowCarousel({
  slides,
  rotate = 44,
  depth = 0.6,
  perspective = 3,
  falloff = 0.56,
  fade = 0.14,
  cardWidth = "clamp(185px, 56vw, 240px)",
  gap = 0.06,
  loop = true,
  showCaption = true,
  showPagination = true,
  showNavigation = true,
  onSlideSelect,
  label = "Product categories carousel",
  className,
  cardClassName,
}: CoverflowCarouselProps) {
  const count = slides.length;

  const frameRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  /** Fractional card index at the centre. The single source of truth. */
  const posRef = React.useRef(0);
  /** Where the current settle is headed. */
  const targetRef = React.useRef(0);
  const widthRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const dragRef = React.useRef<{
    id: number;
    x: number;
    startX: number;
    moved: boolean;
    pos: number;
    v: number;
    t: number;
  } | null>(null);

  const [selected, setSelected] = React.useState(0);

  /** Nearest whole card, folded back into 0..count-1. */
  const indexAt = React.useCallback(
    (pos: number) => ((Math.round(pos) % count) + count) % count,
    [count]
  );

  // Paint straight to the DOM for smooth 60fps transforms without React re-renders.
  const paint = React.useCallback(() => {
    const width = widthRef.current;
    if (!width || count === 0) return;
    const pitch = width * (1 + gap);
    const pos = posRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      let offset = index - pos;
      if (loop) {
        offset = ((offset % count) + count) % count;
        if (offset > count / 2) offset -= count;
      }

      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, falloff);
      const tilt = Math.min(rotate * ramp, 82) * Math.sign(offset);

      card.style.transform =
        `translateX(calc(-50% + ${offset * pitch}px)) ` +
        `translateZ(${-depth * width * ramp}px) rotateY(${-tilt}deg)`;

      const edge = loop ? Math.min(1, Math.max(0, count / 2 - distance)) : 1;
      card.style.opacity = String(Math.max(0, 1 - fade * distance) * edge);
      card.style.zIndex = String(100 - Math.round(distance));
    });
  }, [count, depth, fade, falloff, gap, loop, rotate]);

  const settle = React.useCallback(
    (target: number) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      setSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [indexAt, paint]
  );

  const clamp = React.useCallback(
    (pos: number) => (loop ? pos : Math.max(0, Math.min(count - 1, pos))),
    [count, loop]
  );

  const goTo = React.useCallback(
    (index: number) => {
      const target = loop
        ? index + Math.round((targetRef.current - index) / count) * count
        : index;
      settle(clamp(target));
    },
    [clamp, count, loop, settle]
  );

  const nudge = React.useCallback(
    (by: number) => settle(clamp(Math.round(targetRef.current) + by)),
    [clamp, settle]
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    targetRef.current = posRef.current;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      startX: event.clientX,
      moved: false,
      pos: posRef.current,
      v: 0,
      t: performance.now(),
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;

    if (Math.abs(event.clientX - drag.startX) > 6) {
      drag.moved = true;
    }

    const pitch = widthRef.current * (1 + gap);
    if (!pitch) return;

    const now = performance.now();
    const previous = posRef.current;
    posRef.current = clamp(drag.pos - (event.clientX - drag.x) / pitch);
    drag.v = ((posRef.current - previous) / Math.max(now - drag.t, 1)) * 1000;
    drag.t = now;

    const index = indexAt(posRef.current);
    if (index !== selected) setSelected(index);
    paint();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const wasTap = !drag.moved;
    dragRef.current = null;

    if (wasTap) {
      const clickedCard = cardRefs.current.findIndex((card) =>
        card?.contains(event.target as Node)
      );
      if (clickedCard !== -1) {
        if (clickedCard === selected) {
          onSlideSelect?.(slides[selected], selected);
        } else {
          goTo(clickedCard);
        }
        return;
      }
    }

    const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
    settle(clamp(Math.round(posRef.current + carried)));
  };

  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      widthRef.current = card.offsetWidth;
      paint();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [paint]);

  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const active = slides[selected];

  return (
    <div
      className={`cf-root${className ? ` ${className}` : ""}`}
      style={{ ["--cf-card" as string]: cardWidth }}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="cf-stage">
        <div
          ref={frameRef}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudge(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              nudge(1);
            } else if (event.key === "Enter" || event.key === " ") {
              if (active) {
                event.preventDefault();
                onSlideSelect?.(active, selected);
              }
            }
          }}
          className="cf-frame"
          style={{
            perspective: `calc(var(--cf-card) * ${perspective})`,
            touchAction: "pan-y",
          }}
        >
          <div className="cf-track">
            {slides.map((slide, index) => (
              <div
                key={slide.id ?? index}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}: ${slide.title ?? slide.alt}`}
                className={`cf-card${index === selected ? " is-active" : ""}${cardClassName ? ` ${cardClassName}` : ""}`}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  width={slide.width ?? 640}
                  height={slide.height ?? 478}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="cf-card-img"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {showCaption && active?.title && (
        <div key={selected} className="cf-caption">
          <h3 className="cf-caption-title">{active.title}</h3>
          {active.subtitle && (
            <p className="cf-caption-subtitle">{active.subtitle}</p>
          )}
          {onSlideSelect && (
            <button
              type="button"
              className="cf-explore-btn"
              onClick={() => onSlideSelect(active, selected)}
            >
              <span>Explore {active.title}</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      )}

      {(showPagination || showNavigation) && (
        <div className="cf-controls">
          {showNavigation && (
            <button
              type="button"
              aria-label="Previous category"
              onClick={() => nudge(-1)}
              disabled={!loop && selected === 0}
              className="cf-nav-btn"
            >
              <ChevronLeft size={18} />
            </button>
          )}

          {showPagination && (
            <div className="cf-dots" role="tablist" aria-label="Category slide indicators">
              {slides.map((slide, index) => (
                <button
                  key={slide.id ?? index}
                  type="button"
                  role="tab"
                  aria-label={`Show ${slide.title ?? `slide ${index + 1}`}`}
                  aria-selected={index === selected}
                  aria-current={index === selected}
                  onClick={() => goTo(index)}
                  className={`cf-dot${index === selected ? " active" : ""}`}
                />
              ))}
            </div>
          )}

          {showNavigation && (
            <button
              type="button"
              aria-label="Next category"
              onClick={() => nudge(1)}
              disabled={!loop && selected === count - 1}
              className="cf-nav-btn"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      )}

      <style>{`
        .cf-root {
          width: 100%;
        }
        .cf-stage {
          position: relative;
        }
        .cf-frame {
          cursor: grab;
          overflow: hidden;
          padding: 26px 0 28px;
          outline: none;
        }
        .cf-frame:active {
          cursor: grabbing;
        }
        .cf-frame:focus-visible {
          box-shadow: 0 0 0 2px var(--color-primary, #02348d);
          border-radius: 16px;
        }
        .cf-track {
          position: relative;
          height: var(--cf-card);
          transform-style: preserve-3d;
          user-select: none;
          -webkit-user-select: none;
        }
        .cf-card {
          position: absolute;
          left: 50%;
          top: 0;
          width: var(--cf-card);
          aspect-ratio: 1 / 1;
          overflow: hidden;
          border-radius: 16px;
          background: #ffffff;
          border: 1.5px solid rgba(2, 52, 141, 0.12);
          box-shadow: 0 14px 30px -10px rgba(16, 40, 67, 0.22);
          will-change: transform, opacity;
          cursor: pointer;
        }
        .cf-card.is-active {
          border-color: rgba(2, 52, 141, 0.28);
          box-shadow: 0 18px 36px -10px rgba(16, 40, 67, 0.28);
        }
        .cf-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }
        .cf-caption {
          margin-top: 4px;
          padding: 0 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          animation: cfFadeIn 0.24s ease-out;
        }
        @keyframes cfFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .cf-caption-title {
          font-family: var(--font-heading);
          font-size: 22px;
          font-weight: 700;
          color: var(--color-navy-dark, #102843);
          line-height: 1.25;
          margin: 0;
        }
        .cf-caption-subtitle {
          font-family: var(--font-body);
          font-size: 14.5px;
          line-height: 1.5;
          color: var(--color-text-secondary, #475569);
          margin: 6px 0 14px;
          max-width: 300px;
        }
        .cf-explore-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 40px;
          padding: 9px 18px;
          border-radius: 9999px;
          background: var(--color-primary, #02348d);
          color: #ffffff;
          font-family: var(--font-body);
          font-size: 13.5px;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(2, 52, 141, 0.22);
          transition: background-color 0.15s ease, transform 0.15s ease;
        }
        .cf-explore-btn:active {
          transform: scale(0.98);
        }
        .cf-controls {
          margin-top: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        .cf-nav-btn {
          width: 40px;
          height: 40px;
          border-radius: 9999px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: var(--color-navy-dark, #102843);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(16, 40, 67, 0.08);
          transition: background-color 0.15s ease, opacity 0.15s ease;
        }
        .cf-nav-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .cf-dots {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cf-dot {
          width: 8px;
          height: 8px;
          border-radius: 9999px;
          background: #cbd5e1;
          transition: width 0.2s ease, background-color 0.2s ease;
        }
        .cf-dot.active {
          width: 22px;
          background: var(--color-accent-red, #d91b2a);
        }
      `}</style>
    </div>
  );
}
