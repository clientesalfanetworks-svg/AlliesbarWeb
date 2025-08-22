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
    // Get the client name from the JWT token
    const clientName = this.getClientName();

    // Create an HTML template for printing
    const labelsHtml = labels.map((label) => {
      const bottle = label;
      console.log('Generating label for bottle:', bottle);
      // Format the QR code and label information as per the design - each in its own container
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
                <div class="label-category">${bottle.category || 'N/A'}</div>
                <div class="label-brand">${bottle.brand || 'N/A'}</div>
                <div class="label-location">${clientName || 'ALLIESBAR'}</div>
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
          <meta charset="UTF-8">
          <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
          <title>Bottle Labels</title>
          <style>
            @media print {
              body {
                margin: 0;
                padding: 0;
                width: 58mm;
              }
              .labels-wrapper {
                display: block;
                width: 58mm;
              }
              @page {
                size: 58mm auto;
                margin: 0;
              }
              .label-container {
                page-break-after: always;
                page-break-inside: avoid;
                height: auto;
              }
            }
            html, body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              color: #000;
              width: 58mm;
              max-width: 58mm;
            }
            .labels-wrapper {
              display: block;
              width: 58mm;
            }
            .label-container {
              width: 58mm;
              margin: 0 auto;
              box-sizing: border-box;
              overflow: hidden;
            }
            .label {
              padding: 1mm;
            }
            .label-content {
              display: flex;
              border: 1.5px dashed #000;
              border-radius: 4mm;
              padding: 1mm;
              align-items: center;
              box-sizing: border-box;
            }
            .qr-code {
              width: 16mm;
              height: 16mm;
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
              line-height: 1.1;
            }
            .label-sn {
              font-size: 8pt;
              font-weight: bold;
              margin-bottom: 0.5mm;
            }
            .label-category {
              font-size: 9pt;
              font-weight: bold;
            }
            .label-brand {
              font-size: 9pt;
              font-weight: bold;
              margin-bottom: 0.5mm;
            }
            .label-location {
              font-size: 7pt;
            }
            .qr-placeholder {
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
        // Add print-specific script to properly configure printing
        const styleElement = printWindow.document.createElement('style');
        styleElement.textContent = `
          @page {
            size: 58mm auto !important;
            margin: 0 !important;
          }
          html, body {
            width: 58mm !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        `;
        printWindow.document.head.appendChild(styleElement);

        // Add script to configure print settings
        const scriptElement = printWindow.document.createElement('script');
        scriptElement.textContent = `
          // Function to handle print settings
          function configurePrint() {
            const mediaQueryList = window.matchMedia('print');
            mediaQueryList.addListener(function(mql) {
              if (!mql.matches) {
                // Print dialog was closed
                window.close();
              }
            });
          }
          
          // Configure before printing
          configurePrint();
        `;
        printWindow.document.head.appendChild(scriptElement);

        // Short delay to ensure styles are applied
        setTimeout(() => {
          // Automatically trigger the print dialog
          printWindow.print();
          // Clean up by revoking the object URL (only after printing)
          printWindow.onafterprint = () => {
            URL.revokeObjectURL(url);
          };
        }, 200);
      };
    }
  }
}

// Create and export a singleton instance
export const labelExportService = new LabelExportService();
