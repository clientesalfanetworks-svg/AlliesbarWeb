export function useCsvTemplate(
  defaultFilename = "catalog_template.csv",
  defaultHeader = "UPC/EAN,Name,Image URL,Brand,Category,Country of Origin,Volume(ml),Height (cm)\n"
) {
  const downloadTemplate = (filename?: string, header?: string) => {
    const csvHeader = header ?? defaultHeader;
    const csv = csvHeader;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename ?? defaultFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return downloadTemplate;
}