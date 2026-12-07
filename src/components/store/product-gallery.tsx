"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

interface ProductGalleryProps {
  images: string[];
  name: string;
  stock?: number;
}

interface AngleFrame {
  id: string;
  label: string;
  imageIndex: number;
  url: string;
  rotateY: number;
  scale: number;
  origin: string;
}

export function ProductGallery({ images, name, stock }: ProductGalleryProps) {
  const validImages = useMemo(
    () => Array.from(new Set(images.filter(Boolean))),
    [images]
  );
  const displayImages = useMemo(
    () => (validImages.length > 0 ? validImages : ["/images/logo.svg"]),
    [validImages]
  );

  const frames: AngleFrame[] = useMemo(() => {
    const base: AngleFrame[] = displayImages.slice(0, 5).map((url, idx) => ({
      id: `photo-${idx}`,
      label: idx === 0 ? "Front" : `Angle ${idx + 1}`,
      imageIndex: idx,
      url,
      rotateY: 0,
      scale: 1,
      origin: "50% 50%",
    }));

    if (base.length === 1) {
      const url = base[0].url;
      return [
        {
          id: "front",
          label: "Front",
          imageIndex: 0,
          url,
          rotateY: 0,
          scale: 1,
          origin: "50% 50%",
        },
        {
          id: "right",
          label: "Angle 2",
          imageIndex: 0,
          url,
          rotateY: -22,
          scale: 1.08,
          origin: "68% 50%",
        },
        {
          id: "detail",
          label: "Angle 3",
          imageIndex: 0,
          url,
          rotateY: 0,
          scale: 1.5,
          origin: "50% 36%",
        },
      ];
    }

    if (base.length === 2) {
      return [
        base[0],
        base[1],
        {
          id: "angle-tilt",
          label: "Angle 3",
          imageIndex: 1,
          url: base[1].url,
          rotateY: -18,
          scale: 1.06,
          origin: "60% 50%",
        },
      ];
    }

    return base;
  }, [displayImages]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedIndexes, setFailedIndexes] = useState<Record<number, boolean>>(
    {}
  );

  const [spinMode, setSpinMode] = useState(false);
  const [angleDeg, setAngleDeg] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartDegRef = useRef(0);

  const [zoomScale, setZoomScale] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!spinMode || !autoSpin) return;
    const timer = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 3) % 360);
    }, 35);
    return () => window.clearInterval(timer);
  }, [spinMode, autoSpin]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev + 1) % frames.length);
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) => (prev - 1 + frames.length) % frames.length);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxOpen, frames.length]);

  const normalizedDeg = ((angleDeg % 360) + 360) % 360;
  const spinFrameIndex =
    Math.floor((normalizedDeg / 360) * frames.length) % frames.length;

  const activeFrameIndex = spinMode
    ? spinFrameIndex
    : selectedIndex < frames.length
    ? selectedIndex
    : 0;

  const activeFrame = frames[activeFrameIndex] || frames[0];
  const activeUrl = failedIndexes[activeFrame.imageIndex]
    ? "/images/logo.svg"
    : activeFrame.url;

  const segmentSize = 360 / Math.max(1, frames.length);
  const segmentOffset = (normalizedDeg % segmentSize) / segmentSize - 0.5;
  const turntableRotateY = spinMode
    ? displayImages.length > 1
      ? segmentOffset * 28
      : Math.sin((normalizedDeg * Math.PI) / 180) * 26
    : activeFrame.rotateY;

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    setAutoSpin(false);
    setIsDragging(true);
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartDegRef.current = angleDeg;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    const deltaX = e.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) > 6) {
      dragMovedRef.current = true;
      if (!spinMode) setSpinMode(true);
      setAngleDeg(dragStartDegRef.current + deltaX * 1.1);
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
    }
    if (!dragMovedRef.current && !spinMode) {
      setLightboxOpen(true);
    }
  }

  function selectThumbnail(idx: number) {
    setSpinMode(false);
    setAutoSpin(false);
    setSelectedIndex(idx);
  }

  function toggle360Mode() {
    setSpinMode((prev) => {
      const next = !prev;
      setAutoSpin(next);
      return next;
    });
  }

  const stageTransformStyle: React.CSSProperties | undefined = spinMode
    ? {
        transform: `perspective(1000px) rotateY(${turntableRotateY}deg)`,
        transition: isDragging ? "none" : "transform 180ms ease-out",
      }
    : activeFrame.rotateY !== 0
    ? {
        transform: `perspective(900px) rotateY(${activeFrame.rotateY}deg)`,
        transition: "transform 240ms ease-out",
      }
    : undefined;

  const combinedScale =
    (spinMode ? 1 : activeFrame.scale) * zoomScale;

  const imgTransformStyle: React.CSSProperties | undefined =
    combinedScale !== 1
      ? {
          transformOrigin: spinMode ? "50% 50%" : activeFrame.origin,
          transform: `scale(${combinedScale})`,
        }
      : undefined;

  return (
    <div className="space-y-4">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative aspect-[4/3] rounded-3xl border border-coffee-200/90 bg-gradient-to-b from-coffee-50/75 via-white to-coffee-100/70 overflow-hidden shadow-xs select-none ${
          spinMode
            ? "cursor-grab active:cursor-grabbing"
            : "cursor-grab active:cursor-grabbing"
        }`}
      >
        <div
          className="w-full h-full flex items-center justify-center p-6 sm:p-10"
          style={stageTransformStyle}
        >
          <img
            src={activeUrl}
            alt={`${name} — ${activeFrame.label}`}
            draggable={false}
            onError={() =>
              setFailedIndexes((prev) => ({
                ...prev,
                [activeFrame.imageIndex]: true,
              }))
            }
            style={imgTransformStyle}
            className="w-full h-full object-contain transition-transform duration-150"
          />
        </div>

        {typeof stock === "number" && stock <= 0 && (
          <div className="absolute inset-0 bg-coffee-950/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <span className="px-4 py-1.5 rounded-full bg-white text-coffee-950 text-xs font-bold uppercase tracking-wider shadow-sm">
              Out of Stock
            </span>
          </div>
        )}

        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 pointer-events-none"
        >
          <span className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-coffee-200/80 text-[11px] font-semibold text-coffee-900 shadow-2xs backdrop-blur-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-coffee-800" />
            <span>Studio View · Drag to rotate angles</span>
          </span>

          <div className="pointer-events-auto inline-flex items-center rounded-full bg-white/95 border border-coffee-200/80 shadow-2xs backdrop-blur-xs overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setZoomScale((z) => Math.min(2, Math.round((z + 0.25) * 100) / 100))
              }
              disabled={zoomScale >= 2}
              aria-label="Zoom in"
              className="px-2.5 py-1.5 text-xs font-bold text-coffee-900 hover:bg-coffee-100 disabled:opacity-40 cursor-pointer transition"
            >
              +
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomScale((z) => Math.max(1, Math.round((z - 0.25) * 100) / 100))
              }
              disabled={zoomScale <= 1}
              aria-label="Zoom out"
              className="px-2.5 py-1.5 text-xs font-bold text-coffee-900 hover:bg-coffee-100 disabled:opacity-40 cursor-pointer transition border-l border-coffee-200/70"
            >
              −
            </button>
          </div>
        </div>

        {frames.length > 1 && (
          <div onPointerDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() =>
                selectThumbnail(
                  (activeFrameIndex - 1 + frames.length) % frames.length
                )
              }
              aria-label="Previous product angle"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-coffee-200 text-coffee-800 flex items-center justify-center shadow-xs transition cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() =>
                selectThumbnail((activeFrameIndex + 1) % frames.length)
              }
              aria-label="Next product angle"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-coffee-200 text-coffee-800 flex items-center justify-center shadow-xs transition cursor-pointer"
            >
              ›
            </button>
          </div>
        )}

        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-3.5 inset-x-3.5 flex justify-center pointer-events-none"
        >
          <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-white/95 border border-coffee-200/90 p-1 shadow-sm backdrop-blur-xs">
            {frames.map((frame, idx) => {
              const isSelected = !spinMode && idx === activeFrameIndex;
              return (
                <button
                  key={`${frame.id}-pill`}
                  type="button"
                  onClick={() => selectThumbnail(idx)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                    isSelected
                      ? "bg-coffee-100 text-coffee-950 font-bold"
                      : "text-stone-600 hover:text-coffee-950 hover:bg-coffee-50"
                  }`}
                >
                  {frame.label}
                </button>
              );
            })}

            <span aria-hidden="true" className="w-px h-4 bg-coffee-200 mx-0.5" />

            <button
              type="button"
              onClick={toggle360Mode}
              aria-pressed={spinMode}
              className={`px-3.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                spinMode
                  ? "bg-coffee-700 text-white shadow-2xs"
                  : "bg-coffee-950 text-white hover:bg-coffee-800"
              }`}
            >
              {spinMode ? "Spinning" : "Spin"}
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        {frames.map((frame, idx) => {
          const isActive = !spinMode && idx === activeFrameIndex;
          const thumbUrl = failedIndexes[frame.imageIndex]
            ? "/images/logo.svg"
            : frame.url;

          return (
            <button
              key={frame.id}
              type="button"
              onClick={() => selectThumbnail(idx)}
              aria-label={`View ${frame.label} of ${name}`}
              aria-pressed={isActive}
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border bg-white overflow-hidden shrink-0 transition cursor-pointer p-1.5 ${
                isActive
                  ? "border-coffee-900 ring-2 ring-coffee-900/20 shadow-xs"
                  : "border-coffee-200 hover:border-coffee-400 opacity-85 hover:opacity-100"
              }`}
            >
              <div
                className="w-full h-full flex items-center justify-center"
                style={
                  frame.rotateY !== 0
                    ? {
                        transform: `perspective(400px) rotateY(${frame.rotateY}deg)`,
                      }
                    : undefined
                }
              >
                <img
                  src={thumbUrl}
                  alt={`${name} ${frame.label}`}
                  onError={() =>
                    setFailedIndexes((prev) => ({
                      ...prev,
                      [frame.imageIndex]: true,
                    }))
                  }
                  style={
                    frame.scale !== 1
                      ? {
                          transformOrigin: frame.origin,
                          transform: `scale(${frame.scale})`,
                        }
                      : undefined
                  }
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            </button>
          );
        })}
      </div>

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} fullscreen gallery`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-coffee-950/90 backdrop-blur-xs flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen gallery"
            className="absolute top-4 right-4 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
          >
            Close ✕
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full aspect-square max-h-[75vh] rounded-2xl overflow-hidden bg-white flex items-center justify-center p-6"
          >
            <div
              className="w-full h-full flex items-center justify-center"
              style={stageTransformStyle}
            >
              <img
                src={activeUrl}
                alt={`${name} — ${activeFrame.label}`}
                style={
                  activeFrame.scale !== 1
                    ? {
                        transformOrigin: activeFrame.origin,
                        transform: `scale(${activeFrame.scale})`,
                      }
                    : undefined
                }
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 flex flex-wrap justify-center gap-2"
          >
            {frames.map((frame, idx) => (
              <button
                key={`${frame.id}-lb`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 bg-white p-1 transition cursor-pointer ${
                  idx === activeFrameIndex
                    ? "border-coffee-500 scale-105"
                    : "border-white/30 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={
                    failedIndexes[frame.imageIndex]
                      ? "/images/logo.svg"
                      : frame.url
                  }
                  alt={`${name} ${frame.label}`}
                  className="w-full h-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
