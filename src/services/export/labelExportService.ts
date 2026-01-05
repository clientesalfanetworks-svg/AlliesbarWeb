import type { BottleLabel } from '@/core/models/labelBottle';

/**
 * Service for exporting bottle labels in different formats
 */
class LabelExportService {

  /**
   * Generates a printable HTML document for bottle labels
   * @param labels Array of bottle labels to include in the export
   * @returns HTML string ready for printing
   */
  generateLabelsHtml(labels: BottleLabel[]): string {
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
                  <div class="label-brand">AlliesBar</div>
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
              body { margin: 0; padding: 0; width: 38.1mm; }
              .labels-wrapper { display: block; width: 38.1mm; }
              @page { size: 38.1mm 25.4mm; margin: 0; }
              .label-container { page-break-after: always; page-break-inside: avoid; height: auto; }
            }
            html, body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 0; 
              color: #000; 
              width: 38.1mm; 
              max-width: 38.1mm; 
            }
            .labels-wrapper { display: block; width: 38.1mm; }
            .label-container { 
              width: 38.1mm; 
              height: 25.4mm; 
              margin: 0 auto; 
              box-sizing: border-box; 
              overflow: hidden; 
              border: none; 
              position: relative;
            }
            .label { padding: 0; border: none; height: 100%; }
            .label-content { 
              display: flex; 
              border: none; 
              padding: 1mm; 
              align-items: center; 
              box-sizing: border-box; 
              height: 100%; 
              position: relative;
            }
            .qr-code { 
              width: 20mm; 
              height: 20mm; 
              margin-right: 2mm; 
              flex-shrink: 0; 
            }
            .qr-image { 
              width: 100%; 
              height: 100%; 
              object-fit: contain; 
              display: block; 
            }
            .qr-placeholder { 
              width: 100%; 
              height: 100%; 
              border: 1px dashed #ccc; 
              display: flex; 
              justify-content: center; 
              align-items: center; 
              font-size: 5pt; 
            }
         .label-text { 
              flex: 1; 
              text-align: center; 
              line-height: 1.1; 
              display: flex; 
              flex-direction: column; 
              justify-content: center;
              align-items: center;
              padding: 0 0.5mm;
            }
            
            .label-sn { 
              font-size: 7pt; 
              font-weight: bold; 
              white-space: nowrap;
              margin-bottom: 1mm;
              width: 100%;
            }
            .label-brand {
              font-size: 8pt;
              font-weight: bold;
              color: #000;
              text-align: center;
              width: 100%;
            }
            .label-logo {
              width: 100%;
              display: flex;
              justify-content: center;
              align-items: center;
            }
            
            .label-logo svg {
              width: 85%;
              height: auto;
              max-height: 15mm;
            }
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