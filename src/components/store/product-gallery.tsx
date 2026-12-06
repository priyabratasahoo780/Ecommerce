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

const ANGLE_PRESETS = [
  { label: "Front", deg: 0 },
  { label: "Right", deg: 90 },
  { label: "Back", deg: 180 },
  { label: "Left", deg: 270 },
];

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
          label: "Right",
          imageIndex: 0,
          url,
          rotateY: -22,
          scale: 1.08,
          origin: "68% 50%",
        },
        {
          id: "detail",
          label: "Detail",
          imageIndex: 0,
          url,
          rotateY: 0,
          scale: 1.55,
          origin: "50% 34%",
        },
        {
          id: "left",
          label: "Left",
          imageIndex: 0,
          url,
          rotateY: 22,
          scale: 1.08,
          origin: "32% 50%",
        },
      ];
    }

    if (base.length === 2) {
      return [
        base[0],
        base[1],
        {
          id: "detail-0",
          label: "Detail",
          imageIndex: 0,
          url: base[0].url,
          rotateY: 0,
          scale: 1.5,
          origin: "50% 34%",
        },
        {
          id: "angle-tilt",
          label: "Side 3D",
          imageIndex: 1,
          url: base[1].url,
          rotateY: -18,
          scale: 1.06,
          origin: "60% 50%",
        },
      ];
    }

    if (base.length === 3) {
      return [
        ...base,
        {
          id: "detail-0",
          label: "Detail",
          imageIndex: 0,
          url: base[0].url,
          rotateY: 0,
          scale: 1.5,
          origin: "50% 34%",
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
  const dragStartXRef = useRef(0);
  const dragStartDegRef = useRef(0);

  const [zoomHover, setZoomHover] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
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

  function getAngleLabel(deg: number) {
    if (deg < 45 || deg >= 315) return "Front View";
    if (deg < 135) return "Right Angle";
    if (deg < 225) return "Back View";
    return "Left Angle";
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!spinMode) return;
    setAutoSpin(false);
    setIsDragging(true);
    draggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartDegRef.current = angleDeg;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (spinMode) {
      if (!draggingRef.current) return;
      const deltaX = e.clientX - dragStartXRef.current;
      setAngleDeg(dragStartDegRef.current + deltaX * 1.1);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setZoomOrigin({ x, y });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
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

  const imgTransformStyle: React.CSSProperties | undefined =
    !spinMode && zoomHover
      ? {
          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
          transform: `scale(${Math.max(1.85, activeFrame.scale * 1.3)})`,
        }
      : !spinMode && activeFrame.scale !== 1
      ? {
          transformOrigin: activeFrame.origin,
          transform: `scale(${activeFrame.scale})`,
        }
      : undefined;

  return (
    <div className="space-y-3">
      
      <div className="flex flex-col-reverse sm:flex-row gap-3 items-stretch">
        
        <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 sm:w-16 shrink-0">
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
                onMouseEnter={() => selectThumbnail(idx)}
                aria-label={`View ${frame.label} of ${name}`}
                aria-pressed={isActive}
                className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl border bg-white overflow-hidden shrink-0 transition cursor-pointer ${
                  isActive
                    ? "border-coffee-700 ring-2 ring-coffee-700/25 shadow-xs"
                    : "border-coffee-200 hover:border-coffee-400 opacity-85 hover:opacity-100"
                }`}
              >
                <div
                  className="w-full h-full"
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
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute bottom-0 inset-x-0 bg-coffee-950/65 text-white text-[9px] font-semibold text-center py-0.5 leading-none backdrop-blur-2xs">
                  {frame.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={toggle360Mode}
            aria-pressed={spinMode}
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl border flex flex-col items-center justify-center gap-0.5 shrink-0 transition cursor-pointer ${
              spinMode
                ? "border-coffee-700 bg-coffee-700 text-white shadow-xs ring-2 ring-coffee-700/25"
                : "border-coffee-200 bg-coffee-50 text-coffee-800 hover:border-coffee-400 hover:bg-coffee-100 hover:text-coffee-800"
            }`}
          >
            <span className="text-xs font-extrabold leading-none">360°</span>
            <span className="text-[9px] font-semibold uppercase tracking-wide">
              {spinMode ? "Active" : "View"}
            </span>
          </button>
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onMouseEnter={() => {
              if (!spinMode) setZoomHover(true);
            }}
            onMouseLeave={() => setZoomHover(false)}
            className={`relative aspect-square rounded-2xl border border-coffee-200 bg-white overflow-hidden shadow-xs select-none ${
              spinMode
                ? "cursor-grab active:cursor-grabbing bg-gradient-to-b from-white to-coffee-50"
                : "cursor-zoom-in"
            }`}
          >
            <div
              onClick={() => {
                if (!spinMode) setLightboxOpen(true);
              }}
              className="w-full h-full flex items-center justify-center"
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
                className="w-full h-full object-cover transition-transform duration-150"
              />
            </div>

            {typeof stock === "number" && stock <= 0 && (
              <div className="absolute inset-0 bg-coffee-950/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
                <span className="px-4 py-1.5 rounded-full bg-white text-coffee-950 text-xs font-bold uppercase tracking-wider shadow-sm">
                  Out of Stock
                </span>
              </div>
            )}

            <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle360Mode();
                }}
                className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold shadow-xs backdrop-blur-xs transition cursor-pointer ${
                  spinMode
                    ? "bg-coffee-700 text-white"
                    : "bg-white/90 text-coffee-900 border border-coffee-200 hover:bg-white"
                }`}
              >
                <span>↻</span>
                <span>{spinMode ? "Exit 360°" : "360° View"}</span>
              </button>

              {!spinMode && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Open fullscreen zoom"
                  className="pointer-events-auto px-2.5 py-1 rounded-full bg-white/90 border border-coffee-200 text-coffee-800 hover:bg-white text-[11px] font-semibold shadow-xs backdrop-blur-xs transition cursor-pointer"
                >
                  Zoom ⤢
                </button>
              )}
            </div>

            {!spinMode && frames.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectThumbnail(
                      (activeFrameIndex - 1 + frames.length) % frames.length
                    );
                  }}
                  aria-label="Previous product angle"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-coffee-200 text-coffee-800 flex items-center justify-center shadow-xs transition cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectThumbnail((activeFrameIndex + 1) % frames.length);
                  }}
                  aria-label="Next product angle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-coffee-200 text-coffee-800 flex items-center justify-center shadow-xs transition cursor-pointer"
                >
                  ›
                </button>
              </>
            )}

            {spinMode ? (
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-coffee-950/75 text-white text-[11px] font-semibold backdrop-blur-xs">
                  {getAngleLabel(normalizedDeg)} · {Math.round(normalizedDeg)}°
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/90 text-coffee-800 text-[10px] font-semibold border border-coffee-200">
                  Drag left/right to rotate
                </span>
              </div>
            ) : (
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none">
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-white/90 border border-coffee-200 text-stone-600 text-[10px] font-medium">
                  Hover to zoom · Click to expand
                </span>
                <span className="ml-auto px-2.5 py-1 rounded-full bg-coffee-950/75 text-white text-[11px] font-semibold backdrop-blur-xs tabular-nums">
                  {activeFrame.label} ({activeFrameIndex + 1}/{frames.length})
                </span>
              </div>
            )}
          </div>

          {spinMode && (
            <div className="rounded-xl border border-coffee-200 bg-coffee-100/70 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-coffee-800 tabular-nums">
                  360° Turntable · {Math.round(normalizedDeg)}°
                </span>
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-coffee-200 text-coffee-800 hover:bg-coffee-200 text-[11px] font-bold transition cursor-pointer"
                >
                  {autoSpin ? "Pause ❚❚" : "Auto Spin ↻"}
                </button>
              </div>

              <input
                type="range"
                min={0}
                max={359}
                value={Math.round(normalizedDeg)}
                aria-label="Rotate product 360 degrees"
                onChange={(e) => {
                  setAutoSpin(false);
                  setAngleDeg(Number(e.target.value));
                }}
                className="w-full accent-coffee-700 cursor-pointer"
              />

              <div className="grid grid-cols-4 gap-1.5">
                {ANGLE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAutoSpin(false);
                      setAngleDeg(preset.deg);
                    }}
                    className="py-1 rounded-lg bg-white border border-coffee-200 hover:border-coffee-400 text-[11px] font-semibold text-coffee-800 transition cursor-pointer"
                  >
                    {preset.label} ({preset.deg}°)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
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
            className="relative max-w-3xl w-full aspect-square max-h-[75vh] rounded-2xl overflow-hidden bg-white flex items-center justify-center"
          >
            <div className="w-full h-full flex items-center justify-center" style={stageTransformStyle}>
              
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
                className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                  idx === activeFrameIndex
                    ? "border-coffee-600 scale-105"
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
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
