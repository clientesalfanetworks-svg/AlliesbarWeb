import jsPDF from 'jspdf';
import type { BottleLabel } from '@/core/models/labelBottle';

/**
 * Loads an image URL and returns a data URL (base64 PNG).
 * Returns null if the image fails to load.
 */
function loadImageAsDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Service for exporting bottle labels as PDF (2" × 1").
 * Uses the same jsPDF approach as the client-approved test (Prueba 3).
 * On mobile (Web Share API) offers sharing; otherwise downloads the file.
 */
class LabelExportService {

  /**
   * Generates a 2" × 1" PDF per label with QR and text,
   * then shares (mobile) or downloads (desktop).
   * @param labels Array of bottle labels to export
   */
  async downloadLabelsPdf(labels: BottleLabel[]): Promise<void> {
    const validLabels = labels.filter(l => l && (l.id || l.name));
    if (validLabels.length === 0) {
      alert('No hay etiquetas válidas para exportar.');
      return;
    }

    // Pre-load all QR images as data URLs
    const qrDataUrls = await Promise.all(
      validLabels.map(label =>
        label.QR ? loadImageAsDataUrl(label.QR) : Promise.resolve(null)
      )
    );

    // PDF 2" × 1" landscape (same as pruebas.html Prueba 3)
    const doc = new jsPDF({ orientation: 'l', unit: 'in', format: [2, 1] });

    for (let i = 0; i < validLabels.length; i++) {
      if (i > 0) doc.addPage([2, 1], 'l');

      const label = validLabels[i];
      const qrDataUrl = qrDataUrls[i];

      // QR code (left side)
      if (qrDataUrl) {
        doc.addImage(qrDataUrl, 'PNG', 0.08, 0.12, 0.76, 0.76);
      } else {
        doc.setFontSize(8);
        doc.text('QR no disponible', 0.15, 0.45);
      }

      // Text (right side)
      doc.setFontSize(10);
      doc.text('AlliesBar', 0.95, 0.5);
      doc.setFontSize(8);
      doc.text(`SN: ${label.id || ''}`, 0.95, 0.68);
    }

    // Open PDF in new window and trigger print dialog
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const printWindow = window.open(pdfUrl, '_blank');

    if (printWindow) {
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          printWindow.onafterprint = () => {
            URL.revokeObjectURL(pdfUrl);
          };
        }, 200);
      };
    } else {
      // Fallback: if popup blocked, download instead
      doc.save(validLabels.length === 1
        ? `etiqueta-${validLabels[0].id || 'label'}.pdf`
        : `etiquetas-bottles-${validLabels.length}.pdf`);
      URL.revokeObjectURL(pdfUrl);
    }
  }

  /**
   * Backward-compatible alias — calls downloadLabelsPdf.
   * @param labels Array of bottle labels
   */
  printLabels(labels: BottleLabel[]): void {
    this.downloadLabelsPdf(labels);
  }
}

// Create and export a singleton instance
export const labelExportService = new LabelExportService();