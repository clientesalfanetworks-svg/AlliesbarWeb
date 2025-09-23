import * as XLSX from 'xlsx';

type Helpers = {
  getDisplayName: () => string;
};

export function exportToExcel(data: any[], title: string, helpers: Helpers) {
  const { getDisplayName } = helpers;

  const headerInfo = [
    ['AlliesBar Management System'],
    [''],
    [`Report: ${title}`],
    [`Generated on: ${new Date().toLocaleString()}`],
    [`Client: ${getDisplayName()}`],
    [`Total Records: ${data.length}`],
    [''],
    ['Data:']
  ];

  const ws = XLSX.utils.aoa_to_sheet(headerInfo);

  if (data.length > 0) {
    XLSX.utils.sheet_add_json(ws, data, {
      origin: `A${headerInfo.length + 1}`,
      skipHeader: false,
    });
  }

  const columnWidths: any[] = [];
  if (data.length > 0) {
    const keys = Object.keys(data[0]);
    for (let i = 0; i < keys.length; i++) {
      columnWidths.push({ wch: 15 });
    }
  }
  ws['!cols'] = columnWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');

  XLSX.writeFile(
    wb,
    `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`
  );
}
