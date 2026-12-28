/**
 * Configures the pdf.js worker for react-pdf v11.
 *
 * react-pdf re-exports the pdf.js instance it bundles (pdfjs-dist 6.x) as
 * `pdfjs`; the browser-only global that some versions expose on `window`
 * is not guaranteed to exist, so the module export is the source of truth.
 *
 * The worker source must be set before any <Document /> mounts, because
 * react-pdf creates the PDFWorker from within a child effect. Setting it
 * here at module scope guarantees it is in place in time.
 */
import { pdfjs } from 'react-pdf'

function setWorkerSrc(): void {
  if (typeof window === 'undefined') return
  pdfjs.GlobalWorkerOptions.workerSrc = '/api/pdf-worker'
}

setWorkerSrc()

export function configurePdfWorker(): void {
  setWorkerSrc()
}
