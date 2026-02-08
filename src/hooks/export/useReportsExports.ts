import { useState, useEffect, useRef, useCallback } from 'react';
import { useInventories } from '@/context/InventoryContext';
import { useClients } from '@/context/ClientContext';
import { usePqr } from '@/context/PqrContext';
import { useBottlesCatalog } from '@/context/BottlesCatalogProvider';
import { useUser } from '@/hooks/useUser';
import { useUserData } from '@/hooks/useUserData';
import { usePointSales } from "@/context/PointSaleContext";
import { useEvents } from "@/context/EventContext";
import { useStations } from "@/context/StationContext";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import { exportToExcel as exportToExcelUtil } from '@/lib/utils/reports/excel';
import { exportToPdf as exportPdfUtil } from '@/lib/utils/reports/pdf';
import { generateInventoryFlowPdf } from '@/lib/utils/reports/inventoryFlowPdf';
import { generateInventoryFlowExcel } from '@/lib/utils/reports/inventoryFlowExcel';

// Imports de módulos refactorizados
import {
  ReportType,
  type ExportFormat,
  type ReportGroupType,
  type ReportPagination,
  type ReportFilters,
  type DateRange
} from './types/reportTypes';
import { loadReportData, type DataLoaderDependencies } from './utils/reportDataLoaders';
import { getDataMapper } from './utils/reportDataMappers';
import {
  createGroupedInventoryData,
  createGroupedIncomingData,
  createGroupedInvoiceData,
  createGroupedPointSaleData,
  createGroupedOutletData,
  createGroupedPhysicalInventoryData,
} from './utils/reportGroupers';
import { shouldShowGroupOption } from './config/reportConfig';

export { ReportType, type ExportFormat, type ReportGroupType };

