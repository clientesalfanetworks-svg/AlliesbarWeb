import React, { useState, useEffect, useRef } from "react";
import { useInventories } from "@/context/InventoryContext";
import {
  FaFileDownload,
  FaTable,
  FaCalendarAlt,
  FaTimes,
} from "react-icons/fa";
import Loader from "@/components/ui/Loader";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { InventoryStatus } from "@/core/models/inventory";
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}
// Tipos de reportes soportados - fácil de expandir
enum ReportType {
  INVENTORY = "inventory",
  INCOMING = "incoming",
}

const LabelsExportPage: React.FC = () => {
  const {
    loading,
    error,
    fetchPaginatedInventories,
    inventories,
    pagination,
    currentFilters,
    updateFilters,
  } = useInventories();

  // Estado para la configuración de exportación
  const [selectedReport, setSelectedReport] = useState<ReportType>(
    ReportType.INVENTORY
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<"pdf" | "excel">("pdf");
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});
  
  // Estado para controlar la inicialización y evitar llamadas múltiples
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const initializationRef = useRef(false);

  // Efecto de inicialización - UNA SOLA LLAMADA CONTROLADA
  useEffect(() => {
    if (initializationRef.current) return; // Prevenir ejecución múltiple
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

        // Solo UNA llamada controlada
        await fetchPaginatedInventories(initialFilters);
        
        // Actualizar filtros después de la llamada exitosa
        updateFilters(initialFilters);
        
        setIsInitialized(true);
      } catch (error) {
        console.error("Error in initialization:", error);
      } finally {
        setIsLoadingData(false);
      }
    };

    initializeData();
  }, []); // Solo se ejecuta una vez al montar

  // Función controlada para cambiar el tipo de reporte
  const handleReportChange = async (reportType: ReportType) => {
    if (!isInitialized || isLoadingData) return;
    
    setSelectedReport(reportType);
    setIsLoadingData(true);
    
    try {
      let filters: any = {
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

      // Una sola llamada por cambio de reporte
      await fetchPaginatedInventories(filters);
      updateFilters(filters);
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

      // Una sola llamada por cambio de fecha
      await fetchPaginatedInventories(dateFilters);
      updateFilters(dateFilters);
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

      // Una sola llamada por cambio de filtro
      await fetchPaginatedInventories(newFilters);
      updateFilters(newFilters);
    } catch (error) {
      console.error("Error loading filtered data:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Manejar la exportación
  const handleExport = async () => {
    if (loading || isExporting) return;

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
      } else {
        // ReportType.INCOMING
        // Filtrar por fecha (usando el rango seleccionado)
        const startDate = dateRange.start
          ? dateRange.start.toISOString().split("T")[0]
          : undefined;
        const endDate = dateRange.end
          ? dateRange.end.toISOString().split("T")[0]
          : undefined;

        // Los datos ya vienen filtrados por la API, pero podemos hacer una verificación adicional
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

        const dateLabel =
          startDate && endDate
            ? `${new Date(startDate).toLocaleDateString()} - ${new Date(
                endDate
              ).toLocaleDateString()}`
            : "All Time";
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

  // Exportar a Excel
  const exportToExcel = (data: any[], title: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

    // Guardar el archivo
    XLSX.writeFile(
      workbook,
      `${title.replace(/\s+/g, "_")}_${
        new Date().toISOString().split("T")[0]
      }.xlsx`
    );
  };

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

    // Usar autoTable como función: autoTable(doc, options)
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
    doc.save(
      `${title.replace(/\s+/g, "_")}_${
        new Date().toISOString().split("T")[0]
      }.pdf`
    );
  };

  if ((loading || isLoadingData) && inventories.length === 0) {
    return <Loader />;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Export Inventory Reports
        </h1>
        <p className="text-gray-500">
          Generate inventory reports for tracking bottles and costs.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="col-span-1 md:col-span-2">
          {/* Report Type Selection */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
            <h2 className="text-lg font-medium text-gray-700 mb-4">
              Report Type
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                className={`flex items-center p-4 rounded-lg border ${
                  selectedReport === ReportType.INVENTORY
                    ? "bg-accent text-white border-accent"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
                onClick={() => handleReportChange(ReportType.INVENTORY)}
                disabled={isLoadingData}
              >
                <FaTable className="text-xl mr-3" />
                <div className="text-left">
                  <h3 className="font-medium">General Inventory</h3>
                  <p className="text-sm opacity-80">
                    Current bottle status with costs and levels
                  </p>
                </div>
              </button>

              <button
                type="button"
                className={`flex items-center p-4 rounded-lg border ${
                  selectedReport === ReportType.INCOMING
                    ? "bg-accent text-white border-accent"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
                onClick={() => handleReportChange(ReportType.INCOMING)}
                disabled={isLoadingData}
              >
                <FaCalendarAlt className="text-xl mr-3" />
                <div className="text-left">
                  <h3 className="font-medium">Incoming Bottles Report</h3>
                  <p className="text-sm opacity-80">
                    Bottles received by date range with costs
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Filters based on selected report */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
            <h2 className="text-lg font-medium text-gray-700 mb-4">
              Report Filters
            </h2>

            {selectedReport === ReportType.INVENTORY ? (
              <div className="space-y-4">
                {/* Status filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                    value={currentFilters.status || ""}
                    onChange={(e) =>
                      handleFilterChange({
                        status: e.target.value || undefined,
                      })
                    }
                    disabled={isLoadingData}
                  >
                    <option value="">All Statuses</option>
                    <option value="NEW">New</option>
                    <option value="COURTESY">Courtesy</option>
                    <option value="CHECK_IN">Checked In</option>
                    <option value="CHECK_OUT">Checked Out</option>
                    <option value="BROKEN">Broken</option>
                  </select>
                </div>

                {/* Search filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search
                  </label>
                  <input
                    type="text"
                    className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                    placeholder="Search by bottle name, brand..."
                    value={currentFilters.search || ""}
                    onChange={(e) =>
                      handleFilterChange({
                        search: e.target.value || undefined,
                      })
                    }
                    disabled={isLoadingData}
                  />
                </div>
              </div>
            ) : (
              // Date range picker for incoming inventory
              <div className="space-y-4">
                {/* Simple date range implementation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                      value={
                        dateRange.start
                          ? dateRange.start.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) => {
                        const date = e.target.value
                          ? new Date(e.target.value)
                          : undefined;
                        handleDateRangeChange(date, dateRange.end);
                      }}
                      disabled={isLoadingData}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                      value={
                        dateRange.end
                          ? dateRange.end.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) => {
                        const date = e.target.value
                          ? new Date(e.target.value)
                          : undefined;
                        handleDateRangeChange(dateRange.start, date);
                      }}
                      min={
                        dateRange.start
                          ? dateRange.start.toISOString().split("T")[0]
                          : ""
                      }
                      disabled={isLoadingData}
                    />
                  </div>
                </div>

                {/* Clear dates button */}
                {(dateRange.start || dateRange.end) && (
                  <button
                    className="flex items-center text-sm text-accent hover:text-accent-dark"
                    onClick={() => handleDateRangeChange(undefined, undefined)}
                    disabled={isLoadingData}
                  >
                    <FaTimes className="mr-1" /> Clear dates
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Export Format Options */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h2 className="text-lg font-medium text-gray-700 mb-4">
              Export Format
            </h2>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                className={`flex items-center justify-center px-4 py-3 rounded-lg flex-1 ${
                  exportFormat === "pdf"
                    ? "bg-accent text-white"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
                onClick={() => setExportFormat("pdf")}
              >
                <FaFileDownload className="mr-2" />
                Export as PDF
              </button>
              <button
                type="button"
                className={`flex items-center justify-center px-4 py-3 rounded-lg flex-1 ${
                  exportFormat === "excel"
                    ? "bg-accent text-white"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
                onClick={() => setExportFormat("excel")}
              >
                <FaFileDownload className="mr-2" />
                Export as Excel
              </button>
            </div>
          </div>
        </div>

        {/* Summary and Export Button */}
        <div className="col-span-1">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 h-full flex flex-col">
            <h2 className="text-lg font-medium text-gray-700 mb-4">
              Report Summary
            </h2>

            <div className="flex-grow space-y-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Selected Report
                </h3>
                <p className="text-lg font-bold text-gray-800">
                  {selectedReport === ReportType.INVENTORY
                    ? "General Inventory"
                    : "Incoming Bottles"}
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Items to Export
                </h3>
                <p className="text-2xl font-bold text-gray-800">
                  {inventories.length}{" "}
                  <span className="text-sm text-gray-500 font-normal">
                    of {pagination.totalItems}
                  </span>
                </p>
              </div>

              {selectedReport === ReportType.INCOMING && (
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">
                    Date Range
                  </h3>
                  <p className="text-gray-800">
                    {dateRange.start && dateRange.end
                      ? `${dateRange.start.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}`
                      : dateRange.start
                      ? `From ${dateRange.start.toLocaleDateString()}`
                      : dateRange.end
                      ? `Until ${dateRange.end.toLocaleDateString()}`
                      : "All time"}
                  </p>
                </div>
              )}

              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Export Format
                </h3>
                <p className="text-gray-800 flex items-center">
                  <FaFileDownload className="mr-2 text-accent" />
                  {exportFormat === "pdf"
                    ? "PDF Document"
                    : "Excel Spreadsheet"}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                className={`w-full flex items-center justify-center px-4 py-3 rounded-lg text-white font-medium ${
                  (loading || isLoadingData || isExporting || inventories.length === 0)
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-accent hover:bg-accent-dark"
                }`}
                onClick={handleExport}
                disabled={loading || isLoadingData || isExporting || inventories.length === 0}
              >
                {isExporting ? (
                  <>
                    <FaFileDownload className="animate-pulse mr-2" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FaFileDownload className="mr-2" />
                    Export Report
                  </>
                )}
              </button>

              {inventories.length === 0 && !loading && !isLoadingData && (
                <p className="text-xs text-center text-red-500 mt-2">
                  No data available to export.
                </p>
              )}

              {error && (
                <p className="text-xs text-center text-red-500 mt-2">{error}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <h2 className="text-lg font-medium text-gray-700 mb-4">
          Report Preview
        </h2>

        {inventories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {selectedReport === ReportType.INVENTORY ? (
                    <>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bottle
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Brand
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cost
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Level
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                    </>
                  ) : (
                    <>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bottle
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Brand
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cost
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Arrival Date
                      </th>
                      <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {inventories.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    {selectedReport === ReportType.INVENTORY ? (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.bottle?.name || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.bottle?.brand || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${
                              item.status === InventoryStatus.CHECK_IN
                                ? "bg-green-100 text-green-800"
                                : item.status === InventoryStatus.CHECK_OUT
                                ? "bg-yellow-100 text-yellow-800"
                                : item.status === InventoryStatus.BROKEN
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ${item.cost || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.lastUseML || 0}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.station?.type || "N/A"}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.bottle?.name || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.bottle?.brand || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ${item.cost || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : ""}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.station?.type || "N/A"}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {inventories.length > 5 && (
              <p className="text-center text-sm text-gray-500 mt-3">
                Showing 5 of {inventories.length} items. Export to see all data.
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No data available to preview.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LabelsExportPage;
