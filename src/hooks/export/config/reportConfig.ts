import { ReportType } from '../types/reportTypes';

export const REPORTS_WITH_GROUPING = [
  ReportType.INVENTORY,
  ReportType.INCOMING,
  ReportType.INVOICE,
  ReportType.POINTSALE,
  ReportType.OUTLET,
  ReportType.PHYSICAL_INVENTORY,
];

export const DEFAULT_PAGINATION_LIMIT = 9999;
export const CATALOG_PAGINATION_LIMIT = 50000;

export function shouldShowGroupOption(reportType: ReportType): boolean {
  return REPORTS_WITH_GROUPING.includes(reportType);
}