export function useReportExport() {
  const { user } = useUser();
  const { getLogo, getDisplayName } = useUserData();
  const isSuperAdmin = !!user?.isSuperAdmin;
  const userClientId = user?.clientId;

  // Contextos
  const {
    fetchPaginatedInventories,
    inventories,
    pagination: inventoryPagination,
  } = useInventories();

  const {
    fetchPaginatedClients,
    clients,
    pagination: clientPagination,
  } = useClients();

  const { fetchPaginatedPqrs, pqrs } = usePqr();

  const {
    bottles,
    refreshData: refreshCatalog,
    pagination: catalogPagination,
  } = useBottlesCatalog();

  const {
    fetchPaginatedPointSales,
    pointSales,
    pagination: pointSalePagination,
  } = usePointSales();

  const {
    fetchPaginatedEvents,
    events,
    pagination: eventPagination,
  } = useEvents();

  // ✅ NUEVO
  const {
    fetchPaginatedStations,
    stations,
    pagination: stationPagination,
  } = useStations();

  const {
    fetchPaginatedPhysicalInventories,
    physicalInventories,
    pagination: physicalInventoryPagination,
  } = usePhysicalInventories();

  // Estados
  const [selectedReport, setSelectedReport] = useState<ReportType>(
    isSuperAdmin ? ReportType.CLIENT : ReportType.INVENTORY
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("pdf");
  const [dateRange, setDateRange] = useState<DateRange>({});
  const [reportGroupType, setReportGroupType] = useState<ReportGroupType>("general");
  const [sortDescending, setSortDescending] = useState<boolean>(false);
  const [reportData, setReportData] = useState<any[]>([]);
  const [reportPagination, setReportPagination] = useState<ReportPagination>({
    totalItems: 0,
    itemsPerPage: 0,
    currentPage: 1,
  });
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<ReportFilters>({});
  const [isInitialized, setIsInitialized] = useState(false);

  // Refs
  const initializationRef = useRef(false);
  const currentLoadingReport = useRef<ReportType | null>(null);

  // Obtener datos del contexto según el tipo de reporte
  const getDataFromContext = useCallback((reportType: ReportType) => {
    let items: any[] = [];
    let pagination: Partial<ReportPagination> = {};

    switch (reportType) {
      case ReportType.INVENTORY:
      case ReportType.INCOMING:
      case ReportType.INVOICE:
      case ReportType.USAGE:
      case ReportType.INVENTORY_FLOW:
        items = inventories || [];
        pagination = inventoryPagination || {};
        break;
      case ReportType.CLIENT:
        items = clients || [];
        pagination = clientPagination || {};
        break;
      case ReportType.PQR:
        items = pqrs || [];
        pagination = {
          totalItems: pqrs?.length || 0,
          itemsPerPage: pqrs?.length || 0,
          currentPage: 1
        };
        break;
      case ReportType.CATALOG:
        items = bottles || [];
        pagination = catalogPagination || {};
        break;
      case ReportType.POINTSALE:
        items = pointSales || [];
        pagination = pointSalePagination || {};
        break;
      case ReportType.EVENT:
      case ReportType.EVENT:
        items = events || [];
        pagination = eventPagination || {};
        break;
      case ReportType.OUTLET:
        items = stations || [];
        pagination = stationPagination || {};
        break;
      case ReportType.PHYSICAL_INVENTORY:
        items = physicalInventories || [];
        pagination = physicalInventoryPagination || {};
        break;
    }

    const normalizedPagination: ReportPagination = {
      totalItems: pagination?.totalItems || items?.length || 0,
      itemsPerPage: pagination?.itemsPerPage || items?.length || 0,
      currentPage: pagination?.currentPage || 1,
    };

    return { items, pagination: normalizedPagination };
  }, [
    inventories,
    inventoryPagination,
    clients,
    clientPagination,
    pqrs,
    bottles,
    catalogPagination,
    pointSales,
    pointSalePagination,
    events,
    eventPagination,
    stations,
    stationPagination,
    physicalInventories,
    physicalInventoryPagination,
  ]);

  // Sincronizar datos cuando cambian los contextos
  useEffect(() => {
    if (!isInitialized) return;

    const { items, pagination } = getDataFromContext(selectedReport);
    
    // Log para debug de USAGE
    if (selectedReport === ReportType.USAGE) {
      console.log('[USAGE REPORT] Data synchronized:', { 
        itemsCount: items?.length, 
        items: items,
        pagination 
      });
    }
    
    setReportData(items);
    setReportPagination(pagination);

    if (currentLoadingReport.current === selectedReport) {
      setReportLoading(false);
      currentLoadingReport.current = null;
    }
  }, [
    selectedReport,
    inventories,
    inventoryPagination,
    clients,
    clientPagination,
    pqrs,
    bottles,
    catalogPagination,
    pointSales,
    pointSalePagination,
    events,
    eventPagination,
    stations,
    stationPagination,
    isInitialized,
    getDataFromContext
  ]);

  // Wrapper para cargar datos usando el módulo
  const loadData = useCallback(async (reportType: ReportType, filters: ReportFilters = {}) => {
    if (currentLoadingReport.current) return;

    currentLoadingReport.current = reportType;
    setReportLoading(true);
    setReportError(null);

    try {
      // Agregar sortDescending a los filtros
      const enrichedFilters = {
        ...filters,
        sortDescending,
      };

      const dependencies: DataLoaderDependencies = {
        fetchPaginatedInventories,
        fetchPaginatedClients,
        fetchPaginatedPqrs,
        refreshCatalog,
        fetchPaginatedPointSales,
        fetchPaginatedEvents,
        fetchPaginatedStations,
        fetchPaginatedPhysicalInventories,
        isSuperAdmin,
        userClientId,
      };

      await loadReportData(reportType, enrichedFilters, dependencies);

      // Verificación para catalog
      setTimeout(() => {
        if (currentLoadingReport.current === reportType) {
          const { items } = getDataFromContext(reportType);
          if (reportType === ReportType.CATALOG && items.length === 20) {
            refreshCatalog({
              activatePaginated: false,
              page: 1,
              limit: 100000,
              filters,
            });
          }
        }
      }, 1000);

    } catch (error: any) {
      console.error(`[reports] error loading ${reportType}:`, error);
      setReportError(error?.message || `Error loading ${reportType} data`);
      setReportData([]);
      setReportPagination({ totalItems: 0, itemsPerPage: 0, currentPage: 1 });
      setReportLoading(false);
      currentLoadingReport.current = null;
    }
  }, [
    fetchPaginatedInventories,
    fetchPaginatedClients,
    fetchPaginatedPqrs,
    refreshCatalog,
    fetchPaginatedPointSales,
    fetchPaginatedEvents,
    fetchPaginatedStations,
    isSuperAdmin,
    userClientId,
    sortDescending,
    getDataFromContext
  ]);

  // Inicialización
  useEffect(() => {
    if (initializationRef.current || !user) return;
    initializationRef.current = true;

    const initializeData = async () => {
      try {
        const initialReportType = isSuperAdmin ? ReportType.CLIENT : ReportType.INVENTORY;
        setSelectedReport(initialReportType);
        await loadData(initialReportType);
        setIsInitialized(true);
      } catch (error) {
        console.error("[reports] Error in initialization:", error);
        setIsInitialized(true);
      }
    };

    setTimeout(initializeData, 100);
  }, [loadData, isSuperAdmin, user]);

  // Cambiar tipo de reporte
  const handleReportChange = useCallback(async (reportType: ReportType) => {
    if (!isInitialized || reportLoading) return;

    setSelectedReport(reportType);
    setAppliedFilters({});
    setDateRange({});

    const filters: ReportFilters = {};
    if (reportType === ReportType.INCOMING && dateRange.start) {
      filters.discharge_date = dateRange.start.toISOString().split("T")[0];
      if (dateRange.end) {
        filters.discharge_date_end = dateRange.end.toISOString().split("T")[0];
      }
    }

    await loadData(reportType, filters);
  }, [isInitialized, reportLoading, dateRange, loadData]);

  // Cambiar rango de fechas
  const handleDateRangeChange = useCallback(async (start?: Date, end?: Date) => {
    if (!isInitialized || reportLoading || selectedReport !== ReportType.INCOMING) return;

    setDateRange({ start, end });

    const filters: ReportFilters = {};
    if (start) filters.discharge_date = start.toISOString().split("T")[0];
    if (end) filters.discharge_date_end = end.toISOString().split("T")[0];

    await loadData(selectedReport, filters);
  }, [isInitialized, reportLoading, selectedReport, loadData]);

  // Cambiar filtros
  const handleFilterChange = useCallback(async (filterUpdates: ReportFilters) => {
    if (!isInitialized || reportLoading) return;

    setAppliedFilters((prev) => {
      const newFilters: ReportFilters = { ...prev };
      Object.keys(filterUpdates).forEach((key) => {
        const value = filterUpdates[key];
        if (value === undefined || value === null || value === '') {
          delete newFilters[key];
        } else {
          newFilters[key] = value;
        }
      });
      return newFilters;
    });

    await loadData(selectedReport, filterUpdates);
  }, [isInitialized, reportLoading, selectedReport, loadData]);

  // Cambiar orden de clasificación
  const handleSortOrderChange = useCallback(async (descending: boolean) => {
    if (!isInitialized || reportLoading) return;

    setSortDescending(descending);
    await loadData(selectedReport, { ...appliedFilters, sortDescending: descending });
  }, [isInitialized, reportLoading, selectedReport, appliedFilters, loadData]);

  // Label del rango de fechas
  const getDateRangeLabel = useCallback(() => {
    if (dateRange.start && dateRange.end) {
      return `${dateRange.start.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}`;
    } else if (dateRange.start) {
      return `From ${dateRange.start.toLocaleDateString()}`;
    } else if (dateRange.end) {
      return `Until ${dateRange.end.toLocaleDateString()}`;
    }
    return "All Time";
  }, [dateRange]);

  // Preparar datos para exportación
  const prepareExportData = useCallback(() => {
    let dataToExport: any[] | { groups: any[] };
    let reportTitle = "Report";
    let extraHeaderInfo: Array<{ label: string; value: string | number }> = [];

    const mapper = getDataMapper(selectedReport);

    switch (selectedReport) {
      case ReportType.INVENTORY:
        if (reportGroupType === "grouped") {
          dataToExport = createGroupedInventoryData(reportData);
          reportTitle = "Grouped Inventory Report";
          const totalBotellas = (dataToExport.groups || []).reduce((sum, group) => sum + (group.count || 0), 0);
          const costoFactura = (dataToExport.groups || []).reduce((sum, group) => sum + (group.total_cost || 0), 0);
          const filtros = Object.entries(appliedFilters)
            .map(([key, value]) => `${key}: ${value}`)
            .join(" , ");
          extraHeaderInfo = [
            { label: "Total number of bottles:", value: totalBotellas },
            { label: "Inventory cost", value: `$${costoFactura.toFixed(2)}` }
          ];
          if (filtros) {
            extraHeaderInfo.unshift({ label: "Applied filters:", value: filtros });
          }
        } else {
          dataToExport = mapper(reportData);
          reportTitle = "General Inventory Report";
          const totalBotellas = reportData.length;
          const costoInventario = reportData.reduce((sum, item) => sum + (item.cost || 0), 0);

          // Construir string de filtros aplicados
          const filtros = Object.entries(appliedFilters)
            .map(([key, value]) => `${key}: ${value}`)
            .join(" , ");
          extraHeaderInfo = [
            { label: "Total number of bottles:", value: totalBotellas },
            { label: "Inventory cost", value: `$${costoInventario.toFixed(2)}` },
          ];

          // Si hay filtros, agrégalos al encabezado
          if (filtros) {
            extraHeaderInfo.unshift({ label: "Applied filters:", value: filtros });
          }
        }
        break;

      case ReportType.INCOMING:
        if (reportGroupType === "grouped") {
          dataToExport = createGroupedIncomingData(reportData);
          reportTitle = `Grouped Incoming Inventory Report (${getDateRangeLabel()})`;
          const totalBotellas = (dataToExport.groups || []).reduce((sum, group) => sum + (group.count || 0), 0);
          const costo = (dataToExport.groups || []).reduce((sum, group) => sum + (group.total_cost || 0), 0);
          extraHeaderInfo = [
            { label: "Total number of bottles:", value: totalBotellas },
            { label: "Cost", value: `$${costo.toFixed(2)}` }
          ];
        } else {
          dataToExport = mapper(reportData);
          reportTitle = `Incoming Inventory Report (${getDateRangeLabel()})`;
          const totalBotellas = reportData.length;
          const costo = reportData.reduce((sum, item) => sum + (item.cost || 0), 0);
          extraHeaderInfo = [
            { label: "Total number of bottles:", value: totalBotellas },
            { label: "Cost", value: `$${costo.toFixed(2)}` }
          ];
        }
        break;

      case ReportType.INVOICE:
        if (reportGroupType === "grouped") {
          dataToExport = createGroupedInvoiceData(reportData);
          const invoce_number = reportData[0]?.invoice_number || "N/A";
          reportTitle = `Grouped Invoice ${invoce_number} Report`;
          const totalBotellas = (dataToExport.groups || []).reduce((sum, group) => sum + (group.count || 0), 0);
          const costoFactura = (dataToExport.groups || []).reduce((sum, group) => sum + (group.total_cost || 0), 0);
          extraHeaderInfo = [
            { label: "Total number of bottles:", value: totalBotellas },
            { label: "Invoice cost", value: `$${costoFactura.toFixed(2)}` }
          ];
        } else {
          dataToExport = mapper(reportData);
          const invoce_number = reportData[0]?.invoice_number || "N/A";
          reportTitle = `Invoice ${invoce_number} Report`;
          const totalBotellas = reportData.length;
          const costoFactura = reportData.reduce((sum, item) => sum + (item.total_cost || 0), 0);
          extraHeaderInfo = [
            { label: "Total number of bottles:", value: totalBotellas },
            { label: "Invoice cost", value: `$${costoFactura.toFixed(2)}` }
          ];
        }
        break;

      case ReportType.POINTSALE:
        if (reportGroupType === "grouped") {
          dataToExport = createGroupedPointSaleData(reportData);
          reportTitle = "Grouped Point Sale Report";
          let totalVenta = 0;
          let cash = 0;
          let credit = 0;
          let debit = 0;
          reportData.forEach(item => {
            const total = Number(item.total) || 0;
            totalVenta += total;
            switch ((item.payment_method || '').toUpperCase()) {
              case 'CASH':
                cash += total;
                break;
              case 'CREDIT_CARD':
                credit += total;
                break;
              case 'DEBIT_CARD':
                debit += total;
                break;
            }
          });
          extraHeaderInfo = [
            { label: "Total sale:", value: `$${totalVenta.toFixed(2)}` },
            { label: "Cash:", value: `$${cash.toFixed(2)}` },
            { label: "Credit card:", value: `$${credit.toFixed(2)}` },
            { label: "Debit card:", value: `$${debit.toFixed(2)}` }
          ];

        } else {
          dataToExport = mapper(reportData);
          reportTitle = "Point Sale Report";
          let totalVenta = 0;
          let cash = 0;
          let credit = 0;
          let debit = 0;
          reportData.forEach(item => {
            const total = Number(item.total) || 0;
            totalVenta += total;
            switch ((item.payment_method || '').toUpperCase()) {
              case 'CASH':
                cash += total;
                break;
              case 'CREDIT_CARD':
                credit += total;
                break;
              case 'DEBIT_CARD':
                debit += total;
                break;
            }
          });
          extraHeaderInfo = [
            { label: "Total de la venta:", value: `$${totalVenta.toFixed(2)}` },
            { label: "Cash:", value: `$${cash.toFixed(2)}` },
            { label: "Credit card:", value: `$${credit.toFixed(2)}` },
            { label: "Debit card:", value: `$${debit.toFixed(2)}` }
          ];
        }
        break;

      case ReportType.CLIENT:
        dataToExport = mapper(reportData);
        reportTitle = "User Report";
        break;

      case ReportType.PQR:
        dataToExport = mapper(reportData);
        reportTitle = "Registration Request Report";
        break;

      case ReportType.CATALOG:
        dataToExport = mapper(reportData);
        reportTitle = "Catalog Report";
        break;

      case ReportType.EVENT:
        dataToExport = mapper(reportData);
        reportTitle = "Event Report";
        break;

      // ✅ NUEVO
      case ReportType.OUTLET:
        if (reportGroupType === "grouped") {
          dataToExport = createGroupedOutletData(reportData);
          reportTitle = `Grouped Outlet Report ${reportData[0].type || ""}`;
        } else {
          dataToExport = mapper(reportData);
          reportTitle = "Outlet Report";
        }
        break;

      case ReportType.USAGE:
        dataToExport = mapper(reportData);
        reportTitle = "Top 10 Most Consumed Bottles Report";
        const totalBottlesUsed = reportData.reduce((sum, item) => sum + (item.totalBottlesUsed || 0), 0);
        const totalCostUsage = reportData.reduce((sum, item) => sum + (item.totalCost || 0), 0);
        extraHeaderInfo = [
          { label: "Total bottles used:", value: totalBottlesUsed },
          { label: "Total cost:", value: `$${totalCostUsage.toFixed(2)}` }
        ];
        break;

      case ReportType.INVENTORY_FLOW:
        // Para Inventory Flow, aplicamos el mapper para transformar los datos
        dataToExport = mapper(reportData);
        reportTitle = "Inventory Flow Report";
        
        // Calcular totales desde los datos mapeados
        const mappedData = Array.isArray(dataToExport) ? dataToExport : [];
        const flowTotals = mappedData.reduce(
          (acc: any, item: any) => ({
            incoming: acc.incoming + (item.totalIncoming || 0),
            empty: acc.empty + (item.totalEmpty || 0),
            available: acc.available + (item.totalAvailable || 0),
          }),
          { incoming: 0, empty: 0, available: 0 }
        );
        
        extraHeaderInfo = [
          { label: "Total Incoming:", value: flowTotals.incoming },
          { label: "Total Empty:", value: flowTotals.empty },
          { label: "Total Available:", value: flowTotals.available }
        ];
        break;

      case ReportType.PHYSICAL_INVENTORY:
        if (reportGroupType === "grouped") {
          dataToExport = createGroupedPhysicalInventoryData(reportData);
          reportTitle = "Grouped Physical Inventory Report";
        } else {
          dataToExport = mapper(reportData);
          reportTitle = "Physical Inventory Report";
        }
        
        // Calcular totales
        const totalQuantity = reportData.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalCost = reportData.reduce((sum, item) => sum + (item.cost || 0), 0);
        extraHeaderInfo = [
          { label: "Total Quantity:", value: totalQuantity },
          { label: "Total Cost:", value: `$${totalCost.toFixed(2)}` }
        ];
        break;

      default:
        dataToExport = [];
    }

    return { dataToExport, reportTitle, extraHeaderInfo };
  }, [selectedReport, reportGroupType, reportData, getDateRangeLabel, appliedFilters]);

  // Exportar
  const handleExport = useCallback(async () => {
    if (reportLoading || isExporting || reportData.length === 0) return;

    setIsExporting(true);
    try {
      const { dataToExport, reportTitle, extraHeaderInfo } = prepareExportData();

      // ✅ Manejo especial para INVENTORY_FLOW
      if (selectedReport === ReportType.INVENTORY_FLOW) {
        console.log('[INVENTORY_FLOW] Starting export...', {
          dataToExport: dataToExport,
          isArray: Array.isArray(dataToExport),
          length: Array.isArray(dataToExport) ? dataToExport.length : 'not array'
        });

        const logo = getLogo() || '';
        const clientName = getDisplayName();
        const filters = {
          startDate: appliedFilters.discharge_date,
          endDate: appliedFilters.discharge_date_end,
          outlet: appliedFilters.id_station ? 
            reportData.find((d: any) => d.outletId === Number(appliedFilters.id_station))?.outletName : 
            undefined
        };

        // Asegurar que dataToExport es un array
        const flowData = Array.isArray(dataToExport) ? dataToExport : [];

        console.log('[INVENTORY_FLOW] Flow data prepared:', {
          flowDataLength: flowData.length,
          firstItem: flowData[0],
          filters
        });

        if (flowData.length === 0) {
          console.error('[INVENTORY_FLOW] No data to export!');
          setReportError("No data available for export");
          setIsExporting(false);
          return;
        }

        if (exportFormat === "excel") {
          await generateInventoryFlowExcel(flowData, logo, clientName, filters);
        } else {
          const doc = await generateInventoryFlowPdf(flowData, logo, clientName, filters);
          doc.save(`Inventory_Flow_Report_${new Date().toISOString().split('T')[0]}.pdf`);
        }
        return;
      }

      // ✅ Flujo estándar para otros reportes
      const exportData = Array.isArray(dataToExport)
        ? dataToExport
        : dataToExport?.groups ?? [];

      if (exportFormat === "excel") {
        exportToExcelUtil(exportData, reportTitle, {
          getDisplayName,
          getLogo,
          groupType: reportGroupType
        });
      } else {
        await exportPdfUtil(
          exportData,
          reportTitle,
          {
            getLogo,
            getDisplayName,
            groupType: reportGroupType
          },
          extraHeaderInfo // <--- aquí lo pasas
        );
      }
    } catch (error) {
      console.error("Error exporting data:", error);
      setReportError("Error exporting report");
    } finally {
      setIsExporting(false);
    }
  }, [
    reportLoading,
    isExporting,
    reportData,
    exportFormat,
    reportGroupType,
    prepareExportData,
    getDisplayName,
    getLogo
  ]);

  return {
    loading: reportLoading,
    isExporting,
    error: reportError,
    inventories: reportData,
    pagination: reportPagination,
    selectedReport,
    setSelectedReport: handleReportChange,
    exportFormat,
    setExportFormat,
    reportGroupType,
    setReportGroupType,
    sortDescending,
    setSortDescending: handleSortOrderChange,
    showGroupOption: shouldShowGroupOption(selectedReport),
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleSortOrderChange,
    handleExport,
    currentFilters: appliedFilters,
    getDateRangeLabel,
  };
}