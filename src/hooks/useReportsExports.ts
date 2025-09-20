import { useState, useEffect, useRef, useCallback } from 'react';
import { useInventories } from '@/context/InventoryContext';
import { useClients } from '@/context/ClientContext';
import { usePqr } from '@/context/PqrContext';
import { useBottlesCatalog } from '@/context/BottlesCatalogProvider';
import { useUser } from '@/hooks/useUser';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export enum ReportType {
  INVENTORY = "inventory",
  INCOMING = "incoming",
  INVOICE = "invoice",
  CLIENT = "client",
  PQR = "pqr",
  CATALOG = "catalog",
}

export type ExportFormat = "pdf" | "excel";

export function useReportExport() {
  const { user } = useUser();
  const isSuperAdmin = !!user?.isSuperAdmin;
  const userClientId = user?.clientId;

  // Contextos
  const {
    loading: inventoryLoading,
    error: inventoryError,
    fetchPaginatedInventories,
    inventories,
    pagination: inventoryPagination,
    currentFilters: inventoryFilters,
  } = useInventories();

  const {
    loading: clientLoading,
    fetchPaginatedClients,
    clients,
    pagination: clientPagination,
  } = useClients();

  const {
    loading: pqrLoading,
    fetchPaginatedPqrs,
    pqrs,
  } = usePqr();

  const {
    loading: catalogLoading,
    bottles,
    refreshData: refreshCatalog,
    pagination: catalogPagination,
  } = useBottlesCatalog();

  // Estado para la configuración de exportación
  const [selectedReport, setSelectedReport] = useState<ReportType>(
    isSuperAdmin ? ReportType.CLIENT : ReportType.INVENTORY
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("pdf");
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});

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
  }, [inventories, inventoryPagination, clients, clientPagination, pqrs, bottles, catalogPagination]);

  // Efecto para sincronizar datos cuando cambian los contextos
  useEffect(() => {
    if (!isInitialized) return;

    // Solo actualizar si los datos corresponden al reporte actual
    if (currentLoadingReport.current === selectedReport) {
      console.log(`[reports] Syncing data for ${selectedReport}`);
      const { items, pagination } = getDataFromContext(selectedReport);
      setReportData(items);
      setReportPagination(pagination);
      setReportLoading(false);
      currentLoadingReport.current = null;
    }
  }, [selectedReport, inventories, inventoryPagination, clients, clientPagination, 
      pqrs, bottles, catalogPagination, isInitialized, getDataFromContext]);

  // Función para cargar datos según el tipo de reporte
  const loadReportData = useCallback(async (reportType: ReportType, filters: any = {}) => {
    if (currentLoadingReport.current) {
      console.log(`[reports] Already loading, skipping ${reportType}`);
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
        console.log(`[reports] adding clientId filter for ${reportType}:`, userClientId);
      }

      console.log(`[reports] loading ${reportType} with filters:`, baseFilters);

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
          console.log(`[reports] Calling refreshCatalog with specific params for ${reportType}`);
          await refreshCatalog({
            activatePaginated: false,
            page: 1,
            limit: 50000,
            filters: baseFilters, // Los filtros deben ir dentro de 'filters'
          });
          break;
      }

      // Verificar que los datos se cargaron correctamente después de un pequeño delay
      setTimeout(() => {
        if (currentLoadingReport.current === reportType) {
          const { items } = getDataFromContext(reportType);
          console.log(`[reports] Verification for ${reportType}: ${items.length} items loaded`);
          
          // Si solo se cargaron 20 elementos en catalog, intentar recargar
          if (reportType === ReportType.CATALOG && items.length === 20) {
            console.log(`[reports] Only 20 items loaded for catalog, retrying...`);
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
      isSuperAdmin, userClientId, getDataFromContext]);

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

    console.log(`[reports] Changing to report: ${reportType}`);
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

    console.log(`[reports] Date range change:`, { start, end });
    setDateRange({ start, end });

    const filters: any = {};
    if (start) filters.discharge_date = start.toISOString().split("T")[0];
    if (end) filters.discharge_date_end = end.toISOString().split("T")[0];

    await loadReportData(selectedReport, filters);
  }, [isInitialized, reportLoading, selectedReport, loadReportData]);

  // Función para cambiar filtros
  const handleFilterChange = useCallback(async (filterUpdates: any) => {
    if (!isInitialized || reportLoading) return;

    console.log(`[reports] Filter change:`, filterUpdates);
    
    // Actualizar filtros aplicados
    setAppliedFilters(prev => {
      const newFilters = { ...prev };
      Object.keys(filterUpdates).forEach(key => {
        if (filterUpdates[key] === undefined || filterUpdates[key] === null || filterUpdates[key] === '') {
          delete newFilters[key];
        } else {
          newFilters[key] = filterUpdates[key];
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
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

    XLSX.writeFile(
      workbook,
      `${title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.xlsx`
    );
  }, []);

  // Exportar a PDF
  const exportToPdf = useCallback((data: any[], title: string) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(title, 14, 22);

    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableColumn = Object.keys(data[0] || {});
    const tableRows = data.map((item) => Object.values(item));

    (autoTable as any)(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240],
      },
    });

    doc.save(`${title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`);
  }, []);

  // Manejar la exportación
  const handleExport = useCallback(async () => {
    if (reportLoading || isExporting || reportData.length === 0) return;

    setIsExporting(true);
    try {
      let dataToExport: any[] = [];
      let reportTitle = "Report";

      switch (selectedReport) {
        case ReportType.INVENTORY:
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
          break;

        case ReportType.INCOMING:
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
          break;

        case ReportType.INVOICE:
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
          break;

        case ReportType.CLIENT:
          dataToExport = reportData.map((item) => ({
            ID: item.id,
            Name: item.name || "N/A",
            Email: item.email || "N/A",
            Phone: item.phone || "N/A",
            Address: item.address || "N/A",
            "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
          }));
          reportTitle = "Client Report";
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
          reportTitle = "PQR Report";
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
      }

      if (exportFormat === "excel") {
        exportToExcel(dataToExport, reportTitle);
      } else {
        exportToPdf(dataToExport, reportTitle);
      }
    } catch (error) {
      console.error("Error exporting data:", error);
      setReportError("Error exporting report");
    } finally {
      setIsExporting(false);
    }
  }, [reportLoading, isExporting, selectedReport, reportData, exportFormat, getDateRangeLabel, exportToExcel, exportToPdf]);

  // Calcular loading total
  const loading = reportLoading || inventoryLoading || clientLoading || pqrLoading || catalogLoading;

  // Usar error del reporte o del contexto correspondiente
  const error = reportError || inventoryError;

  // Función para obtener botellas con filtros
  const fetchBottles = async (filters: FilterClientBottle) => {
    try {
      // Construir parámetros de URL
      const params = new URLSearchParams();
      
      // Agregar parámetros de paginación
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.activatePaginated !== undefined) params.append('activatePaginated', filters.activatePaginated.toString());
      
      // Agregar los filtros específicos para bottles/catalog
      if (filters.category) params.append('category', filters.category);
      if (filters.brand) params.append('brand', filters.brand);
      if (filters.search) params.append('search', filters.search);
      
      // Realizar la llamada con todos los parámetros
      const response = await api.get(`/bottle/paginated?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching bottles:', error);
      throw error;
    }
  };

  return {
    loading,
    isExporting,
    error,
    inventories: reportData,
    pagination: reportPagination,
    selectedReport,
    setSelectedReport: handleReportChange,
    exportFormat,
    setExportFormat,
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleExport,
    currentFilters: appliedFilters,
    getDateRangeLabel,
  };
}