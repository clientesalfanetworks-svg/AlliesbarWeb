import { useState, useEffect, useRef, useCallback } from 'react';
import { useInventories } from '@/context/InventoryContext';
import { useClients } from '@/context/ClientContext';
import { usePqr } from '@/context/PqrContext';
import { useBottlesCatalog } from '@/context/BottlesCatalogProvider';
import { useUser } from '@/hooks/useUser';
import { useUserData } from '@/hooks/useUserData';
import { exportToExcel as exportToExcelUtil } from '@/lib/utils/reports/excel';
import { exportToPdf as exportPdfUtil } from '@/lib/utils/reports/pdf';
import { usePointSales } from "@/context/PointSaleContext";

export enum ReportType {
  INVENTORY = "inventory",
  INCOMING = "incoming",
  INVOICE = "invoice",
  CLIENT = "client",
  PQR = "pqr",
  CATALOG = "catalog",
  POINTSALE = "pointsale",
}

export type ExportFormat = "pdf" | "excel";
export type ReportGroupType = "general" | "grouped";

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

  const {
    fetchPaginatedPqrs,
    pqrs,
  } = usePqr();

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

  // Estado para la configuración de exportación
  const [selectedReport, setSelectedReport] = useState<ReportType>(
    isSuperAdmin ? ReportType.CLIENT : ReportType.INVENTORY
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("pdf");
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});
  const [reportGroupType, setReportGroupType] = useState<ReportGroupType>("general");

  // Estado unificado para datos de reporte
  const [reportData, setReportData] = useState<any[]>([]);
  const [reportPagination, setReportPagination] = useState<any>({
    totalItems: 0,
    itemsPerPage: 0,
    currentPage: 1,
  });
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  // Estado para trackear filtros aplicados
  const [appliedFilters, setAppliedFilters] = useState<any>({});

  // Control de inicialización
  const [isInitialized, setIsInitialized] = useState(false);
  const initializationRef = useRef(false);
  const currentLoadingReport = useRef<ReportType | null>(null);

  // Función para obtener datos del contexto según el tipo de reporte
  const getDataFromContext = useCallback((reportType: ReportType) => {
    let items: any[] = [];
    let pagination: any = {};

    switch (reportType) {
      case ReportType.INVENTORY:
      case ReportType.INCOMING:
      case ReportType.INVOICE:
        items = inventories || [];
        pagination = inventoryPagination || {};
        break;
      case ReportType.CLIENT:
        items = clients || [];
        pagination = clientPagination || {};
        break;
      case ReportType.PQR:
        items = pqrs || [];
        pagination = { totalItems: pqrs?.length || 0, itemsPerPage: pqrs?.length || 0, currentPage: 1 };
        break;
      case ReportType.CATALOG:
        items = bottles || [];
        pagination = catalogPagination || {};
        break;
      case ReportType.POINTSALE:
        items = pointSales || [];
        pagination = pointSalePagination || {};
        break;
      default:
        items = [];
        pagination = {};
    }

    const normalizedPagination = {
      totalItems: pagination?.totalItems || items?.length || 0,
      itemsPerPage: pagination?.itemsPerPage || items?.length || 0,
      currentPage: pagination?.currentPage || 1,
    };

    return { items, pagination: normalizedPagination };
  }, [inventories, inventoryPagination, clients, clientPagination, pqrs, bottles, catalogPagination, pointSales, pointSalePagination]);

  // Efecto para sincronizar datos cuando cambian los contextos
  useEffect(() => {
    if (!isInitialized) return;

    // Siempre sincroniza los datos del contexto con el estado local
    const { items, pagination } = getDataFromContext(selectedReport);
    setReportData(items);
    setReportPagination(pagination);

    // Si estabas cargando, termina el loading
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
    isInitialized,
    getDataFromContext
  ]);

  // Función para cargar datos según el tipo de reporte
  const loadReportData = useCallback(async (reportType: ReportType, filters: any = {}) => {
    if (currentLoadingReport.current) {
      return;
    }

    currentLoadingReport.current = reportType;
    setReportLoading(true);
    setReportError(null);

    try {
      const baseFilters = {
        activatePaginated: false,
        page: 1,
        limit: 9999,
        ...filters,
      };

      // Auto-añadir clientId para usuarios no-admin en reportes de inventario
      if (!isSuperAdmin && userClientId &&
        [ReportType.INVENTORY, ReportType.INCOMING, ReportType.INVOICE].includes(reportType)) {
        baseFilters.clientId = userClientId;
      }
      switch (reportType) {
        case ReportType.INVENTORY:
        case ReportType.INCOMING:
        case ReportType.INVOICE:
          await fetchPaginatedInventories(baseFilters);
          break;
        case ReportType.CLIENT:
          await fetchPaginatedClients(baseFilters);
          break;
        case ReportType.PQR:
          await fetchPaginatedPqrs(baseFilters);
          break;
        case ReportType.CATALOG:
          // Para catálogo, ser más específico con los parámetros
          await refreshCatalog({
            activatePaginated: false,
            page: 1,
            limit: 50000,
            filters: baseFilters, // Los filtros deben ir dentro de 'filters'
          });
          break;
        case ReportType.POINTSALE:
          await fetchPaginatedPointSales({
            ...filters,
            activatePaginated: false,
            page: 1,
            limit: 9999,
          });
          break;
      }

      // Verificar que los datos se cargaron correctamente después de un pequeño delay
      setTimeout(() => {
        if (currentLoadingReport.current === reportType) {
          const { items } = getDataFromContext(reportType);
          // Si solo se cargaron 20 elementos en catalog, intentar recargar
          if (reportType === ReportType.CATALOG && items.length === 20) {
            // Retry con parámetros más explícitos
            refreshCatalog({
              activatePaginated: false,
              page: 1,
              limit: 100000,
              filters: baseFilters, // Incluir filtros también en el retry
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
  }, [fetchPaginatedInventories, fetchPaginatedClients, fetchPaginatedPqrs, refreshCatalog,
    isSuperAdmin, userClientId, getDataFromContext, fetchPaginatedPointSales]);

  // Efecto de inicialización
  useEffect(() => {
    if (initializationRef.current || !user) return;
    initializationRef.current = true;

    const initializeData = async () => {
      try {
        const initialReportType = isSuperAdmin ? ReportType.CLIENT : ReportType.INVENTORY;
        setSelectedReport(initialReportType);
        await loadReportData(initialReportType);
        setIsInitialized(true);
      } catch (error) {
        console.error("[reports] Error in initialization:", error);
        setIsInitialized(true);
      }
    };

    // Pequeño delay para asegurar que el usuario esté cargado
    setTimeout(initializeData, 100);
  }, [loadReportData, isSuperAdmin, user]);

  // Función controlada para cambiar el tipo de reporte
  const handleReportChange = useCallback(async (reportType: ReportType) => {
    if (!isInitialized || reportLoading) return;
    setSelectedReport(reportType);
    // Limpiar filtros al cambiar de reporte
    setAppliedFilters({});
    setDateRange({});

    const filters: any = {};
    if (reportType === ReportType.INCOMING && dateRange.start) {
      filters.discharge_date = dateRange.start.toISOString().split("T")[0];
      if (dateRange.end) {
        filters.discharge_date_end = dateRange.end.toISOString().split("T")[0];
      }
    }

    await loadReportData(reportType, filters);
  }, [isInitialized, reportLoading, dateRange, loadReportData]);

  // Función para cambiar el rango de fechas
  const handleDateRangeChange = useCallback(async (start?: Date, end?: Date) => {
    if (!isInitialized || reportLoading || selectedReport !== ReportType.INCOMING) return;

    setDateRange({ start, end });

    const filters: any = {};
    if (start) filters.discharge_date = start.toISOString().split("T")[0];
    if (end) filters.discharge_date_end = end.toISOString().split("T")[0];

    await loadReportData(selectedReport, filters);
  }, [isInitialized, reportLoading, selectedReport, loadReportData]);

  // Función para cambiar filtros
  const handleFilterChange = useCallback(async (filterUpdates: any) => {
    if (!isInitialized || reportLoading) return;

    setAppliedFilters((prev: Record<string, any>) => {
      const newFilters: Record<string, any> = { ...prev };
      Object.keys(filterUpdates as Record<string, any>).forEach((key: string) => {
        const value = (filterUpdates as Record<string, any>)[key];
        if (value === undefined || value === null || value === '') {
          delete newFilters[key];
        } else {
          newFilters[key] = value;
        }
      });
      return newFilters;
    });

    await loadReportData(selectedReport, filterUpdates);
  }, [isInitialized, reportLoading, selectedReport, loadReportData]);

  // Helper para obtener el label del rango de fechas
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

  // Exportar a Excel
  const exportToExcel = useCallback((data: any[], title: string) => {
    return exportToExcelUtil(data, title, {
      getDisplayName,
      getLogo,
      groupType: reportGroupType
    });
  }, [getDisplayName, getLogo, reportGroupType]);

  // Exportar a PDF mejorado
  const exportToPdf = useCallback(async (data: any[], title: string, options: any, reportType: ReportType) => {
    return exportPdfUtil(data, title, options);
  }, []);

  // Manejar la exportación
  const handleExport = useCallback(async () => {
    if (reportLoading || isExporting || reportData.length === 0) return;

    setIsExporting(true);
    try {
      let dataToExport: any[] | { groups: any[] };
      let reportTitle = "Report";

      switch (selectedReport) {
        case ReportType.INVENTORY:
          if (reportGroupType === "grouped") {
            // Usar datos agrupados
            dataToExport = createGroupedInventoryData(reportData);
            reportTitle = "Grouped Inventory Report";
          } else {
            // Usar datos detallados
            dataToExport = reportData.map((item) => ({
              ID: item.id,
              Bottle: item.bottle?.name || "N/A",
              Brand: item.bottle?.brand || "N/A",
              Status: item.status,
              "Current Cost": `$${item.cost || 0}`,
              "Current Level": `${item.lastUseML || 0}%`,
              Location: item.station?.type || "N/A",
              "Last Updated": item.updatedAt
                ? new Date(item.updatedAt).toLocaleDateString()
                : "N/A",
            }));
            reportTitle = "General Inventory Report";
          }
          break;

        case ReportType.INCOMING:
          if (reportGroupType === "grouped") {
            // Datos agrupados para Incoming
            dataToExport = createGroupedIncomingData(reportData);
            reportTitle = `Grouped Incoming Inventory Report (${getDateRangeLabel()})`;
          } else {
            // Datos detallados para Incoming
            dataToExport = reportData.map((item) => ({
              ID: item.id,
              Bottle: item.bottle?.name || "N/A",
              Brand: item.bottle?.brand || "N/A",
              "Initial Cost": `$${item.cost || 0}`,
              "Arrival Date": item.createdAt
                ? new Date(item.createdAt).toLocaleDateString()
                : "N/A",
              Location: item.station?.type || "N/A",
            }));
            reportTitle = `Incoming Inventory Report (${getDateRangeLabel()})`;
          }
          break;

        case ReportType.INVOICE:
          if (reportGroupType === "grouped") {
            // Datos agrupados para Invoice
            dataToExport = createGroupedInvoiceData(reportData);
            reportTitle = "Grouped Invoice Report";
          } else {
            // Datos detallados para Invoice
            dataToExport = reportData.map((item) => ({
              ID: item.id,
              Bottle: item.bottle?.name || "N/A",
              Brand: item.bottle?.brand || "N/A",
              Supplier: item.supplier?.name || "N/A",
              "Invoice #": item.invoice_number || "N/A",
              "Date Added": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
              "User Registered": item.user?.name || "N/A",
              "Sale Price": `$${item.sale_price || 0}`,
              "Current Cost": `$${item.current_cost || 0}`,
              Cost: `$${item.cost || 0}`,
            }));
            reportTitle = "Invoice Report";
          }
          break;

        // Los demás casos se mantienen igual
        case ReportType.CLIENT:
          dataToExport = reportData.map((item) => ({
            ID: item.id,
            Name: item.name || "N/A",
            Email: item.email || "N/A",
            Phone: item.phone || "N/A",
            Address: item.address || "N/A",
            "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
          }));
          reportTitle = "User Report";
          break;

        case ReportType.PQR:
          dataToExport = reportData.map((item) => ({
            ID: item.id,
            Type: item.type || "N/A",
            Status: item.status || "N/A",
            Subject: item.subject || "N/A",
            Description: item.description || "N/A",
            "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
          }));
          reportTitle = "Registration Request Report";
          break;

        case ReportType.CATALOG:
          dataToExport = reportData.map((item) => ({
            ID: item.id,
            Name: item.name || "N/A",
            Brand: item.brand || "N/A",
            Category: item.category || "N/A",
            Type: item.type || "N/A",
            Barcode: item.barcode || "N/A",
            "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
          }));
          reportTitle = "Catalog Report";
          break;
        case ReportType.POINTSALE:
          if (reportGroupType === "grouped") {
            dataToExport = createGroupedPointSaleData(reportData);
            reportTitle = "Grouped Point Sale Report";
          } else {
            dataToExport = reportData.map((item) => ({
              ID: item.id,
              Client: item.client,
              Payment: item.payment_method,
              Total: `$${item.total}`,
              Tax: item.tax > 0 ? "Yes" : "No",
              Station: item.id_station,
              User: item.user?.name || "",
              Date: item.cretedAt ? new Date(item.cretedAt).toLocaleDateString() : "",
              Bottles: item.DetailtPointSaleInventory?.map((d: any) => d.inventory?.bottle?.name).join(", "),
              Cocktails: item.DetailtPointSaleCocktail?.map((d: any) => d.cocktailMenu?.name).join(", "),
            }));
            reportTitle = "Point Sale Report";
          }
          break;
      }

      if (exportFormat === "excel") {
        const exportData = Array.isArray(dataToExport)
          ? dataToExport
          : dataToExport?.groups ?? [];

        exportToExcel(exportData, reportTitle);
      } else {
        const exportData = Array.isArray(dataToExport)
          ? dataToExport
          : dataToExport?.groups ?? [];

        await exportToPdf(
          exportData,
          reportTitle,
          {
            getLogo,
            getDisplayName,
            groupType: reportGroupType
          },
          selectedReport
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
    selectedReport,
    reportData,
    reportGroupType,
    exportFormat,
    getDateRangeLabel,
    exportToExcel,
    exportToPdf,
  ]);

  // Función para crear datos agrupados del inventario
  const createGroupedInventoryData = useCallback((inventoryData: any[]) => {
    // Primero agrupar por fecha
    const groupedByDate: Record<string, any[]> = {};

    // Formato para fechas: "Enero 15, 2023"
    const formatDate = (dateString: string) => {
      if (!dateString) return "Unknown Date";
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    };

    // Agrupar elementos por fecha
    inventoryData.forEach(item => {
      const dateKey = formatDate(item.updatedAt || item.createdAt);

      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = [];
      }

      groupedByDate[dateKey].push(item);
    });

    // Crear estructura con groups
    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
      // Agrupar por botella dentro de esta fecha
      const groupedByBottleId: Record<string, {
        count: number;
        totalCost: number;
        representative: any;
      }> = {};

      items.forEach(item => {
        const bottleId = item.bottle?.id || item.id_bottle;
        if (!bottleId) return;

        const key = bottleId.toString();
        const cost = parseFloat(item.cost?.toString() || '0');

        if (!groupedByBottleId[key]) {
          groupedByBottleId[key] = {
            count: 1,
            totalCost: cost,
            representative: item
          };
        } else {
          groupedByBottleId[key].count += 1;
          groupedByBottleId[key].totalCost += cost;
        }
      });

      // Agregar las entradas agrupadas por botella para esta fecha
      const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
        "Bottle ID": bottleId,
        "Name": group.representative.bottle?.name || "N/A",
        "Brand": group.representative.bottle?.brand || "N/A",
        "Category": group.representative.bottle?.category || "N/A",
        "Type": group.representative.bottle?.type || "N/A",
        "Total Cost": `$${group.totalCost.toFixed(2)}`,
        "Quantity": group.count
      }));

      return {
        header: dateKey,
        count: items.length,
        items: groupItems
      };
    });

    return { groups };
  }, []);

  // Función para crear datos agrupados de Incoming Inventory
  const createGroupedIncomingData = useCallback((inventoryData: any[]) => {
    // Primero agrupar por fecha
    const groupedByDate: Record<string, any[]> = {};

    // Formato para fechas: "Enero 15, 2023"
    const formatDate = (dateString: string) => {
      if (!dateString) return "Unknown Date";
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    };

    // Agrupar elementos por fecha de llegada
    inventoryData.forEach(item => {
      const dateKey = formatDate(item.createdAt);

      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = [];
      }

      groupedByDate[dateKey].push(item);
    });

    // Crear estructura con groups
    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
      // Agrupar por botella dentro de esta fecha
      const groupedByBottleId: Record<string, {
        count: number;
        totalCost: number;
        representative: any;
      }> = {};

      items.forEach(item => {
        const bottleId = item.bottle?.id || item.id_bottle;
        if (!bottleId) return;

        const key = bottleId.toString();
        const cost = parseFloat(item.cost?.toString() || '0');

        if (!groupedByBottleId[key]) {
          groupedByBottleId[key] = {
            count: 1,
            totalCost: cost,
            representative: item
          };
        } else {
          groupedByBottleId[key].count += 1;
          groupedByBottleId[key].totalCost += cost;
        }
      });

      // Agregar las entradas agrupadas por botella para esta fecha
      const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
        "Bottle ID": bottleId,
        "Name": group.representative.bottle?.name || "N/A",
        "Brand": group.representative.bottle?.brand || "N/A",
        "Category": group.representative.bottle?.category || "N/A",
        "Type": group.representative.bottle?.type || "N/A",
        "Total Cost": `$${group.totalCost.toFixed(2)}`,
        "Quantity": group.count
      }));

      return {
        header: dateKey,
        count: items.length,
        items: groupItems
      };
    });

    return { groups };
  }, []);

  // Función para crear datos agrupados de Invoice Report
  const createGroupedInvoiceData = useCallback((inventoryData: any[]) => {
    // Primero agrupar por fecha
    const groupedByDate: Record<string, any[]> = {};

    // Formato para fechas: "Enero 15, 2023"
    const formatDate = (dateString: string) => {
      if (!dateString) return "Unknown Date";
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    };

    // Agrupar elementos por fecha de factura
    inventoryData.forEach(item => {
      const dateKey = formatDate(item.createdAt);

      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = [];
      }

      groupedByDate[dateKey].push(item);
    });

    // Crear estructura con groups
    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
      // Agrupar por botella dentro de esta fecha
      const groupedByBottleId: Record<string, {
        count: number;
        totalCost: number;
        totalSalePrice: number;
        representative: any;
      }> = {};

      items.forEach(item => {
        const bottleId = item.bottle?.id || item.id_bottle;
        if (!bottleId) return;

        const key = bottleId.toString();
        const cost = parseFloat(item.cost?.toString() || '0');
        const salePrice = parseFloat(item.sale_price?.toString() || '0');

        if (!groupedByBottleId[key]) {
          groupedByBottleId[key] = {
            count: 1,
            totalCost: cost,
            totalSalePrice: salePrice,
            representative: item
          };
        } else {
          groupedByBottleId[key].count += 1;
          groupedByBottleId[key].totalCost += cost;
          groupedByBottleId[key].totalSalePrice += salePrice;
        }
      });

      // Agregar las entradas agrupadas por botella para esta fecha
      const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
        "Bottle ID": bottleId,
        "Name": group.representative.bottle?.name || "N/A",
        "Brand": group.representative.bottle?.brand || "N/A",
        "Supplier": group.representative.supplier?.name || "N/A",
        "Total Cost": `$${group.totalCost.toFixed(2)}`,
        "Total Sale Price": `$${group.totalSalePrice.toFixed(2)}`,
        "Quantity": group.count
      }));

      return {
        header: dateKey,
        count: items.length,
        items: groupItems
      };
    });

    return { groups };
  }, []);

  const createGroupedPointSaleData = useCallback((pointSaleData: any[]) => {
    // Agrupar por botella
    const groupedByBottleId: Record<string, {
      count: number;
      totalSale: number;
      clients: Set<string>;
      stations: Set<number>;
      bottle: any;
    }> = {};

    pointSaleData.forEach(sale => {
      // Recorre cada detalle de inventario vendido en la venta
      (sale.DetailtPointSaleInventory || []).forEach((detail: any) => {
        const bottle = detail.inventory?.bottle;
        if (!bottle) return;
        const bottleId = bottle.id.toString();

        if (!groupedByBottleId[bottleId]) {
          groupedByBottleId[bottleId] = {
            count: 0,
            totalSale: 0,
            clients: new Set(),
            stations: new Set(),
            bottle,
          };
        }
        groupedByBottleId[bottleId].count += detail.quantity || 1;
        groupedByBottleId[bottleId].totalSale += detail.inventory?.sale_price || 0;
        groupedByBottleId[bottleId].clients.add(sale.client);
        groupedByBottleId[bottleId].stations.add(detail.inventory?.id_station);
      });
    });

    // Formatea los grupos para exportar
    const groups = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
      header: `${group.bottle.name} (${group.bottle.brand || ""})`,
      count: group.count,
      items: [{
        "Bottle ID": bottleId,
        "Name": group.bottle.name,
        "Brand": group.bottle.brand || "N/A",
        "Type": group.bottle.type || "N/A",
        "Category": group.bottle.category || "N/A",
        "Total Sold": group.count,
        "Total Sale": `$${group.totalSale.toFixed(2)}`,
        "Clients": Array.from(group.clients).join(", "),
        "Stations": Array.from(group.stations).join(", "),
      }]
    }));

    return { groups };
  }, []);

  // Función para determinar si mostrar opción de grupo basado en el tipo de reporte
  const showGroupOption = [ReportType.INVENTORY, ReportType.INCOMING, ReportType.INVOICE, ReportType.POINTSALE].includes(selectedReport);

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
    showGroupOption,
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleExport,
    currentFilters: appliedFilters,
    getDateRangeLabel,
  };
}
