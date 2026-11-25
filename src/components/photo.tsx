"use client";

import Image from "@/components/k-image";
import { useLang } from "@/components/lang-provider";
import { PhotoSlot } from "@/components/ui";
import { PHOTO_LABELS, PHOTOS, PRODUCT_PHOTOS } from "@/lib/photos";
import type { Product } from "@/lib/products";

/** A named photo slot: the photo if one is assigned, otherwise a labelled stone block in the same ratio. */
export function SlotPhoto({ slot, ratio, sizes = "100vw", priority = false, position, className = "" }: { slot: keyof typeof PHOTOS; ratio: string; sizes?: string; priority?: boolean; position?: string; className?: string }) {
  const { pick } = useLang();
  const src = PHOTOS[slot];
  if (!src) return <PhotoSlot className={className} label={pick(PHOTO_LABELS[slot])} ratio={ratio} />;
  return (
    <div className={`photo-frame ${className}`} style={{ aspectRatio: ratio }}>
      <Image alt="" fill priority={priority} sizes={sizes} src={src} style={{ objectFit: "cover", objectPosition: position }} />
    </div>
  );
}

export function ProductPhoto({ product, ratio = "4 / 5", sizes = "(max-width: 700px) 50vw, 25vw", priority = false }: { product: Pick<Product, "id" | "name">; ratio?: string; sizes?: string; priority?: boolean }) {
  const { pick } = useLang();
  const src = PRODUCT_PHOTOS[product.id];
  if (!src) return <PhotoSlot label={pick(product.name)} ratio={ratio} />;
  return (
    <div className="photo-frame" style={{ aspectRatio: ratio }}>
      <Image alt={pick(product.name)} fill priority={priority} sizes={sizes} src={src} style={{ objectFit: "cover" }} />
    </div>
  );
}
