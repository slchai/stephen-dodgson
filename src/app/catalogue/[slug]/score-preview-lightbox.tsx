"use client";

import { useRef } from "react";

export default function ScorePreviewLightbox({ preview, title }: { preview: string; title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openPreview() {
    dialogRef.current?.showModal();
  }

  function closePreview() {
    dialogRef.current?.close();
  }

  return <>
    <button className="text-link score-preview-trigger" type="button" onClick={openPreview}>View score preview</button>
    <dialog
      className="score-lightbox"
      ref={dialogRef}
      aria-labelledby="score-lightbox-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) closePreview();
      }}
    >
      <div className="score-lightbox-panel">
        <div className="score-lightbox-toolbar">
          <h2 id="score-lightbox-title">{title} — score preview</h2>
          <div className="score-lightbox-actions">
            <a href={preview} target="_blank" rel="noreferrer">Open in new tab</a>
            <button type="button" onClick={closePreview} autoFocus aria-label="Close score preview">Close</button>
          </div>
        </div>
        <iframe className="score-lightbox-frame" src={preview} title={`${title} score preview`} />
      </div>
    </dialog>
  </>;
}
