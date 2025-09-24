import ExcelJS from 'exceljs';
import { getAlliesBarLogos } from './logos';
import { getImageAsBase64, svgDataUrlToPng } from './image';

type Helpers = {
  getDisplayName: () => string;
  getLogo?: () => string | null | undefined;
};

export async function exportToExcel(data: any[], title: string, helpers: Helpers) {
  const { getDisplayName, getLogo } = helpers;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Report');

  // Styles
  const alliesColor = '1A1A2E'; // hex without #

  // Header row area
  sheet.mergeCells('A1:C1');
  sheet.mergeCells('D1:F1');
  sheet.getCell('A1').value = 'AlliesBar Management System';
  sheet.getCell('D1').value = title;
  sheet.getCell('D2').value = `Generated on: ${new Date().toLocaleString()}`;
  sheet.getCell('D3').value = `Client: ${getDisplayName()}`;
  sheet.getCell('D4').value = `Total Records: ${data.length}`;

  // Apply styles to header
  ['A1', 'D1'].forEach((cell) => {
    const c = sheet.getCell(cell);
    c.font = { name: 'Helvetica', size: 14, bold: true, color: { argb: alliesColor } } as any;
  });

  ['D2', 'D3', 'D4'].forEach((cell) => {
    const c = sheet.getCell(cell);
    c.font = { name: 'Helvetica', size: 11 } as any;
  });

  // Try to embed images: AlliesBar logo (svg -> png) and client logo
  try {
    const allies = await getAlliesBarLogos();
    if (allies?.copa) {
      // Ensure we have a raster image for Excel. If it's an SVG data URL, convert it to PNG.
      let alliesDataUrl = allies.copa as string;
      if (alliesDataUrl.startsWith('data:image/svg+xml')) {
        // convert to PNG data URL with a reasonable width to avoid stretched output
        const converted = await svgDataUrlToPng(alliesDataUrl, 240);
        if (converted) alliesDataUrl = converted;
      }
      // If getImageAsBase64 would fetch remote urls, keep compatibility: try to obtain a base64 version
      const pngData = alliesDataUrl.startsWith('data:') ? alliesDataUrl : await getImageAsBase64(alliesDataUrl);
      if (pngData) {
        const m = pngData.match(/^data:(image\/[^;]+);base64,(.*)$/);
        if (m) {
          const mime = m[1];
          const base64Only = m[2];
          const ext = mime.includes('png') ? 'png' : mime.includes('jpeg') || mime.includes('jpg') ? 'jpeg' : 'png';
          const imageId = workbook.addImage({ base64: base64Only, extension: ext });
          // place AlliesBar image on the left and constrain size so it doesn't appear stretched
          sheet.addImage(imageId, { tl: { col: 0, row: 0 }, ext: { width: 180, height: 60 } });
        }
      }
    }

    const clientSrc = getLogo ? getLogo() : null;
    if (clientSrc) {
      // clientSrc may be a data URL or a relative/absolute URL; prefer using getImageAsBase64 so
      // relative paths are resolved against the configured API baseURL (api.defaults.baseURL)
      let clientDataUrl = clientSrc as string;
      // If the client returned an SVG data url, convert it to PNG for embedding
      if (clientDataUrl.startsWith('data:image/svg+xml')) {
        const convertedClient = await svgDataUrlToPng(clientDataUrl, 200);
        if (convertedClient) clientDataUrl = convertedClient;
      }
      // Delegate fetching/conversion to getImageAsBase64 for non-data URLs. This ensures
      const clientBase64 = clientDataUrl.startsWith('data:') ? clientDataUrl : await getImageAsBase64(clientDataUrl);
      if (clientBase64) {
        const m = clientBase64.match(/^data:(image\/[^;]+);base64,(.*)$/);
        if (m) {
          const mime = m[1];
          const base64Only = m[2];
          const ext = mime.includes('png') ? 'png' : mime.includes('jpeg') || mime.includes('jpg') ? 'jpeg' : 'png';
          const imgId = workbook.addImage({ base64: base64Only, extension: ext });
          // Place client logo on the right side of header and size it appropriately
          sheet.addImage(imgId, { tl: { col: 5, row: 0 }, ext: { width: 140, height: 60 } });
        }
      }
    }
  } catch (err) {
    console.warn('Could not embed images into Excel:', err);
  }

  // Leave a blank row then add table headers based on data keys
  if (data.length > 0) {
    const keys = Object.keys(data[0]);
    sheet.addRow([]);
    const headerRow = sheet.addRow(keys);
    // Header styles - explicit font family and size to match data rows
    headerRow.eachCell((cell) => {
      cell.font = { name: 'Helvetica', size: 11, bold: true, color: { argb: 'FFFFFFFF' } } as any;
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: alliesColor } } as any;
      cell.alignment = { vertical: 'middle', horizontal: 'center' } as any;
    });

    // Add data rows and apply alternating fills (white / light gray) and consistent font
    data.forEach((row, idx) => {
      const values = keys.map((k) => (row[k] !== undefined && row[k] !== null ? row[k] : 'N/A'));
      const excelRow = sheet.addRow(values);
      // Apply font and alignment for each cell
      const fillColor = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8F9FA';
      excelRow.eachCell((cell) => {
        cell.font = { name: 'Helvetica', size: 9 } as any;
        cell.alignment = { vertical: 'middle', horizontal: 'left' } as any;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } } as any;
      });
    });

    // Auto width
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
  }

  // Generate buffer and trigger download (avoid file-saver typing issues)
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
