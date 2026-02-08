function formatDate(dateString: string): string {
    if (!dateString) return "Unknown Date";
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}
function truncateText(text: string, maxLength: number = 50): string {
    if (!text) return "N/A";
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
}

export function createGroupedInventoryData(inventoryData: any[]) {
    const groupedByDate: Record<string, any[]> = {};

    inventoryData.forEach(item => {
        const dateKey = formatDate(item.updatedAt || item.createdAt);
        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = [];
        }
        groupedByDate[dateKey].push(item);
    });

    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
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

        const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
            "Bottle ID": bottleId,
            "Name": group.representative.bottle?.name || "N/A",
            "Brand": group.representative.bottle?.brand || "N/A",
            "Category": group.representative.bottle?.category || "N/A",
            "Type": group.representative.bottle?.type || "N/A",
            "Total Cost": `$${group.totalCost.toFixed(2)}`,
            "Quantity": group.count
        }));

        const totalCost = Object.entries(groupedByBottleId).reduce((sum, [, group]) => sum + group.totalCost, 0);

        return {
            header: dateKey,
            count: items.length,
            total_cost: totalCost,
            items: groupItems
        };
    });

    return { groups };
}

export function createGroupedIncomingData(inventoryData: any[]) {
    const groupedByDate: Record<string, any[]> = {};

    inventoryData.forEach(item => {
        const dateKey = formatDate(item.createdAt);
        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = [];
        }
        groupedByDate[dateKey].push(item);
    });

    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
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

        const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
            "Bottle ID": bottleId,
            "Name": group.representative.bottle?.name || "N/A",
            "Brand": group.representative.bottle?.brand || "N/A",
            "Category": group.representative.bottle?.category || "N/A",
            "Type": group.representative.bottle?.type || "N/A",
            "Total Cost": `$${group.totalCost.toFixed(2)}`,
            "Quantity": group.count
        }));

        const totalCost = Object.entries(groupedByBottleId).reduce((sum, [, group]) => sum + group.totalCost, 0);

        return {
            header: dateKey,
            count: items.length,
            total_cost: totalCost,
            items: groupItems
        };
    });

    return { groups };
}

export function createGroupedInvoiceData(inventoryData: any[]) {
    const groupedByDate: Record<string, any[]> = {};

    inventoryData.forEach(item => {
        const dateKey = formatDate(item.createdAt);
        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = [];
        }
        groupedByDate[dateKey].push(item);
    });

    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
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

        const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
            "Bottle ID": bottleId,
            "Name": group.representative.bottle?.name || "N/A",
            "Brand": group.representative.bottle?.brand || "N/A",
            "Supplier": group.representative.supplier?.name || "N/A",
            "Total Cost": `$${group.totalCost.toFixed(2)}`,
            "Total Sale Price": `$${group.totalSalePrice.toFixed(2)}`,
            "Quantity": group.count
        }));

        const totalCost = Object.entries(groupedByBottleId).reduce((sum, [, group]) => sum + group.totalCost, 0);
        return {
            header: dateKey,
            count: items.length,
            total_cost:totalCost,
            items: groupItems
        };
    });

    return { groups };
}

export function createGroupedPointSaleData(pointSaleData: any[]) {
    const groupedByBottleId: Record<string, {
        count: number;
        totalSale: number;
        clients: Set<string>;
        stations: Set<number>;
        bottle: any;
    }> = {};

    pointSaleData.forEach(sale => {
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
}

export function createGroupedOutletData(outletData: any[]) {
    // Agrupar todas las botellas de todas las estaciones por ID de botella
    const groupedByBottleId: Record<string, {
        count: number;
        statuses: Record<string, number>;
        stations: Set<string>;
        bottle: any;
    }> = {};

    outletData.forEach(station => {
        (station.inventories || []).forEach((inv: any) => {
            const bottle = inv.bottle;
            if (!bottle) return;

            const bottleId = bottle.id.toString();
            const status = inv.status || 'UNKNOWN';
            const stationName = `${station.type || 'Station'} #${station.id}`;

            if (!groupedByBottleId[bottleId]) {
                groupedByBottleId[bottleId] = {
                    count: 0,
                    statuses: {},
                    stations: new Set(),
                    bottle,
                };
            }

            groupedByBottleId[bottleId].count += 1;
            groupedByBottleId[bottleId].statuses[status] =
                (groupedByBottleId[bottleId].statuses[status] || 0) + 1;
            groupedByBottleId[bottleId].stations.add(stationName);
        });
    });

    // Crear grupos - cada botella es un grupo
    const groups = Object.entries(groupedByBottleId).map(([bottleId, group]) => {
        return {
            header: truncateText(group.bottle.name, 50),
            count: group.count,
            items: [{
                "Bottle ID": bottleId,
                "Name": group.bottle.name || "N/A",
                "Total Quantity": group.count,
                "NEW": group.statuses.NEW || 0,
                "CHECK_OUT": group.statuses.CHECK_OUT || 0,
                "CHECK_IN": group.statuses.CHECK_IN || 0,
            }]
        };
    });

    return { groups };
}

export function createGroupedPhysicalInventoryData(physicalInventoryData: any[]) {
    const groupedByDate: Record<string, any[]> = {};

    physicalInventoryData.forEach(item => {
        const dateKey = formatDate(item.date);
        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = [];
        }
        groupedByDate[dateKey].push(item);
    });

    const groups = Object.entries(groupedByDate).map(([dateKey, items]) => {
        const groupedByBottleId: Record<string, {
            totalQuantity: number;
            totalCost: number;
            representative: any;
        }> = {};

        items.forEach(item => {
            const bottleId = item.bottle?.id || item.id_bottle;
            if (!bottleId) return;

            const key = bottleId.toString();
            const quantity = parseInt(item.quantity?.toString() || '0');
            const cost = parseFloat(item.cost?.toString() || '0');

            if (!groupedByBottleId[key]) {
                groupedByBottleId[key] = {
                    totalQuantity: quantity,
                    totalCost: cost,
                    representative: item
                };
            } else {
                groupedByBottleId[key].totalQuantity += quantity;
                groupedByBottleId[key].totalCost += cost;
            }
        });

        const groupItems = Object.entries(groupedByBottleId).map(([bottleId, group]) => ({
            "Bottle ID": bottleId,
            "Name": group.representative.bottle?.name || "N/A",
            "Brand": group.representative.bottle?.brand || "N/A",
            "Category": group.representative.bottle?.category || "N/A",
            "Type": group.representative.bottle?.type || "N/A",
            "Total Quantity": group.totalQuantity,
            "Total Cost": `$${group.totalCost.toFixed(2)}`,
        }));

        const totalQuantity = Object.entries(groupedByBottleId).reduce((sum, [, group]) => sum + group.totalQuantity, 0);
        const totalCost = Object.entries(groupedByBottleId).reduce((sum, [, group]) => sum + group.totalCost, 0);

        return {
            header: dateKey,
            count: items.length,
            total_quantity: totalQuantity,
            total_cost: totalCost,
            items: groupItems
        };
    });

    return { groups };
}
