import type { LabelInventory } from '@/core/models/labelInventory';

/**
 * Service for exporting inventory labels in different formats
 */
class InventoryLabelExportService {

  /**
   * Generates a printable HTML document for inventory labels
   * @param labels Array of inventory labels to include in the export
   * @returns HTML string ready for printing
   */
  generateLabelsHtml(labels: LabelInventory[]): string {
    const labelsHtml = labels.map((label) => {
      const inv = label.inventory;
      return `
        <div class="label-container">
            <div class="label">
              <div class="label-content">
                <div class="qr-code">
                  ${label.QR ? `<img src="${label.QR}" alt="QR Code" class="qr-image">` : '<div class="qr-placeholder">QR not available</div>'}
                </div>
                <div class="label-text">
                  <div class="label-sn">SN: ${inv.id || ''}</div>
                   <div class="label-brand">AlliesBar</div>
                 </div>
                </div>
              </div>
            </div>
          </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
          <title>Inventory Labels</title>
          <style>
            @media print {
              body { margin: 0; padding: 0; width: 58mm; }
              .labels-wrapper { display: block; width: 58mm; }
              @page { size: 60mm 40mm; margin: 0; }
              .label-container { page-break-after: always; page-break-inside: avoid; height: auto; }
            }
            html, body { font-family: Arial, sans-serif; margin: 0; padding: 0; color: #000; width: 58mm; max-width: 58mm; }
            .labels-wrapper { display: block; width: 58mm; }
            .label-container { width: 58mm; height: 38mm; margin: 0 auto; box-sizing: border-box; overflow: hidden; border: none; position: relative; }
            .label { padding: 0; border: none; height: 100%; }
            .label-content { display: flex; border: none; padding: 1mm; align-items: center; box-sizing: border-box; height: 100%; position: relative; }
            .qr-code { width: 15mm; height: 15mm; margin-right: 3mm; flex-shrink: 0; }
            .qr-image { width: 100%; height: 100%; object-fit: contain; display: block; }
            .qr-placeholder { width: 100%; height: 100%; border: 1px dashed #ccc; display: flex; justify-content: center; align-items: center; font-size: 6pt; }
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
   * @param labels Array of inventory labels to print
   */
  printLabels(labels: LabelInventory[]): void {
    // Filtra etiquetas inválidas (sin inventory)
    const validLabels = labels.filter(l => l && l.inventory);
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
    }
  }

  /**
   * Exports inventory labels as CSV
   * @param labels Array of inventory labels
   */
  exportCsv(labels: LabelInventory[]): void {
    const csv = [
      ['Inventory ID', 'Status', 'Barcode', 'Station', 'Sale Price', 'Discharge Date'],
      ...labels.map(l => [
        l.inventory.id,
        l.inventory.status,
        l.inventory.barcode,
        l.inventory.id_station,
        l.inventory.sale_price,
        l.inventory.discharge_date,
      ]),
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventory-labels.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}

export const inventoryLabelExportService = new InventoryLabelExportService();
