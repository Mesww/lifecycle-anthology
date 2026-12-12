import { useEffect, useRef, useState } from "react";
import type { Screenshot } from "../data/projects";
import "./ProjectGallery.css";

interface ProjectGalleryProps {
  screenshots: readonly Screenshot[];
}

type ImageStatus = "loading" | "loaded" | "failed";

export function ProjectGallery({
  screenshots,
}: ProjectGalleryProps): React.JSX.Element | null {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageState, setImageState] = useState<{
    src: string;
    status: ImageStatus;
  }>({ src: "", status: "loading" });
  const [viewerOpen, setViewerOpen] = useState(false);
  const previewRef = useRef<HTMLImageElement>(null);
  const enlargeRef = useRef<HTMLButtonElement>(null);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const viewerCloseRef = useRef<HTMLButtonElement>(null);
  const galleryRef = useRef<HTMLElement>(null);

  const screenshot = screenshots[selectedIndex];
  const source = screenshot?.src ?? "";
  const status = imageState.src === source ? imageState.status : "loading";
  const multiple = screenshots.length > 1;

  useEffect(() => {
    if (!source) return;
    setImageState({ src: source, status: "loading" });
    const image = previewRef.current;
    if (image?.complete) {
      setImageState({ src: source, status: image.naturalWidth > 0 ? "loaded" : "failed" });
    }
  }, [source]);

  useEffect(() => {
    const dialog = viewerRef.current;
    if (viewerOpen) {
      if (dialog && !dialog.open) dialog.showModal();
      viewerCloseRef.current?.focus({ preventScroll: true });
    } else if (dialog?.open) {
      dialog.close();
      if (status === "loaded") enlargeRef.current?.focus({ preventScroll: true });
      else if (multiple) galleryRef.current?.querySelector<HTMLButtonElement>(".project-gallery-controls .project-gallery-previous")?.focus({ preventScroll: true });
      else galleryRef.current?.focus({ preventScroll: true });
    }
  }, [viewerOpen]);

  useEffect(() => () => {
    if (viewerRef.current?.open) viewerRef.current.close();
  }, []);

  if (screenshots.length === 0) return null;

  function move(direction: -1 | 1): void {
    setSelectedIndex((current) => (current + direction + screenshots.length) % screenshots.length);
  }

  function updateStatus(nextStatus: ImageStatus): void {
    setImageState({ src: source, status: nextStatus });
  }

  return (
    <section aria-label="แกลเลอรีภาพโปรเจกต์" className="project-gallery" ref={galleryRef} tabIndex={-1}>
      <div className="project-gallery-frame">
        {screenshot && (
          <figure className="project-gallery-figure">
            <img
              alt={screenshot.alt}
              className={`project-gallery-preview${status === "loaded" ? " is-loaded" : ""}`}
              decoding="async"
              key={source}
              onError={() => updateStatus("failed")}
              onLoad={() => updateStatus("loaded")}
              ref={previewRef}
              src={source}
            />
            {status === "loaded" && screenshot.caption && <figcaption className="project-gallery-caption">{screenshot.caption}</figcaption>}
          </figure>
        )}
        {status === "loading" && <p className="project-gallery-status" role="status">กำลังโหลดภาพ…</p>}
        {status === "failed" && <p className="project-gallery-status" role="status">ไม่สามารถแสดงภาพนี้ได้</p>}
      </div>

      {multiple && (
        <div className="project-gallery-controls">
          <button aria-label="ภาพก่อนหน้า" className="project-gallery-previous" onClick={() => move(-1)} type="button">ภาพก่อนหน้า</button>
          <span aria-live="polite" className="project-gallery-position">ภาพที่ {selectedIndex + 1} จาก {screenshots.length}</span>
          <button aria-label="ภาพถัดไป" className="project-gallery-next" onClick={() => move(1)} type="button">ภาพถัดไป</button>
        </div>
      )}

      {multiple && (
        <div aria-label="เลือกภาพ" className="project-gallery-thumbnails">
          {screenshots.map((item, index) => (
            <button
              aria-label={`ดูภาพที่ ${index + 1}`}
              aria-pressed={selectedIndex === index}
              className={`project-gallery-thumbnail${selectedIndex === index ? " is-selected" : ""}`}
              key={`${item.src}-${index}`}
              onClick={() => setSelectedIndex(index)}
              type="button"
            >
              <Thumbnail screenshot={item} index={index} />
            </button>
          ))}
        </div>
      )}

      <button
        aria-label="ขยายภาพ"
        className="project-gallery-enlarge"
        disabled={status !== "loaded"}
        onClick={() => setViewerOpen(true)}
        ref={enlargeRef}
        type="button"
      >ขยายภาพ</button>

      <dialog
        aria-label="ภาพขยาย"
        className="project-image-dialog"
        onCancel={(event) => { event.preventDefault(); setViewerOpen(false); }}
        ref={viewerRef}
      >
        <div className="project-image-viewer">
          <button aria-label="ปิดภาพขยาย" className="project-image-close" onClick={() => setViewerOpen(false)} ref={viewerCloseRef} type="button">ปิดภาพขยาย</button>
          {multiple && (
            <div className="project-image-nav">
              <button aria-label="ภาพก่อนหน้า" className="project-gallery-previous" onClick={() => move(-1)} type="button">ภาพก่อนหน้า</button>
              <button aria-label="ภาพถัดไป" className="project-gallery-next" onClick={() => move(1)} type="button">ภาพถัดไป</button>
            </div>
          )}
          {status === "loaded" && screenshot && (
            <figure className="project-image-figure">
              <img alt={screenshot.alt} className="project-image-large" decoding="async" key={`viewer-${source}`} src={source} />
              {screenshot.caption && <figcaption>{screenshot.caption}</figcaption>}
            </figure>
          )}
          {status === "loading" && <p role="status">กำลังโหลดภาพ…</p>}
          {status === "failed" && <p role="status">ไม่สามารถแสดงภาพนี้ได้</p>}
        </div>
      </dialog>
    </section>
  );
}

function Thumbnail({ screenshot, index }: { screenshot: Screenshot; index: number }): React.JSX.Element {
  const [status, setStatus] = useState<ImageStatus>("loading");
  return (
    <span aria-hidden="true" className="project-gallery-thumbnail-frame">
      <img alt="" className={status === "loaded" ? "is-loaded" : ""} decoding="async" loading="lazy" onError={() => setStatus("failed")} onLoad={() => setStatus("loaded")} src={screenshot.src} />
      {status !== "loaded" && <span className="project-gallery-thumbnail-placeholder">{status === "failed" ? "ภาพไม่พร้อม" : `ภาพ ${index + 1}`}</span>}
    </span>
  );
}
