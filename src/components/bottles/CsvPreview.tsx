import { useEffect, useState } from "react";

interface CsvPreviewProps {
  file: File | null;
  maxRows?: number;
  className?: string;
  onError?: (err: string) => void;
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur = "";
  let row: string[] = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      row.push(cur);
      cur = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      // end of line (handle CRLF)
      row.push(cur);
      cur = "";
      rows.push(row);
      row = [];
      if (ch === "\r" && text[i + 1] === "\n") i++;
    } else {
      cur += ch;
    }
  }
  // push remaining
  if (cur !== "" || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export default function CsvPreview({ file, maxRows = 10, className, onError }: CsvPreviewProps) {
  const [rows, setRows] = useState<string[][] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!file) {
      setRows(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        const parsed = parseCSV(text);
        setRows(parsed);
      } catch (e: any) {
        const msg = "Could not parse CSV preview";
        setError(msg);
        onError?.(msg);
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      const msg = "Error reading file";
      setError(msg);
      onError?.(msg);
      setLoading(false);
    };
    reader.readAsText(file, "UTF-8");
    // cleanup
    return () => {
      reader.abort?.();
    };
  }, [file, onError]);

  if (!file) return null;
  if (loading) return <div className="p-2 text-sm text-gray-500">Loading preview...</div>;
  if (error) return <div className="p-2 text-sm text-red-600">{error}</div>;
  if (!rows || rows.length === 0) return <div className="p-2 text-sm text-gray-500">No data found</div>;

  const header = rows.length > 0 ? rows[0] : [];
  const body = rows.length > 1 ? rows.slice(1) : [];

  const visibleRows = showAll ? body : body.slice(0, maxRows);

  return (
    <div className={`${className ?? ""} border rounded-md overflow-hidden bg-white`}>
      <div className="p-2 border-b bg-gray-50 flex items-center justify-between">
        <div className="text-sm text-gray-700">CSV preview: {file.name}</div>
        <div className="text-xs text-gray-500">Showing {visibleRows.length} of {body.length} rows</div>
      </div>

      <div className="overflow-auto max-h-48">
        <table className="min-w-full table-auto text-sm">
          <thead className="sticky top-0 bg-white">
            <tr>
              {header.map((h, i) => (
                <th key={i} className="px-3 py-2 text-left font-medium text-gray-700 border-r last:border-r-0 whitespace-nowrap">{h || `Col ${i+1}`}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((r, ri) => (
              <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                {header.map((_, ci) => (
                  <td key={ci} className="px-3 py-2 align-top text-gray-700 border-r last:border-r-0 whitespace-nowrap max-w-xs overflow-hidden truncate">
                    {r[ci] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-2 flex items-center justify-between bg-gray-50">
        <div className="text-xs text-gray-500">{file.size ? `${Math.round(file.size / 1024)} KB` : null}</div>
        {body.length > maxRows && (
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="text-xs text-primary-600 hover:underline"
          >
            {showAll ? "Show less" : `Show all (${body.length})`}
          </button>
        )}
      </div>
    </div>
  );
}