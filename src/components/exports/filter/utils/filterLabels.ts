import { bottleCategories, StatusCount } from "@/core/models/bottle";
import { PqrStatus } from "@/core/models/pqr";
import { ReportType } from "@/hooks/export/useReportsExports";

export const getFilterLabel = (key: string, value: any, reportType?: ReportType): string | null => {
  if (!value && value !== 0 && value !== false) return null;

  switch (key) {
    case "search":
      return `Search: "${value}"`;
    case "invoice_number":
      return `Invoice: ${value}`;
    case "category":
      return `Category: ${bottleCategories[value] || value}`;
    case "type":
      return `Type: ${value}`;
    case "statusCount":
      switch (value) {
        case StatusCount.IN_STOCK:
          return "Stock Status: In Stock";
        case StatusCount.LOW:
          return "Stock Status: Low Stock";
        case StatusCount.EMPTY:
          return "Stock Status: Empty";
        default:
          return `Stock Status: ${value}`;
      }
    case "status":
      if (reportType === ReportType.PQR) {
        const statusKey = value as keyof typeof PqrStatus;
        const statusLabel = PqrStatus[statusKey] ?? value;
        return `Status: ${statusLabel}`;
      }
      return `Status: ${value}`;
    case "isActive":
      return `Status: ${value ? "Active" : "Inactive"}`;
    case "location":
      return `Location: ${value}`;
    case "number_people":
      return `People: ${value}`;
    case "dateFrom":
      return `From: ${new Date(value).toLocaleDateString()}`;
    case "dateTo":
      return `To: ${new Date(value).toLocaleDateString()}`;
    case "days_attention":
      return `Days: ${value}`;
    case "shedule":
      return `Schedule: ${value}`;
    default:
      const title = key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return `${title}: ${value}`;
  }
};