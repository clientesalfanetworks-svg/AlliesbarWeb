export enum ReportType {
  INVENTORY = "inventory",
  INCOMING = "incoming",
  INVOICE = "invoice",
  CLIENT = "client",
  PQR = "pqr",
  CATALOG = "catalog",
  POINTSALE = "pointsale",
  EVENT = "event",
  OUTLET = "outlet",
  USAGE = "usage",
  INVENTORY_FLOW = "inventory_flow",
  PHYSICAL_INVENTORY = "physical_inventory",
}

export type ExportFormat = "pdf" | "excel";
export type ReportGroupType = "general" | "grouped";

export interface ReportPagination {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
}

export interface ReportFilters {
  activatePaginated?: boolean;
  page?: number;
  limit?: number;
  clientId?: number;
  discharge_date?: string;
  discharge_date_end?: string;
  sortDescending?: boolean;
  [key: string]: any;
}

export interface DateRange {
  start?: Date;
  end?: Date;
}

export interface ExportOptions {
  getLogo: () => Promise<string>;
  getDisplayName: () => string;
  groupType: ReportGroupType;
}