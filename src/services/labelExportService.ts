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
    // Create an HTML template for printing
    const labelsHtml = labels.map((label) => {
      const bottle = label.bottle;
      // Format the QR code and label information as per the design
      return `
        <div class="label-container">
          <!-- Label Container - 58mm width -->
          <div class="label">
            <div class="label-content">
              <!-- QR Code on the left -->
              <div class="qr-code">
                ${label.QR ? 
                  `<img src="${label.QR}" alt="QR Code" class="qr-image">` : 
                  '<div class="qr-placeholder">QR not available</div>'}
              </div>
              
              <!-- Text Information on the right -->
              <div class="label-text">
                <div class="label-sn">SN: ${bottle.id || ''}</div>
                <div class="label-type">${bottle.type || 'N/A'}</div>
                <div class="label-brand">${bottle.brand || 'N/A'}</div>
                <div class="label-location">${bottle.manufacture || 'N/A'}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Create the full HTML document with proper styling for the labels
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bottle Labels</title>
          <style>
            @media print {
              body {
                margin: 0;
                padding: 0;
              }
              .labels-wrapper {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
              }
              @page {
                size: auto;
                margin: 10mm;
              }
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              color: #000;
            }
            .labels-wrapper {
              display: flex;
              flex-wrap: wrap;
              justify-content: flex-start;
              gap: 5mm;
              padding: 5mm;
            }
            .label-container {
              width: 58mm;
              margin: 10mm auto;
              page-break-inside: avoid;
            }
            .label {
              padding: 3mm;
            }
            .label-content {
              display: flex;
              border: 2px dashed #000;
              border-radius: 6mm;
              padding: 2mm;
              align-items: center;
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
            }
            .qr-placeholder {
              width: 100%;
              height: 100%;
              border: 1px solid #ccc;
              display: flex;
              justify-content: center;
              align-items: center;
              font-size: 6pt;
            }
            .label-text {
              flex: 1;
              text-align: right;
              line-height: 1.2;
            }
            .label-sn {
              font-size: 9pt;
              font-weight: bold;
              margin-bottom: 1mm;
            }
            .label-type {
              font-size: 10pt;
              font-weight: bold;
            }
            .label-brand {
              font-size: 10pt;
              font-weight: bold;
              margin-bottom: 1mm;
            }
            .label-location {
              font-size: 8pt;
            }
              display: flex;
              justify-content: center;
              align-items: center;
              font-size: 6pt;
              text-align: center;
            }
            .qr-info {
              flex: 1;
              font-size: 7pt;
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
    // Generate the HTML content for all labels
    const labelsHtml = this.generateLabelsHtml(labels);

    // Create a Blob with the HTML content
    const blob = new Blob([labelsHtml], { type: 'text/html' });
    
    // Create a URL for the Blob
    const url = URL.createObjectURL(blob);
    
    // Open the URL in a new tab for printing
    const printWindow = window.open(url, '_blank');
    
    if (printWindow) {
      printWindow.onload = () => {
        // Automatically trigger the print dialog
        printWindow.print();
        // Clean up by revoking the object URL
        URL.revokeObjectURL(url);
      };
    }
  }
}

// Create and export a singleton instance
export const labelExportService = new LabelExportService();
