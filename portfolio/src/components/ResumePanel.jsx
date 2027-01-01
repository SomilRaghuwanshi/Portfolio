import { Download, ExternalLink, FileText } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { useMagnetic } from '../utils/useInteractiveMotion';

export default function ResumePanel() {
  const { pdfPath, downloadFilename, lastUpdated } = SITE_CONTENT.sections.resume;
  const previewSrc = `${pdfPath}#page=1&view=FitH`;
  const magneticDownload = useMagnetic(5);

  return (
    <div className="space-y-6">
      {/* Resume PDF Preview Card */}
      <div className="glass-card rounded-[20px] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between gap-2 bg-[#0B1220]/50">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-coral flex-shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs text-ink break-all lg:truncate">{downloadFilename}</span>
          </div>
          <span className="font-mono text-[11px] text-muted flex-shrink-0">PDF Preview</span>
        </div>

        {/* Desktop Inline PDF Preview */}
        <div className="hidden lg:block w-full h-[520px] bg-[#0D0D0D]">
          <object
            data={previewSrc}
            type="application/pdf"
            aria-label="Resume PDF preview"
            className="w-full h-full"
          >
            <div className="h-full flex flex-col items-center justify-center p-6 text-center gap-3">
              <FileText className="w-8 h-8 text-muted" aria-hidden="true" />
              <p className="text-sm text-ink">
                Inline PDF preview is unavailable in this browser.
              </p>
              <p className="text-xs text-muted max-w-md">
                Use the buttons below to download the PDF or open it in a new tab.
              </p>
            </div>
          </object>
        </div>

        {/* Mobile / Tablet Fallback Card */}
        <div className="lg:hidden p-6 text-center space-y-2 bg-[#0D0D0D]">
          <FileText className="w-7 h-7 text-coral mx-auto" aria-hidden="true" />
          <p className="text-base text-ink font-medium">Resume PDF Ready</p>
          <p className="text-base text-muted">
            Mobile browsers do not reliably embed inline PDFs. Tap &ldquo;View in new tab&rdquo; or
            &ldquo;Download Resume (PDF)&rdquo; below.
          </p>
        </div>
      </div>

      {/* Action Buttons & Last Updated */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3.5">
          <a
            ref={magneticDownload.ref}
            onMouseMove={magneticDownload.onMouseMove}
            onMouseLeave={magneticDownload.onMouseLeave}
            href={pdfPath}
            download={downloadFilename}
            className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[44px] lg:min-h-0 px-5 py-3 bg-coral hover:bg-[#d63835] text-white text-base lg:text-sm font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <Download className="relative z-10 w-4 h-4" aria-hidden="true" />
            <span className="relative z-10">Download Resume (PDF)</span>
          </a>

          <a
            href={pdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[44px] lg:min-h-0 px-5 py-3 bg-white/[0.025] border border-white/[0.08] hover:border-white/[0.18] hover:shadow-[0_0_24px_-6px_rgba(56,189,248,0.16)] text-ink text-base lg:text-sm font-medium rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <span className="relative z-10">View in new tab</span>
            <ExternalLink className="relative z-10 w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <p className="font-ui tabular-nums text-base lg:text-xs text-muted">Last updated: {lastUpdated}</p>
      </div>
    </div>
  );
}
