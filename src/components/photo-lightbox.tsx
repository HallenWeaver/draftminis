"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryPhoto = {
  id: number;
  url: string;
  alt?: string;
};

function PhotoStrip({
  photos,
  current,
  onSelect,
}: {
  photos: GalleryPhoto[];
  current: number;
  onSelect: (index: number) => void;
}) {
  const t = useTranslations("detail");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setEdges({
      left: el.scrollLeft > 2,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
  }, []);

  useEffect(() => {
    updateEdges();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateEdges, { passive: true });
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      observer.disconnect();
    };
  }, [updateEdges, photos.length]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const thumb = scroller?.querySelector<HTMLElement>(`[data-index="${current}"]`);
    if (!scroller || !thumb) return;
    const delta = thumb.getBoundingClientRect().left - scroller.getBoundingClientRect().left;
    if (delta < 0) {
      scroller.scrollBy({ left: delta, behavior: "smooth" });
    } else if (delta + thumb.offsetWidth > scroller.clientWidth) {
      scroller.scrollBy({
        left: delta + thumb.offsetWidth - scroller.clientWidth,
        behavior: "smooth",
      });
    }
  }, [current]);

  const scrollByDir = (direction: number) => {
    scrollerRef.current?.scrollBy({ left: direction * 200, behavior: "smooth" });
  };

  const overflow = edges.left || edges.right;

  return (
    <div className="relative shrink-0">
      {edges.left && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-background to-transparent lg:block" />
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            className="absolute top-1/2 left-0 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center text-foreground lg:inline-flex"
            aria-label={t("previousPhotos")}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </>
      )}
      {edges.right && (
        <>
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-12 bg-gradient-to-l from-background to-transparent lg:block" />
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            className="absolute top-1/2 right-0 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center text-foreground lg:inline-flex"
            aria-label={t("nextPhotos")}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
      <div
        ref={scrollerRef}
        className={cn(
          "flex gap-2 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          !overflow && "justify-center",
        )}
      >
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            data-index={index}
            onClick={() => onSelect(index)}
            className={cn(
              "relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius)] border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-20 sm:w-20",
              index === current ? "border-primary" : "border-transparent",
            )}
            aria-label={`View photo ${index + 1} of ${photos.length}`}
            aria-current={index === current ? "true" : undefined}
          >
            <Image
              src={photo.url}
              alt=""
              fill
              className="object-cover"
              sizes="80px"
              unoptimized
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function PhotoLightbox({
  photos,
  aspectClass = "aspect-square",
  layout = "grid",
}: {
  photos: GalleryPhoto[];
  aspectClass?: string;
  layout?: "grid" | "hero";
}) {
  const [current, setCurrent] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);

  const openAt = useCallback((index: number) => {
    setCurrent(index);
    setActiveIndex(index);
  }, []);

  const showPrev = useCallback(() => {
    if (activeIndex === null) return;
    openAt((activeIndex - 1 + photos.length) % photos.length);
  }, [activeIndex, openAt, photos.length]);

  const showNext = useCallback(() => {
    if (activeIndex === null) return;
    openAt((activeIndex + 1) % photos.length);
  }, [activeIndex, openAt, photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, showNext, showPrev]);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  const frameClass =
    "relative overflow-hidden rounded-[var(--radius)] border border-border transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const frame = (photo: GalleryPhoto, index: number, className: string, sizes: string) => (
    <button
      key={photo.id}
      type="button"
      onClick={() => setActiveIndex(index)}
      className={cn(frameClass, className)}
      aria-label={`View photo ${index + 1} of ${photos.length}`}
    >
      <Image
        src={photo.url}
        alt={photo.alt ?? ""}
        fill
        className="object-cover"
        sizes={sizes}
        unoptimized
        priority={layout === "hero" && index === 0}
      />
    </button>
  );

  return (
    <>
      {layout === "hero" ? (
        <div className="flex flex-col gap-3 lg:h-full lg:min-h-0">
          <div className="flex w-full justify-center lg:min-h-0 lg:flex-1 lg:items-center lg:[container-type:size]">
            <button
              type="button"
              onClick={() => setActiveIndex(current)}
              className="relative aspect-square w-full overflow-hidden rounded-[var(--radius)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-[min(100cqw,100cqh)] lg:w-[min(100cqw,100cqh)]"
              aria-label={`View photo ${current + 1} of ${photos.length}`}
            >
              <Image
                src={photos[current].url}
                alt={photos[current].alt ?? ""}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 720px"
                unoptimized
                priority
              />
            </button>
          </div>
          <PhotoStrip
            photos={photos}
            current={current}
            onSelect={setCurrent}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {photos.map((photo, index) =>
            frame(photo, index, aspectClass, "(max-width: 1024px) 50vw, 400px"),
          )}
        </div>
      )}

      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
            aria-label="Close photo viewer"
          >
            <X className="h-6 w-6" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative h-full max-h-[85vh] w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activePhoto.url}
              alt={activePhoto.alt ?? ""}
              fill
              className="object-contain"
              sizes="100vw"
              unoptimized
              priority
            />
          </div>

          {photos.length > 1 && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/80">
              {activeIndex + 1} / {photos.length}
            </p>
          )}
        </div>
      )}
    </>
  );
}
