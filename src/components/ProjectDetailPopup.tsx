import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Project, ProjectImage } from "@/lib/supabase-queries";

interface ProjectDetailPopupProps {
  project: Project;
  images: ProjectImage[];
  onClose: () => void;
}

export function ProjectDetailPopup({ project, images, onClose }: ProjectDetailPopupProps) {
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="absolute inset-0"
          style={{ background: "oklch(0.05 0.02 260 / 0.9)" }}
          onClick={onClose}
        />

        {/* Popup */}
        <motion.div
          className="rpg-frame relative z-10 w-full max-w-5xl max-h-[85vh] overflow-y-auto p-6 md:p-8"
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 50 }}
          transition={{ type: "spring", damping: 18, stiffness: 200 }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 pixel-text text-sm z-20 w-8 h-8 flex items-center justify-center rounded"
            style={{ color: "oklch(0.78 0.15 80)", background: "oklch(0.2 0.03 260)", border: "1px solid oklch(0.35 0.04 80)" }}
          >
            ✕
          </button>

          {/* Title */}
          <h2 className="pixel-text text-sm md:text-base mb-2 pr-8" style={{ color: "oklch(0.78 0.15 80)" }}>
            {project.title}
          </h2>

          {/* Status badge */}
          {project.featured && (
            <span
              className="pixel-text text-xs px-2 py-1 rounded inline-block mb-4"
              style={{ background: "oklch(0.6 0.18 155 / 0.2)", color: "oklch(0.6 0.18 155)" }}
            >
              ★ FEATURED
            </span>
          )}

          {/* Content: description left, gallery right */}
          <div className="flex flex-col md:flex-row gap-6 mt-4">
            {/* Left: Description */}
            <div className="md:w-2/5 space-y-4">
              <p className="pixel-body text-lg" style={{ color: "oklch(0.8 0.03 80)" }}>
                {project.description}
              </p>

              {/* Tech stack */}
              {project.tech_stack.length > 0 && (
                <div>
                  <h4 className="pixel-text text-xs mb-2" style={{ color: "oklch(0.55 0.2 290)" }}>
                    TECH USED
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tech_stack.map((t) => (
                      <span
                        key={t}
                        className="pixel-text text-xs px-2 py-1"
                        style={{
                          background: "oklch(0.55 0.2 290 / 0.15)",
                          color: "oklch(0.7 0.18 290)",
                          border: "1px solid oklch(0.55 0.2 290 / 0.3)",
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Links */}
              <div className="flex gap-3">
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rpg-button text-center"
                  >
                    🌐 LIVE
                  </a>
                )}
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rpg-button text-center"
                  >
                    🐙 GITHUB
                  </a>
                )}
              </div>
            </div>

            {/* Right: Image Gallery */}
            <div className="md:w-3/5">
              {images.length > 0 ? (
                <>
                  {/* Main image */}
                  <motion.div
                    className="rounded overflow-hidden cursor-pointer mb-3"
                    style={{ border: "2px solid oklch(0.35 0.04 80)" }}
                    onClick={() => setFullscreenImage(images[activeImageIndex]?.image_url)}
                    whileHover={{ scale: 1.02 }}
                  >
                    <img
                      src={images[activeImageIndex]?.image_url}
                      alt={images[activeImageIndex]?.caption || project.title}
                      className="w-full h-48 md:h-64 object-cover"
                    />
                  </motion.div>

                  {/* Caption */}
                  {images[activeImageIndex]?.caption && (
                    <p className="pixel-body text-sm mb-2 text-center" style={{ color: "oklch(0.6 0.04 260)" }}>
                      {images[activeImageIndex].caption}
                    </p>
                  )}

                  {/* Thumbnails */}
                  {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {images.map((img, i) => (
                        <button
                          key={img.id}
                          onClick={() => setActiveImageIndex(i)}
                          className="flex-shrink-0 w-16 h-16 rounded overflow-hidden"
                          style={{
                            border: i === activeImageIndex
                              ? "2px solid oklch(0.78 0.15 80)"
                              : "2px solid oklch(0.3 0.03 260)",
                            opacity: i === activeImageIndex ? 1 : 0.6,
                          }}
                        >
                          <img
                            src={img.image_url}
                            alt={img.caption || `Screenshot ${i + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="pixel-body text-sm text-center mt-2" style={{ color: "oklch(0.5 0.03 260)" }}>
                    Click image to view fullscreen
                  </p>
                </>
              ) : (
                <div
                  className="flex items-center justify-center h-48 md:h-64 rounded"
                  style={{ background: "oklch(0.2 0.02 260)", border: "2px dashed oklch(0.35 0.04 80)" }}
                >
                  <p className="pixel-body text-lg" style={{ color: "oklch(0.5 0.03 260)" }}>
                    No screenshots yet
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Fullscreen image lightbox */}
      <AnimatePresence>
        {fullscreenImage && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreenImage(null)}
          >
            <div className="absolute inset-0 bg-black/95" />
            <motion.img
              src={fullscreenImage}
              alt="Fullscreen"
              className="relative z-10 max-w-full max-h-full object-contain rounded"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", damping: 20 }}
            />
            <button
              className="absolute top-4 right-4 z-20 pixel-text text-lg"
              style={{ color: "oklch(0.78 0.15 80)" }}
              onClick={() => setFullscreenImage(null)}
            >
              ✕ CLOSE
            </button>

            {/* Nav arrows */}
            {images.length > 1 && (
              <>
                <button
                  className="absolute left-4 z-20 pixel-text text-2xl"
                  style={{ color: "oklch(0.78 0.15 80)" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const prev = (activeImageIndex - 1 + images.length) % images.length;
                    setActiveImageIndex(prev);
                    setFullscreenImage(images[prev].image_url);
                  }}
                >
                  ◀
                </button>
                <button
                  className="absolute right-16 z-20 pixel-text text-2xl"
                  style={{ color: "oklch(0.78 0.15 80)" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = (activeImageIndex + 1) % images.length;
                    setActiveImageIndex(next);
                    setFullscreenImage(images[next].image_url);
                  }}
                >
                  ▶
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
