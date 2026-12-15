'use client'

import { useEffect, useId, useRef, useState } from 'react'

type Props = { title: string; images: string[]; pdfUrl?: string; onClose: () => void }

export default function DocumentPreview({ title, images, pdfUrl, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const [page, setPage] = useState(0)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    const previousOverflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  function goTo(index: number) {
    const element = scroller.current
    if (!element) return
    const target = Math.max(0, Math.min(index, images.length - 1))
    element.scrollTo({ left: target * element.clientWidth })
  }

  return (
    <dialog
      ref={dialog}
      className="document-preview"
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          goTo(page + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="document-preview-layout">
        <header>
          <h2 id={titleId}>{title}</h2>
          {pdfUrl && <a href={pdfUrl} target="_blank" rel="noopener noreferrer">Open PDF</a>}
          <button type="button" onClick={onClose}>Close</button>
        </header>
        <div
          className="document-preview-pages"
          ref={scroller}
          onScroll={event => {
            const { scrollLeft, clientWidth } = event.currentTarget
            if (clientWidth) setPage(Math.round(scrollLeft / clientWidth))
          }}
        >
          {images.map((src, index) => (
            <img key={src} src={src} alt={'Page ' + (index + 1)} loading={index === 0 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <footer>
          <button type="button" disabled={page === 0} onClick={() => goTo(page - 1)}>Previous</button>
          <span aria-live="polite">{page + 1} / {images.length}</span>
          <button type="button" disabled={page >= images.length - 1} onClick={() => goTo(page + 1)}>Next</button>
        </footer>
      </div>
      <style>{`
        .document-preview { width: min(96vw, 1160px); height: min(92dvh, 900px); max-width: none; max-height: none; margin: auto; padding: 0; border: 1px solid #363a44; border-radius: 14px; background: #101118; color: #f6f7fa; }
        .document-preview::backdrop { background: rgba(3, 3, 10, .82); }
        .document-preview-layout { display: grid; height: 100%; grid-template-rows: auto minmax(0, 1fr) auto; }
        .document-preview header, .document-preview footer { display: flex; align-items: center; gap: 12px; padding: 10px 14px; }
        .document-preview header { flex-wrap: wrap; }
        .document-preview footer { justify-content: center; }
        .document-preview h2 { flex: 1 1 10rem; margin: 0; font-size: 1rem; }
        .document-preview a, .document-preview button { border: 1px solid #536272; border-radius: 8px; padding: 8px 12px; color: inherit; white-space: nowrap; }
        .document-preview button:disabled { opacity: .45; cursor: default; }
        .document-preview-pages { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; background: #08090e; }
        .document-preview-pages img { flex: 0 0 100%; width: 100%; height: 100%; object-fit: contain; scroll-snap-align: start; scroll-snap-stop: always; }
      `}</style>
    </dialog>
  )
}
