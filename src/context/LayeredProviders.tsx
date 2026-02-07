import type { ReactNode } from "react";
import { UserProvider } from "./UserContext";
import { SensorProvider } from "./SensorContext";
import { NotificationProvider } from "./NotificationContext";
import { AuthProvider } from "./AuthContext";
import { BottlesCatalogProvider } from "./BottlesCatalogProvider";
import { InventoriesProvider } from "./InventoryContext";
import { StationProvider } from "./StationContext";
import { InventoryLabelProvider } from "./InventoryLabelContext";
import { BottleClientProvider } from "./BottleClientContext";
import { PqrProvider } from "./PqrContext";
import { RolesProvider } from "./RoleContext";
import { ClientProvider } from "./ClientContext";
import { EventsProvider } from "./EventContext";
import { ConfigurationProvider } from "./ConfigurationContext";
import { SuppliersProvider } from "./SupplierContext";
import { SuppliesProvider } from "./SuppliesContext";
import { CocktailProvider } from "./CocktailContext";
import { PointSaleProvider } from "./PointSaleContext";
import { PhysicalInventoryProvider } from "./PhysicalInventoryContext";

export enum Feature {
  SENSOR = "sensor",
  USER = "user",
  NOTIFICATION = "notification",
  AUTH = "auth",
  INVENTORY_LABEL = "inventory_label",
  CATALOG = "catalog",
  INVENTORY = "inventories",
  STATION = "station",
  BOTTLES_CLIENT = "bottles_client",
  PQR = "pqr",
  ROLE = "role",
  CLIENT = "client",
  EVENT = "event",
  CONFIGURATION = "configuration",
  SUPPLIERS = "suppliers",
  SUPPLIES = "supplies",
  COCKTAIL = "cocktail",
  POINT_SALE = "point_sale",
  PHYSICAL_INVENTORY = "physical_inventory",
}

type FeatureType = Feature;

interface LayeredProvidersProps {
  children: ReactNode;
  features: FeatureType[];
  isSuperAdmin?: boolean;
}

export function LayeredProviders({
  children,
  features,
  isSuperAdmin = false,
}: LayeredProvidersProps) {
  let filteredFeatures = features;

  if (isSuperAdmin) {
    filteredFeatures = features.filter((f) => f !== Feature.NOTIFICATION);
  }
  // Start with the children
  let content = children;

  // Envuelve el contenido en los providers necesarios (en orden inverso)
  for (let i = filteredFeatures.length - 1; i >= 0; i--) {
    const feature = filteredFeatures[i];

    switch (feature) {
      case Feature.SENSOR:
        content = <SensorProvider>{content}</SensorProvider>;
        break;
      case Feature.USER:
        content = <UserProvider>{content}</UserProvider>;
        break;
      case Feature.AUTH:
        content = <AuthProvider>{content}</AuthProvider>;
        break;
      case Feature.PQR:
        content = <PqrProvider>{content}</PqrProvider>;
        break;
      case Feature.NOTIFICATION:
        content = <NotificationProvider>{content}</NotificationProvider>;
        break;
      case Feature.BOTTLES_CLIENT:
        content = <BottleClientProvider>{content}</BottleClientProvider>;
        break;
      case Feature.INVENTORY_LABEL:
        content = <InventoryLabelProvider>{content}</InventoryLabelProvider>;
        break;
      case Feature.CATALOG:
        content = <BottlesCatalogProvider>{content}</BottlesCatalogProvider>;
        break;
      case Feature.INVENTORY:
        content = <InventoriesProvider>{content}</InventoriesProvider>;
        break;
      case Feature.EVENT:
        content = <EventsProvider>{content}</EventsProvider>;
        break;
      case Feature.SUPPLIES:
        content = <SuppliesProvider>{content}</SuppliesProvider>;
        break;
      case Feature.COCKTAIL:
        content = <CocktailProvider>{content}</CocktailProvider>;
        break;
      case Feature.STATION:
        content = <StationProvider>{content}</StationProvider>;
        break;
      case Feature.CLIENT:
        content = <ClientProvider>{content}</ClientProvider>;
        break;
      case Feature.ROLE:
        content = <RolesProvider>{content}</RolesProvider>;
        break;
      case Feature.CONFIGURATION:
        content = <ConfigurationProvider>{content}</ConfigurationProvider>;
        break;
      case Feature.SUPPLIERS:
        content = <SuppliersProvider>{content}</SuppliersProvider>;
        break;
      case Feature.POINT_SALE:
        content = <PointSaleProvider>{content}</PointSaleProvider>;
        break;
      case Feature.PHYSICAL_INVENTORY:
        content = <PhysicalInventoryProvider>{content}</PhysicalInventoryProvider>;
        break;
      default:
        console.error(`¡Feature desconocida: ${feature}!`);
        break;
    }
  }

  return <>{content}</>;
}
