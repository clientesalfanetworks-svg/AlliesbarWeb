import { ReportType, type ReportFilters } from '../types/reportTypes';

export interface DataLoaderDependencies {
  fetchPaginatedInventories: (filters: any) => Promise<any>;
  fetchPaginatedClients: (filters: any) => Promise<any>;
  fetchPaginatedPqrs: (filters: any) => Promise<any>;
  refreshCatalog: (params: any) => Promise<any>;
  fetchPaginatedPointSales: (filters: any) => Promise<any>;
  fetchPaginatedEvents: (filters: any) => Promise<any>;
  fetchPaginatedStations: (filters: any) => Promise<any>;
  fetchPaginatedPhysicalInventories: (filters: any) => Promise<any>;
  isSuperAdmin: boolean;
  userClientId?: number;
}

export async function loadReportData(
  reportType: ReportType,
  filters: ReportFilters,
  deps: DataLoaderDependencies
): Promise<void> {
  const baseFilters: ReportFilters = {
    activatePaginated: false,
    page: 1,
    limit: 9999,
    ...filters,
  };

  // Auto-añadir clientId para usuarios no-admin
  if (!deps.isSuperAdmin && deps.userClientId &&
    [ReportType.INVENTORY, ReportType.INCOMING, ReportType.INVOICE, ReportType.USAGE, ReportType.INVENTORY_FLOW, ReportType.PHYSICAL_INVENTORY].includes(reportType)) {
    baseFilters.clientId = deps.userClientId;
  }

  switch (reportType) {
    case ReportType.INVENTORY:
    case ReportType.INCOMING:
    case ReportType.INVOICE:
      await deps.fetchPaginatedInventories(baseFilters);
      break;

    case ReportType.CLIENT:
      await deps.fetchPaginatedClients(baseFilters);
      break;

    case ReportType.PQR:
      await deps.fetchPaginatedPqrs(baseFilters);
      break;

    case ReportType.CATALOG:
      await deps.refreshCatalog({
        activatePaginated: false,
        page: 1,
        limit: 50000,
        filters: baseFilters,
      });
      break;

    case ReportType.POINTSALE:
      await deps.fetchPaginatedPointSales({
        ...filters,
        activatePaginated: false,
        page: 1,
        limit: 9999,
      });
      break;

    case ReportType.EVENT:
      await deps.fetchPaginatedEvents({
        ...filters,
        activatePaginated: false,
        page: 1,
        limit: 9999,
      });
      break;

    // ✅ NUEVO
    case ReportType.OUTLET:
      await deps.fetchPaginatedStations({
        ...filters,
        activatePaginated: false,
        page: 1,
        limit: 9999,
      });
      break;

    case ReportType.USAGE:
      console.log('[USAGE REPORT] Loading with filters:', { ...baseFilters, usage: true });
      await deps.fetchPaginatedInventories({
        ...baseFilters,
        usage: true,
      });
      console.log('[USAGE REPORT] Load completed');
      break;

    case ReportType.INVENTORY_FLOW:
      console.log('[INVENTORY FLOW] Loading with filters:', baseFilters);
      await deps.fetchPaginatedInventories(baseFilters);
      console.log('[INVENTORY FLOW] Load completed');
      break;

    case ReportType.PHYSICAL_INVENTORY:
      await deps.fetchPaginatedPhysicalInventories({
        ...filters,
        activatePaginated: false,
        page: 1,
        limit: 9999,
      });
      break;
  }
}