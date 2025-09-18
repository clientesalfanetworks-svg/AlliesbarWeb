import { useState, useEffect, useRef } from 'react';
import { useInventories } from '@/context/InventoryContext';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
// Tipos de reportes soportados - fácil de expandir
export enum ReportType {
  INVENTORY = "inventory",
  INCOMING = "incoming",
  INVOICE = "invoice",
}

export type ExportFormat = "pdf" | "excel";

export function useReportExport() {
  const {
    loading: contextLoading,
    error,
    fetchPaginatedInventories,
    inventories,
    pagination,
    currentFilters,
  } = useInventories();

  // Estado para la configuración de exportación
  const [selectedReport, setSelectedReport] = useState<ReportType>(ReportType.INVENTORY);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("pdf");
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});

  // Estado para controlar la inicialización y evitar llamadas múltiples
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const initializationRef = useRef(false);

  // Efecto de inicialización - UNA SOLA LLAMADA CONTROLADA
  useEffect(() => {
    if (initializationRef.current) return;
    initializationRef.current = true;

    const initializeData = async () => {
      setIsLoadingData(true);
      try {
        const initialFilters = {
          activatePaginated: false,
          page: 1,
          limit: 9999,
          search: undefined,
          status: undefined,
          id_bottle: undefined,
          id_station: undefined,
          discharge_date: undefined,
          discharge_date_end: undefined,
          sortBy: "updatedAt-desc",
        };

        // Obtener datos para el reporte sin modificar los filtros globales
        await fetchPaginatedInventories(initialFilters);
        setIsInitialized(true);
      } catch (error) {
        console.error("Error in initialization:", error);
      } finally {
        setIsLoadingData(false);
      }
    };

    initializeData();
  }, []);

  // Función controlada para cambiar el tipo de reporte
  const handleReportChange = async (reportType: ReportType) => {
    if (!isInitialized || isLoadingData) return;

    setSelectedReport(reportType);
    setIsLoadingData(true);

    try {
      let filters: {
        activatePaginated: boolean;
        page: number;
        limit: number;
        discharge_date?: string;
        discharge_date_end?: string;
        invoice_number?: string;
      } = {
        activatePaginated: false,
        page: 1,
        limit: 9999,
      };

      if (reportType === ReportType.INCOMING) {
        const startDateStr = dateRange.start
          ? dateRange.start.toISOString().split("T")[0]
          : undefined;
        const endDateStr = dateRange.end
          ? dateRange.end.toISOString().split("T")[0]
          : undefined;

        filters = {
          ...filters,
          discharge_date: startDateStr,
          discharge_date_end: endDateStr,
        };
      }

      // For invoice report: only fetch if there is an invoice_number in currentFilters
      if (reportType === ReportType.INVOICE) {
        const invoice = (currentFilters && (currentFilters as any).invoice_number) || undefined;
        if (!invoice) {
          // nothing to fetch until user provides invoice number via filters
          setIsLoadingData(false);
          return;
        }
        filters = {
          ...filters,
          invoice_number: invoice,
        };
      }

      // Una sola llamada por cambio de reporte, sin modificar filtros globales
      await fetchPaginatedInventories(filters);
    } catch (error) {
      console.error(`Error loading ${reportType} data:`, error);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Función controlada para cambiar el rango de fechas
  const handleDateRangeChange = async (start?: Date, end?: Date) => {
    if (!isInitialized || isLoadingData || selectedReport !== ReportType.INCOMING) return;

    setDateRange({ start, end });
    setIsLoadingData(true);

    try {
      const startDateStr = start ? start.toISOString().split("T")[0] : undefined;
      const endDateStr = end ? end.toISOString().split("T")[0] : undefined;

      const dateFilters = {
        activatePaginated: false,
        page: 1,
        limit: 9999,
        discharge_date: startDateStr,
        discharge_date_end: endDateStr,
      };

      // Una sola llamada por cambio de fecha, sin modificar filtros globales
      await fetchPaginatedInventories(dateFilters);
    } catch (error) {
      console.error("Error loading date range data:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Función controlada para cambiar filtros de búsqueda y estado
  const handleFilterChange = async (filterUpdates: any) => {
    if (!isInitialized || isLoadingData) return;

    setIsLoadingData(true);
    try {
      const newFilters = {
        ...currentFilters,
        ...filterUpdates,
        activatePaginated: false,
        page: 1,
        limit: 9999,
      };

      // Una sola llamada por cambio de filtro, sin modificar filtros globales
      await fetchPaginatedInventories(newFilters);
    } catch (error) {
      console.error("Error loading filtered data:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Manejar la exportación
  const handleExport = async () => {
    if (contextLoading || isLoadingData || isExporting) return;

    setIsExporting(true);
    try {
      // Preparar datos según el tipo de reporte
      let dataToExport;
      let reportTitle;

      if (selectedReport === ReportType.INVENTORY) {
        dataToExport = inventories.map((item) => ({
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
      } else if (selectedReport === ReportType.INVOICE) {
        dataToExport = inventories.map((item) => ({
          ID: item.id,
          Bottle: item.bottle?.name || "N/A",
          Brand: item.bottle?.brand || "N/A",
          supplier: item.supplier.name || "N/A",
          "Invoice #": item.invoice_number || "N/A",
          "Date Added": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
          "User Registered": item.user?.name || "N/A",
          "Sale Price": `$${item.sale_price || 0}`,
          "Current Cost": `$${item.current_cost || 0}`,
          Cost: `$${item.cost || 0}`,
        }));
        const invoiceLabel = (currentFilters && (currentFilters as any).invoice_number) || (inventories[0] && (inventories[0].invoice_number));
        reportTitle = invoiceLabel ? `Invoice ${invoiceLabel} Report` : "Invoice Report";
      } else {
        // ReportType.INCOMING
        dataToExport = inventories.map((item) => ({
          ID: item.id,
          Bottle: item.bottle?.name || "N/A",
          Brand: item.bottle?.brand || "N/A",
          "Initial Cost": `$${item.cost || 0}`,
          "Arrival Date": item.createdAt
            ? new Date(item.createdAt).toLocaleDateString()
            : "N/A",
          Location: item.station?.type || "N/A",
        }));

        const dateLabel = getDateRangeLabel();
        reportTitle = `Incoming Inventory Report (${dateLabel})`;
      }

      if (exportFormat === "excel") {
        exportToExcel(dataToExport, reportTitle);
      } else {
        exportToPdf(dataToExport, reportTitle);
      }
    } catch (error) {
      console.error("Error exporting data:", error);
    } finally {
      setIsExporting(false);
    }
  };

  // Helper para obtener el label del rango de fechas
  const getDateRangeLabel = () => {
    if (dateRange.start && dateRange.end) {
      return `${dateRange.start.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}`;
    } else if (dateRange.start) {
      return `From ${dateRange.start.toLocaleDateString()}`;
    } else if (dateRange.end) {
      return `Until ${dateRange.end.toLocaleDateString()}`;
    }
    return "All Time";
  };

  // Exportar a Excel
  const exportToExcel = (data: any[], title: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

    // Guardar el archivo
    XLSX.writeFile(
      workbook,
      `${title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.xlsx`
    );
  };

  // Exportar a PDF
  const exportToPdf = (data: any[], title: string) => {
    const doc = new jsPDF();

    // Añadir título
    doc.setFontSize(18);
    doc.text(title, 14, 22);

    // Añadir fecha
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    // Preparar tabla
    const tableColumn = Object.keys(data[0] || {});
    const tableRows = data.map((item) => Object.values(item));

    // Usar autoTable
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

    // Guardar el archivo
    doc.save(`${title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  const loading = contextLoading || isLoadingData;

  return {
    loading,
    isExporting,
    error,
    inventories,
    pagination,
    selectedReport,
    setSelectedReport: handleReportChange,
    exportFormat,
    setExportFormat,
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleExport,
    currentFilters,
    getDateRangeLabel
  };
}