import React, { useRef, useState } from 'react';
import { jsPDF } from 'jspdf';

interface CVPreviewProps {
  content: string;
  isGenerating: boolean;
  hasContent: boolean;
  candidateName: string;
}

export const CVPreview: React.FC<CVPreviewProps> = ({
  content,
  isGenerating,
  hasContent,
  candidateName,
}) => {
  const previewRef = useRef<HTMLPreElement>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'loading' | 'done'>('idle');

  // ── Copy to clipboard ─────────────────────────────────────
  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }
  };

  // ── Download as PDF ───────────────────────────────────────
  const handleDownloadPDF = () => {
    if (!content) return;
    setPdfStatus('loading');

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const maxWidth = pageWidth - margin * 2;
      const lineHeight = 5;
      let y = margin;

      const lines = content.split('\n');

      for (const rawLine of lines) {
        // Section separator lines
        if (/^─+$/.test(rawLine.trim())) {
          if (y > margin + 5) {
            doc.setDrawColor(180, 180, 180);
            doc.line(margin, y, pageWidth - margin, y);
            y += 3;
          }
          continue;
        }

        // Detect heading lines (ALL CAPS, short)
        const isHeading =
          rawLine.trim().length > 0 &&
          rawLine.trim() === rawLine.trim().toUpperCase() &&
          rawLine.trim().length < 50 &&
          !/^[•\-]/.test(rawLine.trim());

        // Detect name line (first non-empty line)
        const isName =
          y < margin + 10 &&
          rawLine.trim().length > 0 &&
          /^[A-ZÀÂÉÈÊËÎÏÔÙÛÜÇŒÆ ]+$/.test(rawLine.trim());

        if (isName) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(16);
          doc.setTextColor(30, 64, 175); // blue
        } else if (isHeading) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(30, 64, 175);
        } else {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(30, 30, 30);
        }

        const wrapped = doc.splitTextToSize(rawLine, maxWidth);
        const blockHeight = wrapped.length * lineHeight;

        // Page break
        if (y + blockHeight > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }

        if (rawLine.trim()) {
          doc.text(wrapped, margin, y);
          y += blockHeight + (isHeading ? 2 : 1);
        } else {
          y += lineHeight * 0.4;
        }
      }

      const filename = candidateName
        ? `CV_${candidateName.replace(/\s+/g, '_')}.pdf`
        : 'CV_ATS.pdf';
      doc.save(filename);
      setPdfStatus('done');
      setTimeout(() => setPdfStatus('idle'), 2000);
    } catch (err) {
      console.error('PDF generation error:', err);
      setPdfStatus('idle');
    }
  };

  // ── Empty state ───────────────────────────────────────────
  if (!hasContent && !isGenerating) {
    return (
      <div className="cv-preview empty-state">
        <div className="empty-icon">📄</div>
        <h3>Votre CV ATS apparaîtra ici</h3>
        <p>
          Remplissez le formulaire à gauche et cliquez sur{' '}
          <strong>Générer mon CV ATS</strong> pour obtenir un CV optimisé pour les
          systèmes de suivi des candidatures.
        </p>
        <div className="features-list">
          <div className="feature-item">✅ Mots-clés optimisés pour votre poste</div>
          <div className="feature-item">✅ Verbes d'action percutants</div>
          <div className="feature-item">✅ Format reconnu par les ATS</div>
          <div className="feature-item">✅ Copier / Télécharger en PDF</div>
        </div>
      </div>
    );
  }

  return (
    <div className="cv-preview">
      {/* Toolbar */}
      <div className="preview-toolbar">
        <div className="preview-toolbar-left">
          {isGenerating ? (
            <span className="generating-badge">
              <span className="dot-pulse" />
              Génération en cours…
            </span>
          ) : hasContent ? (
            <span className="ready-badge">✅ CV prêt</span>
          ) : null}
        </div>
        <div className="preview-toolbar-right">
          <button
            className={`btn-action ${copyStatus === 'copied' ? 'success' : ''}`}
            onClick={handleCopy}
            disabled={!hasContent || isGenerating}
            title="Copier le texte"
          >
            {copyStatus === 'copied' ? '✅ Copié !' : copyStatus === 'error' ? '❌ Erreur' : '📋 Copier'}
          </button>
          <button
            className={`btn-action btn-pdf ${pdfStatus === 'done' ? 'success' : ''}`}
            onClick={handleDownloadPDF}
            disabled={!hasContent || isGenerating || pdfStatus === 'loading'}
            title="Télécharger en PDF"
          >
            {pdfStatus === 'loading'
              ? '⏳ PDF…'
              : pdfStatus === 'done'
              ? '✅ Téléchargé !'
              : '⬇️ PDF'}
          </button>
        </div>
      </div>

      {/* CV content */}
      <div className="cv-content-wrapper" id="cv-preview-content">
        <pre ref={previewRef} className="cv-text">
          {content}
          {isGenerating && <span className="cursor-blink">▋</span>}
        </pre>
      </div>

      {/* ATS score hint */}
      {hasContent && !isGenerating && (
        <div className="ats-hint">
          <span>💡</span>
          <span>
            Ce CV est optimisé pour les ATS. Copiez-le dans un traitement de texte (Word, Google
            Docs) pour finaliser la mise en forme visuelle avant envoi.
          </span>
        </div>
      )}
    </div>
  );
};
