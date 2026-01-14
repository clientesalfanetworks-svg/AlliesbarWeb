import ExcelJS from 'exceljs';
import QRCode from 'qrcode';
import { getAlliesBarLogos } from './logos';
import { getImageAsBase64, svgDataUrlToPng } from './image';

interface InventoryFlowData {
  outletName: string;
  outletId: number;
  totalIncoming: number;
  totalEmpty: number;
  totalAvailable: number;
  availableBottles: {
    id: number;
    id_bottle: number;
    bottleName: string;
    remainingML: number;
    volumeML: number;
    status: string;
  }[];
}

interface Filters {
  startDate?: string;
  endDate?: string;
  outlet?: string;
}

export async function generateInventoryFlowExcel(
  flowData: InventoryFlowData[],
  clientLogo: string,
  clientName: string,
  filters?: Filters
): Promise<void> {
  console.log('[generateInventoryFlowExcel] Starting Excel generation...', {
    flowDataCount: flowData?.length,
    firstItem: flowData?.[0]
  });

  // Validar que flowData existe y no está vacío
  if (!flowData || !Array.isArray(flowData) || flowData.length === 0) {
    throw new Error('No data available to generate Excel');
  }

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Inventory Flow Report');

  // Styles
  const alliesColor = '1A1A2E';
  const headerColor = '1A1A2E';
  const alternateRowColor = 'F8F9FA';

  // ========== HEADER SECTION ==========
  // Row 1: Title
  sheet.mergeCells('A1:C1');
  sheet.mergeCells('D1:F1');
  sheet.getCell('A1').value = 'AlliesBar Management System';
  sheet.getCell('D1').value = 'Inventory Flow Report';
  
  // Row 2-4: Metadata
  sheet.getCell('D2').value = `Generated on: ${new Date().toLocaleString()}`;
  sheet.getCell('D3').value = `Client: ${clientName}`;

  // Calculate totals
  const totals = flowData.reduce(
    (acc, data) => ({
      incoming: acc.incoming + data.totalIncoming,
      empty: acc.empty + data.totalEmpty,
      available: acc.available + data.totalAvailable,
    }),
    { incoming: 0, empty: 0, available: 0 }
  );

  sheet.getCell('D4').value = `Total Records: ${flowData.length} outlets`;

  // Add filter info
  let currentRow = 5;
  if (filters?.startDate || filters?.endDate) {
    const dateRange = filters.startDate && filters.endDate
      ? `Date Range: ${filters.startDate} - ${filters.endDate}`
      : filters.startDate
      ? `From: ${filters.startDate}`
      : `Until: ${filters.endDate}`;
    sheet.getCell(`D${currentRow}`).value = dateRange;
    currentRow++;
  }
  if (filters?.outlet) {
    sheet.getCell(`D${currentRow}`).value = `Outlet: ${filters.outlet}`;
    currentRow++;
  }

  // Apply styles to header
  ['A1', 'D1'].forEach((cell) => {
    const c = sheet.getCell(cell);
    c.font = { name: 'Helvetica', size: 14, bold: true, color: { argb: alliesColor } } as any;
  });

  ['D2', 'D3', 'D4'].forEach((cell) => {
    const c = sheet.getCell(cell);
    c.font = { name: 'Helvetica', size: 11 } as any;
  });

  // ========== ADD LOGOS ==========
  try {
    const allies = await getAlliesBarLogos();
    if (allies?.copa) {
      let alliesDataUrl = allies.copa as string;
      if (alliesDataUrl.startsWith('data:image/svg+xml')) {
        const converted = await svgDataUrlToPng(alliesDataUrl, 240);
        if (converted) alliesDataUrl = converted;
      }
      const pngData = alliesDataUrl.startsWith('data:') ? alliesDataUrl : await getImageAsBase64(alliesDataUrl);
      if (pngData) {
        const m = pngData.match(/^data:(image\/[^;]+);base64,(.*)$/);
        if (m) {
          const mime = m[1];
          const base64Only = m[2];
          const ext = mime.includes('png') ? 'png' : mime.includes('jpeg') || mime.includes('jpg') ? 'jpeg' : 'png';
          const imageId = workbook.addImage({ base64: base64Only, extension: ext });
          sheet.addImage(imageId, { tl: { col: 0, row: 0 }, ext: { width: 180, height: 60 } });
        }
      }
    }

    const clientSrc = clientLogo;
    if (clientSrc) {
      let clientDataUrl = clientSrc as string;
      if (clientDataUrl.startsWith('data:image/svg+xml')) {
        const convertedClient = await svgDataUrlToPng(clientDataUrl, 200);
        if (convertedClient) clientDataUrl = convertedClient;
      }
      const clientBase64 = clientDataUrl.startsWith('data:') ? clientDataUrl : await getImageAsBase64(clientDataUrl);
      if (clientBase64) {
        const m = clientBase64.match(/^data:(image\/[^;]+);base64,(.*)$/);
        if (m) {
          const mime = m[1];
          const base64Only = m[2];
          const ext = mime.includes('png') ? 'png' : mime.includes('jpeg') || mime.includes('jpg') ? 'jpeg' : 'png';
          const imgId = workbook.addImage({ base64: base64Only, extension: ext });
          sheet.addImage(imgId, { tl: { col: 5, row: 0 }, ext: { width: 140, height: 60 } });
        }
      }
    }
  } catch (err) {
    console.warn('Could not embed images into Excel:', err);
  }

  currentRow += 2; // Blank row

  // ========== OVERALL SUMMARY ==========
  sheet.getCell(`A${currentRow}`).value = 'OVERALL SUMMARY';
  sheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: headerColor } } as any;
  currentRow++;

  sheet.getCell(`A${currentRow}`).value = 'Total Incoming';
  sheet.getCell(`B${currentRow}`).value = 'Total Empty';
  sheet.getCell(`C${currentRow}`).value = 'Total Available';
  currentRow++;

  sheet.getCell(`A${currentRow}`).value = totals.incoming;
  sheet.getCell(`B${currentRow}`).value = totals.empty;
  sheet.getCell(`C${currentRow}`).value = totals.available;
  currentRow += 2;

  // ========== SUMMARY BY OUTLET TABLE ==========
  sheet.getCell(`A${currentRow}`).value = 'SUMMARY BY OUTLET';
  sheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: headerColor } } as any;
  currentRow++;

  // Table headers
  const summaryHeaders = ['Outlet', 'Incoming', 'Empty', 'Available'];
  summaryHeaders.forEach((header, idx) => {
    const cell = sheet.getCell(`${String.fromCharCode(65 + idx)}${currentRow}`);
    cell.value = header;
    cell.font = { bold: true, color: { argb: 'FFFFFF' } } as any;
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: headerColor },
    } as any;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  currentRow++;

  // Table data
  flowData.forEach((data, idx) => {
    sheet.getCell(`A${currentRow}`).value = data.outletName;
    sheet.getCell(`B${currentRow}`).value = data.totalIncoming;
    sheet.getCell(`C${currentRow}`).value = data.totalEmpty;
    sheet.getCell(`D${currentRow}`).value = data.totalAvailable;

    // Alternate row colors
    if (idx % 2 === 1) {
      ['A', 'B', 'C', 'D'].forEach(col => {
        sheet.getCell(`${col}${currentRow}`).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: alternateRowColor },
        } as any;
      });
    }

    currentRow++;
  });

  currentRow += 2;

  // ========== AVAILABLE BOTTLES WITH QR CODES ==========
  sheet.getCell(`A${currentRow}`).value = 'AVAILABLE BOTTLES WITH QR CODES';
  sheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: headerColor } } as any;
  currentRow++;

  // Headers for available bottles
  const availableHeaders = ['Outlet', 'Inventory ID', 'Bottle ID', 'Bottle Name', 'Remaining ML', 'Volume ML', 'QR Code'];
  availableHeaders.forEach((header, idx) => {
    const cell = sheet.getCell(`${String.fromCharCode(65 + idx)}${currentRow}`);
    cell.value = header;
    cell.font = { bold: true, color: { argb: 'FFFFFF' } } as any;
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: headerColor },
    } as any;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  currentRow++;

  // Add available bottles with QR codes
  for (const outletData of flowData) {
    if (outletData.availableBottles.length === 0) continue;

    for (const bottle of outletData.availableBottles) {
      sheet.getCell(`A${currentRow}`).value = outletData.outletName;
      sheet.getCell(`B${currentRow}`).value = bottle.id;
      sheet.getCell(`C${currentRow}`).value = bottle.id_bottle;
      sheet.getCell(`D${currentRow}`).value = bottle.bottleName;
      sheet.getCell(`E${currentRow}`).value = bottle.remainingML;
      sheet.getCell(`F${currentRow}`).value = bottle.volumeML;
      sheet.getCell(`G${currentRow}`).value = `allies-bar://inventory/${bottle.id}`;

      // Try to add QR code image
      try {
        const qrDataUrl = await QRCode.toDataURL(`allies-bar://inventory/${bottle.id}`, {
          width: 100,
          margin: 1,
        });

        if (qrDataUrl) {
          const m = qrDataUrl.match(/^data:(image\/[^;]+);base64,(.*)$/);
          if (m) {
            const base64Only = m[2];
            const imageId = workbook.addImage({
              base64: base64Only,
              extension: 'png',
            });

            // Add QR code in column H
            sheet.addImage(imageId, {
              tl: { col: 7, row: currentRow - 1 },
              ext: { width: 60, height: 60 },
            });
          }
        }
      } catch (err) {
        console.warn('Could not generate QR code for bottle:', bottle.id, err);
      }

      // Set row height to accommodate QR code
      sheet.getRow(currentRow).height = 50;

      currentRow++;
    }
  }

  // ========== COLUMN WIDTHS ==========
  sheet.getColumn(1).width = 25; // Outlet
  sheet.getColumn(2).width = 15; // Inventory ID
  sheet.getColumn(3).width = 15; // Bottle ID
  sheet.getColumn(4).width = 30; // Bottle Name
  sheet.getColumn(5).width = 15; // Remaining ML
  sheet.getColumn(6).width = 15; // Volume ML
  sheet.getColumn(7).width = 20; // QR Code text
  sheet.getColumn(8).width = 15; // QR Code image

  // ========== SAVE FILE ==========
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Inventory_Flow_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
  link.click();
  URL.revokeObjectURL(link.href);
}
