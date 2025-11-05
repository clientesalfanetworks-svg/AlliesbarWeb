import ExcelJS from 'exceljs';
import { getAlliesBarLogos } from './logos';
import { getImageAsBase64, svgDataUrlToPng } from './image';
import { type ReportGroupType } from '@/hooks/export/useReportsExports';

type Helpers = {
  getDisplayName: () => string;
  getLogo?: () => string | null | undefined;
  groupType?: ReportGroupType;
};

export async function exportToExcel(data: any[], title: string, helpers: Helpers) {
  const { getDisplayName, getLogo, groupType = 'general' } = helpers;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Report');

  // Styles
  const alliesColor = '1A1A2E'; // hex without #
  const headerColor = '1A1A2E';
  const groupHeaderColor = '4A4A6A';
  const alternateRowColor = 'F8F9FA';

  // Header row area
  sheet.mergeCells('A1:C1');
  sheet.mergeCells('D1:F1');
  sheet.getCell('A1').value = 'AlliesBar Management System';
  sheet.getCell('D1').value = title;
  sheet.getCell('D2').value = `Generated on: ${new Date().toLocaleString()}`;
  sheet.getCell('D3').value = `Client: ${getDisplayName()}`;

  // Count total records properly based on data format
  let totalRecords = 0;
  if (groupType === 'grouped') {
    // Check if data is already in grouped format
    const isGroupFormat = Array.isArray(data) && data.length > 0 &&
      data[0] && 'header' in data[0] && 'items' in data[0];

    if (isGroupFormat) {
      // Count items in all groups
      data.forEach(group => {
        if (group.items && Array.isArray(group.items)) {
          totalRecords += group.items.length;
        }
      });
    } else {
      totalRecords = data.length;
    }
  } else {
    totalRecords = data.length;
  }

  sheet.getCell('D4').value = `Total Records: ${totalRecords}`;

  // Apply styles to header
  ['A1', 'D1'].forEach((cell) => {
    const c = sheet.getCell(cell);
    c.font = { name: 'Helvetica', size: 14, bold: true, color: { argb: alliesColor } } as any;
  });

  ['D2', 'D3', 'D4'].forEach((cell) => {
    const c = sheet.getCell(cell);
    c.font = { name: 'Helvetica', size: 11 } as any;
  });

  // Try to embed images: AlliesBar logo and client logo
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

    const clientSrc = getLogo ? getLogo() : null;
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

  // Add a blank row after the header
  sheet.addRow([]);
  let currentRow = 6; // Starting row for data after header + blank row

  // Process data based on format
  if (groupType === 'grouped') {
    // Check if data is already in grouped format
    const isGroupFormat = Array.isArray(data) && data.length > 0 &&
      data[0] && 'header' in data[0] && 'items' in data[0];

    if (isGroupFormat) {
      // Process grouped data format
      data.forEach((group, groupIndex) => {
        if (!group.header || !group.items || !Array.isArray(group.items) || group.items.length === 0) {
          return; // Skip invalid groups
        }


        // Process Spanish dates if needed
        let headerText = group.header;
        try {
          const dateMatch = group.header.match(/(\d+) de ([a-zA-Z]+) de (\d+)/);
          if (dateMatch) {
            const day = parseInt(dateMatch[1], 10);
            const spanishMonth = dateMatch[2].toLowerCase();
            const year = parseInt(dateMatch[3], 10);

            // Spanish to English month mapping
            const monthMapping: { [key: string]: string } = {
              'enero': 'January', 'febrero': 'February', 'marzo': 'March',
              'abril': 'April', 'mayo': 'May', 'junio': 'June',
              'julio': 'July', 'agosto': 'August', 'septiembre': 'September',
              'octubre': 'October', 'noviembre': 'November', 'diciembre': 'December'
            };

            // Get month index (0-11)
            const monthIndex = Object.keys(monthMapping).indexOf(spanishMonth);
            const englishMonth = monthMapping[spanishMonth] || spanishMonth;

            // Create date object to get day of week
            if (monthIndex !== -1) {
              // Create Date object (months are 0-based in JavaScript)
              const date = new Date(year, monthIndex, day);
              // Get day of week in English
              const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' });
              // Format: "Friday September 12, 2025"
              headerText = `${dayOfWeek} ${englishMonth} ${day}, ${year}`;
            } else {
              headerText = `${englishMonth} ${day}, ${year}`;
            }
          }
        } catch (e) {
          console.warn('Error formatting date header:', e);
        }

        // Add group header
        const groupHeaderRow = sheet.addRow([`${headerText} (${group.count} items)`]);
        groupHeaderRow.height = 24; // Make header row taller

        // Merge cells for the group header
        const lastColumnIndex = Object.keys(group.items[0]).length;
        sheet.mergeCells(currentRow, 1, currentRow, Math.max(lastColumnIndex, 6));

        // Style the group header
        const headerCell = sheet.getCell(`A${currentRow}`);
        headerCell.font = { name: 'Helvetica', size: 12, bold: true, color: { argb: 'FFFFFF' } } as any;
        headerCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: groupHeaderColor } } as any;
        headerCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 } as any;

        currentRow++;

        // Add table headers for this group
        const keys = Object.keys(group.items[0]);
        const headerRow = sheet.addRow(keys);

        // Header styles
        headerRow.eachCell((cell) => {
          cell.font = { name: 'Helvetica', size: 11, bold: true, color: { argb: 'FFFFFF' } } as any;
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerColor } } as any;
          cell.alignment = { vertical: 'middle', horizontal: 'center' } as any;
        });

        currentRow++;

        // Add data rows for this group
        group.items.forEach((item: any, idx: any) => {
          const values = keys.map(k => (item[k] !== undefined && item[k] !== null ? item[k] : 'N/A'));
          const excelRow = sheet.addRow(values);

          // Style the data rows
          const fillColor = idx % 2 === 0 ? 'FFFFFF' : alternateRowColor.replace('#', '');
          excelRow.eachCell((cell) => {
            cell.font = { name: 'Helvetica', size: 10 } as any;
            cell.alignment = { vertical: 'middle', horizontal: 'left' } as any;
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } } as any;
          });

          currentRow++;
        });

        // Add a blank row between groups (except after the last group)
        if (groupIndex < data.length - 1) {
          sheet.addRow([]);
          currentRow++;
        }
      });
    } else {
      // Handle error case - fall back to flat format
      handleFlatData(data, sheet, currentRow, headerColor, alternateRowColor);
    }
  } else {
    // Handle flat data format (non-grouped)
    handleFlatData(data, sheet, currentRow, headerColor, alternateRowColor);
  }

  // Auto-adjust column widths
  if (sheet.columns) {
    sheet.columns.forEach((col) => {
      let maxLength = 10;
      if (col && typeof (col as any).eachCell === 'function') {
        (col as any).eachCell({ includeEmpty: true }, (cell: any) => {
          const v = cell.value as any;
          const length = v ? v.toString().length : 0;
          if (length > maxLength) maxLength = length;
        });
      }
      // eslint-disable-next-line no-param-reassign
      (col as any).width = Math.min(Math.max(maxLength + 2, 10), 50);
    });
  }

  // Generate buffer and trigger download
  const buf = await workbook.xlsx.writeBuffer();
  const fileName = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Helper function to handle flat data format
function handleFlatData(data: any[], sheet: ExcelJS.Worksheet, startRow: number, headerColor: string, alternateRowColor: string) {
  if (data.length === 0) return;

  // Add table headers
  const keys = Object.keys(data[0]);
  const headerRow = sheet.addRow(keys);

  // Style header row
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Helvetica', size: 11, bold: true, color: { argb: 'FFFFFF' } } as any;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerColor } } as any;
    cell.alignment = { vertical: 'middle', horizontal: 'center' } as any;
  });

  // Add data rows
  data.forEach((row, idx) => {
    const values = keys.map(k => (row[k] !== undefined && row[k] !== null ? row[k] : 'N/A'));
    const excelRow = sheet.addRow(values);

    // Style data rows
    const fillColor = idx % 2 === 0 ? 'FFFFFF' : alternateRowColor.replace('#', '');
    excelRow.eachCell((cell) => {
      cell.font = { name: 'Helvetica', size: 10 } as any;
      cell.alignment = { vertical: 'middle', horizontal: 'left' } as any;
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } } as any;
    });
  });
}
