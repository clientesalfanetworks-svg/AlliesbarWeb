import type { BottleLabel } from '@/core/models/labelBottle';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  clientName?: string;
  name?: string;
  [key: string]: any;
}

/**
 * Service for exporting bottle labels in different formats
 */
class LabelExportService {
  /**
   * Gets the client name from the JWT token
   * @returns Client name or fallback text
   */
  getClientName(): string {
    try {
      const token = localStorage.getItem("token");
      if (!token) return "ALLIESBAR";

      const decoded = jwtDecode<DecodedToken>(token);
      return decoded.clientName || decoded.name || "ALLIESBAR";
    } catch (error) {
      console.error("Error decoding token:", error);
      return "ALLIESBAR";
    }
  }
  /**
   * Generates a printable HTML document for bottle labels
   * @param labels Array of bottle labels to include in the export
   * @returns HTML string ready for printing
   */
  generateLabelsHtml(labels: BottleLabel[]): string {
    const clientName = this.getClientName();
    const labelsHtml = labels
      .map((label) => {
        const bottle = label;
        return `
          <div class="label-container">
            <div class="label">
              <div class="label-content">
                <div class="qr-code">
                  ${label.QR ? `<img src="${label.QR}" alt="QR Code" class="qr-image">` : '<div class="qr-placeholder">QR not available</div>'}
                </div>
                <div class="label-text">
                  <div class="label-sn">SN: ${bottle.id || ''}</div>
                  <div class="label-category">${bottle.category || 'N/A'}</div>
                  <div class="label-brand">${bottle.name || 'N/A'}</div>
                  <div class="label-location">${clientName || 'ALLIESBAR'}</div>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
          <title>Bottle Labels</title>
          <style>
            @media print {
              body { margin: 0; padding: 0; width: 58mm; }
              .labels-wrapper { display: block; width: 58mm; }
              @page { size: 60mm 40mm; margin: 0; }
              .label-container { page-break-after: always; page-break-inside: avoid; height: auto; }
            }
            html, body { font-family: Arial, sans-serif; margin: 0; padding: 0; color: #000; width: 58mm; max-width: 58mm; }
            .labels-wrapper { display: block; width: 58mm; }
            .label-container { width: 58mm; height: 38mm; margin: 0 auto; box-sizing: border-box; overflow: hidden; border: none; }
            .label { padding: 0; border: none; height: 100%; }
            .label-content { display: flex; border: none; padding: 1mm; align-items: center; box-sizing: border-box; height: 100%; }
            .qr-code { width: 30mm; height: 30mm; margin-right: 2mm; flex-shrink: 0; }
            .qr-image { width: 100%; height: 100%; object-fit: contain; display: block; }
            .qr-placeholder { width: 100%; height: 100%; border: 1px dashed #ccc; display: flex; justify-content: center; align-items: center; font-size: 6pt; }
            .label-text { flex: 1; text-align: right; line-height: 1.2; display: flex; flex-direction: column; justify-content: center; }
            .label-sn { font-size: 8pt; font-weight: bold; margin-bottom: 0.5mm; }
            .label-category { font-size: 9pt; font-weight: bold; margin-bottom: 0.3mm; }
            .label-brand { font-size: 9pt; font-weight: bold; margin-bottom: 0.3mm; }
            .label-location { font-size: 7pt; color: #333; }
          </style>
        </head>
        <body>
          <div class="labels-wrapper">
            ${labelsHtml}
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Opens a print dialog with the formatted labels
   * @param labels Array of bottle labels to print
   */
  printLabels(labels: BottleLabel[]): void {
    // Filtra etiquetas inválidas (sin id)
    const validLabels = labels.filter(l => l && (l.id || l.name));
    if (validLabels.length === 0) {
      alert('No hay etiquetas válidas para imprimir.');
      return;
    }

    const labelsHtml = this.generateLabelsHtml(validLabels);
    const blob = new Blob([labelsHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, '_blank');

    if (printWindow) {
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          printWindow.onafterprint = () => {
            URL.revokeObjectURL(url);
          };
        }, 200);
      };
    } else {
      // Popup blocked — open blank window fallback (call from user gesture recommended)
      alert('Unable to open print window. Check popup blocker or run from a user gesture.');
      URL.revokeObjectURL(url);
    }
  }
}

// Create and export a singleton instance
export const labelExportService = new LabelExportService();
