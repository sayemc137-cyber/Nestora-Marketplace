import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Images, X, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface PropertyImageGalleryProps {
  images: { id: number; url: string; caption?: string | null; isPrimary: boolean }[];
  title: string;
}

const PLACEHOLDER = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80",
  "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
  "https://images.unsplash.com/photo-1560184897-ae75f418493e?w=1200&q=80",
];

export function PropertyImageGallery({ images, title }: PropertyImageGalleryProps) {
  const displayImages = images && images.length > 0 ? images : PLACEHOLDER.map((url, i) => ({ id: i, url, caption: null, isPrimary: i === 0 }));
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const prev = useCallback(() => {
    setImgLoaded(false);
    setCurrent(c => (c - 1 + displayImages.length) % displayImages.length);
  }, [displayImages.length]);

  const next = useCallback(() => {
    setImgLoaded(false);
    setCurrent(c => (c + 1) % displayImages.length);
  }, [displayImages.length]);

  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape") setLightbox(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, prev, next]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (lightbox) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, prev, next]);

  const thumbs = displayImages.slice(0, 6);

  return (
    <>
      <div className="rounded-2xl overflow-hidden bg-secondary border border-border">
        {/* Main Image */}
        <div className="relative group aspect-[16/9] md:aspect-[21/9] bg-secondary overflow-hidden">
          {!imgLoaded && (
            <div className="absolute inset-0 bg-secondary animate-pulse" />
          )}
          <AnimatePresence mode="wait">
            <motion.img
              key={current}
              src={displayImages[current].url}
              alt={displayImages[current].caption || `${title} - Photo ${current + 1}`}
              className="w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: imgLoaded ? 1 : 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              onLoad={() => setImgLoaded(true)}
            />
          </AnimatePresence>

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

          {/* Nav arrows */}
          {displayImages.length > 1 && (
            <>
              <button
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-black/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:opacity-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={next}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-black/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:opacity-100"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Counter badge */}
          <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full">
            <Images className="w-3.5 h-3.5" />
            <span>{current + 1} / {displayImages.length}</span>
          </div>

          {/* All Photos button */}
          <button
            onClick={() => setLightbox(true)}
            aria-label="View all photos"
            className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-primary text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-white transition-colors duration-200 shadow-sm"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            All Photos
          </button>
        </div>

        {/* Thumbnails strip */}
        {displayImages.length > 1 && (
          <div className="flex gap-2 p-3 bg-secondary overflow-x-auto scrollbar-hide" role="tablist" aria-label="Photo thumbnails">
            {thumbs.map((img, idx) => (
              <button
                key={img.id}
                role="tab"
                aria-selected={idx === current}
                aria-label={`Photo ${idx + 1}`}
                onClick={() => { setImgLoaded(false); setCurrent(idx); }}
                className={`relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent ${
                  idx === current ? "border-accent shadow-md scale-95" : "border-transparent hover:border-primary/30 opacity-70 hover:opacity-100"
                }`}
              >
                <img src={img.url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" loading="lazy" />
                {idx === thumbs.length - 1 && displayImages.length > 6 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xs font-bold">
                    +{displayImages.length - 6}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Photo gallery lightbox"
          >
            <div className="absolute top-4 right-4 flex items-center gap-3">
              <span className="text-white/60 text-sm">{current + 1} / {displayImages.length}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLightbox(false)}
                aria-label="Close lightbox"
                className="text-white hover:bg-white/10 rounded-full"
              >
                <X className="w-6 h-6" />
              </Button>
            </div>

            <div className="relative w-full max-w-5xl px-16 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current}
                  src={displayImages[current].url}
                  alt={displayImages[current].caption || `${title} - Photo ${current + 1}`}
                  className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                />
              </AnimatePresence>

              {displayImages.length > 1 && (
                <>
                  <button
                    onClick={prev}
                    aria-label="Previous photo"
                    className="absolute left-4 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={next}
                    aria-label="Next photo"
                    className="absolute right-4 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Lightbox caption */}
            {displayImages[current].caption && (
              <p className="mt-4 text-white/60 text-sm text-center max-w-lg px-4">
                {displayImages[current].caption}
              </p>
            )}

            {/* Lightbox thumbnails */}
            <div className="flex gap-2 mt-6 overflow-x-auto px-4 max-w-full">
              {displayImages.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setCurrent(idx)}
                  aria-label={`Go to photo ${idx + 1}`}
                  className={`shrink-0 w-14 h-10 rounded overflow-hidden border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent ${
                    idx === current ? "border-accent opacity-100" : "border-white/20 opacity-50 hover:opacity-80"
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
