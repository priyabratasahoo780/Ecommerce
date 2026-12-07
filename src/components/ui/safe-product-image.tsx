"use client";

import { useState } from "react";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";

interface SafeProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

export function SafeProductImage({
  src,
  alt,
  className,
  loading = "lazy",
}: SafeProductImageProps) {
  const initialSrc = src || DEFAULT_PRODUCT_IMAGE;
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const activeSrc =
    stage === 0 ? initialSrc : stage === 1 ? DEFAULT_PRODUCT_IMAGE : "/images/logo.svg";

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      onError={() => {
        setStage((prev) => (prev === 0 && initialSrc !== DEFAULT_PRODUCT_IMAGE ? 1 : 2));
      }}
      className={className}
    />
  );
}
