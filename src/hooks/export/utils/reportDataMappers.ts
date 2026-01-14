import { ReportType } from '../types/reportTypes';
import { StatusEvent } from '@/core/models/event';

export function mapInventoryData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Bottle: item.bottle?.name || "N/A",
    Brand: item.bottle?.brand || "N/A",
    Status: item.status === "ABANDONED" ? "DELETED" : item.status,
    "Current Cost": `$${item.cost || 0}`,
    "ML": `${item.lastUseML || 0}`,
    Location: item.station?.type || "N/A",
    "Last Updated": item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString()
      : "N/A",
  })); 
}

export function mapIncomingData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Bottle: item.bottle?.name || "N/A",
    Brand: item.bottle?.brand || "N/A",
    "Initial Cost": `$${item.cost || 0}`,
    "Arrival Date": item.createdAt
      ? new Date(item.createdAt).toLocaleDateString()
      : "N/A",
    Location: item.station?.type || "N/A",
  }));
}

export function mapInvoiceData(items: any[]): any[] {
  return items.map((item) => ({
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
}

export function mapClientData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Name: item.name || "N/A",
    Email: item.email || "N/A",
    Phone: item.phone || "N/A",
    Address: item.address || "N/A",
    "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
  }));
}

export function mapPqrData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Type: item.type || "N/A",
    Status: item.status || "N/A",
    Subject: item.subject || "N/A",
    Description: item.description || "N/A",
    "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
  }));
}

export function mapCatalogData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Name: item.name || "N/A",
    Brand: item.brand || "N/A",
    Category: item.category || "N/A",
    Type: item.type || "N/A",
    Barcode: item.barcode || "N/A",
    "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
  }));
}

export function mapPointSaleData(items: any[]): any[] {
  return items.map((item) => ({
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
}

export function mapEventData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Type: item.type || "N/A",
    "Number of People": item.number_people || 0,
    Location: item.location || "N/A",
    Date: item.date ? new Date(item.date).toLocaleDateString() : "N/A",
    Time: item.time || "N/A",
    Status: item.status === StatusEvent.OPEN ? "Open" : "Closed",
    "User ID": item.id_user || "N/A",
    "Created At": item.created_at ? new Date(item.created_at).toLocaleDateString() : "N/A",
  }));
}

export function mapOutletData(items: any[]): any[] {
  return items.map((item) => ({
    ID: item.id,
    Type: item.type || "N/A",
    Shedule: item.shedule || "N/A",
    Status: item.is_active ? "Active" : "Inactive",
    "Number Bottles": item._count.inventories || 0,
  }));
}

export function mapUsageData(items: any[]): any[] {
  return items.map((item) => ({
    Quantity: item.totalBottlesUsed || 0,
    "Bottle Name": item.bottle.name || "N/A",
    "Total Cost": `$${item.totalCost?.toFixed(2) || "0.00"}`,
    "Count New": item.countNew || 0,
    "Count Transferred": item.countTransferred || 0,
  }));
}

export function getDataMapper(reportType: ReportType) {
  const mappers = {
    [ReportType.INVENTORY]: mapInventoryData,
    [ReportType.INCOMING]: mapIncomingData,
    [ReportType.INVOICE]: mapInvoiceData,
    [ReportType.CLIENT]: mapClientData,
    [ReportType.PQR]: mapPqrData,
    [ReportType.CATALOG]: mapCatalogData,
    [ReportType.POINTSALE]: mapPointSaleData,
    [ReportType.EVENT]: mapEventData,
    [ReportType.OUTLET]: mapOutletData,
    [ReportType.USAGE]: mapUsageData,
  };

  return mappers[reportType];
}