import type { PointSale } from '@/core/models/point-sale';
import { PaymentMethodLabels } from '@/core/models/point-sale';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  clientName?: string;
  name?: string;
  [key: string]: any;
}

/**
 * Service for exporting Point of Sale receipts/invoices
 */
class PointSaleExportService {
  /**
   * Gets the business name from the JWT token
   * @returns Business name or fallback text
   */
  getBusinessName(): string {
    try {
      const token = localStorage.getItem('token');
      if (!token) return 'ALLIESBAR';
      const decoded = jwtDecode<DecodedToken>(token);
      return decoded.clientName || decoded.name || 'ALLIESBAR';
    } catch (error) {
      console.error('Error decoding token:', error);
      return 'ALLIESBAR';
    }
  }

  /**
   * Formats a date to a readable string
   * @param dateString ISO date string
   * @returns Formatted date string
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  /**
   * Formats currency values
   * @param value Numeric value
   * @returns Formatted currency string
   */
  formatCurrency(value: number): string {
    return `$${value.toFixed(2)}`;
  }

  /**
   * Generates a printable HTML receipt for a point of sale
   * @param pointSale Point of sale data
   * @returns HTML string ready for printing
   */
  generateReceiptHtml(pointSale: PointSale): string {
    const businessName = this.getBusinessName();
    const date = this.formatDate(pointSale.cretedAt);
    const paymentMethod = PaymentMethodLabels[pointSale.payment_method] || pointSale.payment_method;
    const subtotal = pointSale.total - pointSale.tax;

    // 🔥 NUEVO: Calcular altura dinámica
    const bottlesCount = pointSale.DetailtPointSaleInventory?.length || 0;
    const cocktailsCount = pointSale.DetailtPointSaleCocktail?.length || 0;
    
    // Estimación de altura (en mm):
    const baseHeight = 30 + 15 + 20 + 15 + 20; // 100mm base
    const itemsHeight = (bottlesCount * 15) + (cocktailsCount * 15);
    const calculatedHeight = baseHeight + itemsHeight;
    
    // Mínimo 150mm, máximo 1000mm
    const receiptHeight = Math.min(Math.max(calculatedHeight, 150), 1000);

    // Generate bottles section
    const bottlesHtml = bottlesCount > 0
      ? `
        <div class="section">
          <div class="section-title">🍾 BOTTLES</div>
          ${pointSale.DetailtPointSaleInventory.map(item => `
            <div class="item">
              <div class="item-row">
                <span class="item-name">${item.inventory.bottle.name}</span>
                <span class="item-price">${this.formatCurrency(item.inventory.sale_price)}</span>
              </div>
              <div class="item-detail">${item.inventory.bottle.type} - ${item.inventory.bottle.category}</div>
              <div class="item-detail">SN: ${item.inventory.bottle.id} | ${item.inventory.remainingML}ml | ${item.inventory.station.type}</div>
            </div>
          `).join('')}
        </div>
      `
      : '';

    // Generate cocktails section
    const cocktailsHtml = cocktailsCount > 0
      ? `
        <div class="section">
          <div class="section-title">🍸 COCKTAILS</div>
          ${pointSale.DetailtPointSaleCocktail.map(item => {
            const itemTotal = item.cocktailMenu.price_sale * item.quantity;
            return `
              <div class="item">
                <div class="item-row">
                  <span class="item-name">${item.cocktailMenu.name}</span>
                  <span class="item-price">${this.formatCurrency(itemTotal)}</span>
                </div>
                <div class="item-detail">${item.cocktailMenu.category}${item.cocktailMenu.isAlcoholic ? ' • Alcoholic' : ''}</div>
                <div class="item-detail">Qty: ${item.quantity} × ${this.formatCurrency(item.cocktailMenu.price_sale)}</div>
              </div>
            `;
          }).join('')}
        </div>
      `
      : '';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
          <title>Receipt #${pointSale.id}</title>
          <style>
            @media print {
              body { margin: 0; padding: 0; width: 80mm; }
              .receipt-wrapper { display: block; width: 80mm; }
              @page { size: 80mm ${receiptHeight}mm; margin: 0; }
            }
            html, body { 
              font-family: 'Courier New', monospace; 
              margin: 0; 
              padding: 0; 
              color: #000; 
              width: 80mm; 
              max-width: 80mm; 
            }
            .receipt-wrapper { 
              display: block; 
              width: 80mm; 
              padding: 3mm;
              box-sizing: border-box;
            }
            .header {
              text-align: center;
              border-bottom: 2px dashed #000;
              padding-bottom: 3mm;
              margin-bottom: 3mm;
            }
            .business-name {
              font-size: 14pt;
              font-weight: bold;
              margin-bottom: 2mm;
            }
            .receipt-title {
              font-size: 11pt;
              font-weight: bold;
              margin-bottom: 1mm;
            }
            .receipt-info {
              font-size: 8pt;
              margin-bottom: 0.5mm;
            }
            .client-info {
              margin-bottom: 3mm;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              font-size: 8pt;
              margin-bottom: 0.5mm;
            }
            .divider {
              border-bottom: 1px dashed #000;
              margin: 2mm 0;
            }
            .section {
              margin-bottom: 3mm;
            }
            .section-title {
              font-size: 9pt;
              font-weight: bold;
              margin-bottom: 1mm;
              border-bottom: 1px solid #000;
              padding-bottom: 0.5mm;
            }
            .item {
              margin-bottom: 2mm;
              padding-bottom: 1.5mm;
              border-bottom: 1px dotted #ccc;
            }
            .item:last-child {
              border-bottom: none;
            }
            .item-row {
              display: flex;
              justify-content: space-between;
              font-weight: bold;
              font-size: 8pt;
              margin-bottom: 0.5mm;
            }
            .item-name {
              flex: 1;
              padding-right: 2mm;
            }
            .item-price {
              white-space: nowrap;
            }
            .item-detail {
              font-size: 7pt;
              color: #333;
              margin-top: 0.3mm;
            }
            .totals {
              margin-top: 3mm;
              border-top: 2px solid #000;
              padding-top: 2mm;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              font-size: 9pt;
              margin-bottom: 1mm;
            }
            .grand-total {
              font-size: 11pt;
              font-weight: bold;
              border-top: 1px solid #000;
              padding-top: 1.5mm;
              margin-top: 1.5mm;
            }
            .footer {
              text-align: center;
              margin-top: 4mm;
              padding-top: 2mm;
              border-top: 2px dashed #000;
              font-size: 8pt;
            }
            .footer-message {
              margin-bottom: 1mm;
              font-style: italic;
            }
            .footer-info {
              font-size: 7pt;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="receipt-wrapper">
            <div class="header">
              <div class="business-name">${businessName}</div>
              <div class="receipt-title">SALES RECEIPT</div>
              <div class="receipt-info">Receipt #${pointSale.id}</div>
              <div class="receipt-info">${date}</div>
            </div>
            <div class="client-info">
              <div class="info-row">
                <span><strong>Client:</strong></span>
                <span>${pointSale.client}</span>
              </div>
              <div class="info-row">
                <span><strong>Payment:</strong></span>
                <span>${paymentMethod}</span>
              </div>
              <div class="info-row">
                <span><strong>Cashier:</strong></span>
                <span>${pointSale.user.name}</span>
              </div>
            </div>
            <div class="divider"></div>
            ${bottlesHtml}
            ${cocktailsHtml}
            <div class="totals">
              <div class="total-row">
                <span>Subtotal:</span>
                <span>${this.formatCurrency(subtotal)}</span>
              </div>
              ${pointSale.tax > 0 ? `
                <div class="total-row">
                  <span>Tax:</span>
                  <span>${this.formatCurrency(pointSale.tax)}</span>
                </div>
              ` : ''}
              <div class="total-row grand-total">
                <span>TOTAL:</span>
                <span>${this.formatCurrency(pointSale.total)}</span>
              </div>
            </div>
            <div class="footer">
              <div class="footer-message">Thank you for your purchase!</div>
              <div class="footer-info">Powered by AlliesBar POS</div>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Opens a print dialog with the formatted receipt
   * @param pointSale Point of sale data to print
   */
  printReceipt(pointSale: PointSale): void {
    if (!pointSale) {
      alert('No receipt data available.');
      return;
    }

    const receiptHtml = this.generateReceiptHtml(pointSale);
    const blob = new Blob([receiptHtml], { type: 'text/html' });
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
      alert('Unable to open print window. Check popup blocker.');
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Exports point of sale data as CSV
   * @param pointSales Array of point of sale records
   */
  exportCsv(pointSales: PointSale[]): void {
    const rows = [
      ['ID', 'Date', 'Client', 'Payment Method', 'Subtotal', 'Tax', 'Total', 'Cashier', 'Items Count']
    ];

    pointSales.forEach(ps => {
      const itemsCount = 
        (ps.DetailtPointSaleInventory?.length || 0) + 
        (ps.DetailtPointSaleCocktail?.length || 0);
      const subtotal = ps.total - ps.tax;

      rows.push([
        ps.id.toString(),
        this.formatDate(ps.cretedAt),
        ps.client,
        PaymentMethodLabels[ps.payment_method] || ps.payment_method,
        this.formatCurrency(subtotal),
        this.formatCurrency(ps.tax),
        this.formatCurrency(ps.total),
        ps.user.name,
        itemsCount.toString()
      ]);
    });

    const csv = rows.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `point-sales-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Exports detailed point of sale data as CSV (with line items)
   * @param pointSales Array of point of sale records
   */
  exportDetailedCsv(pointSales: PointSale[]): void {
    const rows = [
      ['Receipt ID', 'Date', 'Client', 'Payment Method', 'Item Type', 'Item Name', 'Category', 'Quantity', 'Unit Price', 'Total', 'Cashier']
    ];

    pointSales.forEach(ps => {
      ps.DetailtPointSaleInventory?.forEach(item => {
        rows.push([
          ps.id.toString(),
          this.formatDate(ps.cretedAt),
          ps.client,
          PaymentMethodLabels[ps.payment_method] || ps.payment_method,
          'Bottle',
          item.inventory.bottle.name,
          `${item.inventory.bottle.type} - ${item.inventory.bottle.category}`,
          '1',
          this.formatCurrency(item.inventory.sale_price),
          this.formatCurrency(item.inventory.sale_price),
          ps.user.name
        ]);
      });

      ps.DetailtPointSaleCocktail?.forEach(item => {
        const total = item.cocktailMenu.price_sale * item.quantity;
        rows.push([
          ps.id.toString(),
          this.formatDate(ps.cretedAt),
          ps.client,
          PaymentMethodLabels[ps.payment_method] || ps.payment_method,
          'Cocktail',
          item.cocktailMenu.name,
          item.cocktailMenu.category,
          item.quantity.toString(),
          this.formatCurrency(item.cocktailMenu.price_sale),
          this.formatCurrency(total),
          ps.user.name
        ]);
      });
    });

    const csv = rows.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `point-sales-detailed-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}

export const pointSaleExportService = new PointSaleExportService();