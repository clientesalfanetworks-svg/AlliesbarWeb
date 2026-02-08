import React from "react";
import {
  FaTable,
  FaCalendarAlt,
  FaReceipt,
  FaUsers,
  FaQuestionCircle,
  FaBook,
  FaShoppingCart,
  FaCalendarCheck,
  FaServer,
  FaChartBar,
  FaBoxes,
} from "react-icons/fa";
import { ReportType } from "@/hooks/export/useReportsExports";

interface ReportTypeSelectorProps {
  selectedReport: ReportType;
  onReportChange: (reportType: ReportType) => void;
  isLoading: boolean;
  isSuperAdmin?: boolean;
  userClientId?: string | number | null;
}

export const ReportTypeSelector: React.FC<ReportTypeSelectorProps> = ({
  selectedReport,
  onReportChange,
  isLoading,
  isSuperAdmin = false,
  userClientId = null,
}) => {
  const clientButtonLabel =
    !isSuperAdmin && userClientId ? "My Client Report" : "Client Report";

  // Role-based visibility
  const showAdminReports = !!isSuperAdmin;
  const showInventoryReports = !isSuperAdmin;

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Report Type</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
        {showInventoryReports && (
          <>
            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.INVENTORY
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.INVENTORY)}
              disabled={isLoading}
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
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.INCOMING
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.INCOMING)}
              disabled={isLoading}
            >
              <FaCalendarAlt className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Receiving</h3>
                <p className="text-sm opacity-80">
                  Bottles received by date range with costs
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.INVOICE
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.INVOICE)}
              disabled={isLoading}
            >
              <FaReceipt className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Invoice Report</h3>
                <p className="text-sm opacity-80">
                  All bottles associated to a specific invoice number
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.POINTSALE
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.POINTSALE)}
              disabled={isLoading}
            >
              <FaShoppingCart className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Point Sale Report</h3>
                <p className="text-sm opacity-80">
                  All sales by station, bottles and cocktails
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.EVENT
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.EVENT)}
              disabled={isLoading}
            >
              <FaCalendarCheck className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Event Report</h3>
                <p className="text-sm opacity-80">
                  All events with status, type and attendance
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.OUTLET
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.OUTLET)}
              disabled={isLoading}
            >
              <FaServer className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Outlet Report</h3>
                <p className="text-sm opacity-80">
                  All outlet with status, type and attendance
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.USAGE
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.USAGE)}
              disabled={isLoading}
            >
              <FaChartBar className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Usage Report</h3>
                <p className="text-sm opacity-80">
                  Top 10 most consumed bottles with costs
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.INVENTORY_FLOW
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.INVENTORY_FLOW)}
              disabled={isLoading}
            >
              <FaChartBar className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Inventory Flow Report</h3>
                <p className="text-sm opacity-80">
                  Incoming, empty and available bottles by date and outlet
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.PHYSICAL_INVENTORY
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.PHYSICAL_INVENTORY)}
              disabled={isLoading}
            >
              <FaBoxes className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Physical Inventory</h3>
                <p className="text-sm opacity-80">
                  Physical counts of bottles with dates and costs
                </p>
              </div>
            </button>
          </>
        )}

        {showAdminReports && (
          <>
            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.CLIENT
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.CLIENT)}
              disabled={isLoading}
            >
              <FaUsers className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">{clientButtonLabel}</h3>
                <p className="text-sm opacity-80">
                  Reports scoped to a specific client
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.PQR
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.PQR)}
              disabled={isLoading}
            >
              <FaQuestionCircle className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Registration Request Report</h3>
                <p className="text-sm opacity-80">
                  Registration request / issue reports and related inventory
                </p>
              </div>
            </button>

            <button
              type="button"
              className={`w-full flex items-center p-4 rounded-lg border ${
                selectedReport === ReportType.CATALOG
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
              onClick={() => onReportChange(ReportType.CATALOG)}
              disabled={isLoading}
            >
              <FaBook className="text-xl mr-3" />
              <div className="text-left">
                <h3 className="font-medium">Catalog Report</h3>
                <p className="text-sm opacity-80">
                  Full bottles catalog / export
                </p>
              </div>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
