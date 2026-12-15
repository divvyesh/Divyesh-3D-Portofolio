'use client'

import { useState, type MouseEvent } from 'react'
import DocumentPreview from '@/components/DocumentPreview'
import { highlightHtml } from '@/lib/highlight'

type Preview = { title: string; images: string[]; pdfUrl: string }

export default function V25Section({ html }: { html: string }) {
  const [preview, setPreview] = useState<Preview | null>(null)

  function openPreview(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest<HTMLButtonElement>('button[data-preview]')
    if (!button) return

    const { preview: directory, pages, pdf, title } = button.dataset
    const images = Array.from({ length: Number(pages) }, (_, index) =>
      '/pdfs/slides/' + directory + '/s-' + String(index + 1).padStart(2, '0') + '.jpg'
    )
    setPreview({
      title: title || button.textContent?.trim() || 'Document preview',
      images,
      pdfUrl: '/pdfs/' + pdf,
    })
  }

  return (
    <>
      <div onClick={openPreview} dangerouslySetInnerHTML={{ __html: highlightHtml(html) }} style={{ width: '100%' }} />
      {preview && <DocumentPreview {...preview} onClose={() => setPreview(null)} />}
    </>
  )
}
