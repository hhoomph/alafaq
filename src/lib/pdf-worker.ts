/**
 * Configures the pdf.js worker for react-pdf v11.
 *
 * react-pdf re-exports the pdf.js instance it bundles (pdfjs-dist 6.x) as
 * `pdfjs`; the browser-only global that some versions expose on `window`
 * is not guaranteed to exist, so the module export is the source of truth.
 *
 * Must be called before any <Document /> renders in the browser, otherwise
 * pdf.js falls back to a broken fake worker and throws
 * "Setting up fake worker failed" at runtime.
 */
import { pdfjs } from 'react-pdf'

export function configurePdfWorker(): void {
  if (typeof window === 'undefined') return

  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf/pdf.worker.min.mjs'
}