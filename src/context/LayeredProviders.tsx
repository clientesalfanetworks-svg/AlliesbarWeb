import type { ReactNode } from "react";
import { BottlesProvider } from "./BottlesContext";
import { UserProvider } from "./UserContext";
import { SensorProvider } from "./SensorContext";
import { NotificationProvider } from "./NotificationContext";
import { AuthProvider } from "./AuthContext";
import { BottleLabelProvider } from "./BottleLabelContext";
import { BottlesCatalogProvider } from "./BottlesCatalogProvider";
import { InventoriesProvider } from "./InventoryContext";
import { StationProvider } from "./StationContext";
import { InventoryLabelProvider } from "./InventoryLabelContext";
import { UserRole } from "@/core/models/user";
import { BottleClientProvider } from "./BottleClientContext";
import { PqrProvider } from "./PqrContext";

export enum Feature {
  BOTTLES = "bottles",
  SENSOR = "sensor",
  USER = "user",
  NOTIFICATION = "notification",
  AUTH = "auth",
  BOTTLES_LABEL = "bottles_label",
  INVENTORY_LABEL = "inventory_label",
  CATALOG = "catalog",
  INVENTORY = "inventories",
  STATION = "station",
  BOTTLES_CLIENT = "bottles_client",
  PQR = "pqr",
}

type FeatureType = Feature;

interface LayeredProvidersProps {
  children: ReactNode;
  features: FeatureType[];
  userRole?: string;
}

export function LayeredProviders({
  children,
  features,
  userRole,
}: LayeredProvidersProps) {
  let filteredFeatures = features;
  if (userRole === UserRole.UNIVERSAL_SUPER_ADMIN) {
    filteredFeatures = features.filter((f) => f !== Feature.NOTIFICATION);
  }
  // Start with the children
  let content = children;

  // Envuelve el contenido en los providers necesarios (en orden inverso)
  for (let i = filteredFeatures.length - 1; i >= 0; i--) {
    const feature = filteredFeatures[i];

    switch (feature) {
      case Feature.BOTTLES:
        content = <BottlesProvider>{content}</BottlesProvider>;
        break;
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
      case Feature.BOTTLES_LABEL:
        content = <BottleLabelProvider>{content}</BottleLabelProvider>;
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
      case Feature.STATION:
        content = <StationProvider>{content}</StationProvider>;
        break;
      default:
        console.error(`¡Feature desconocida: ${feature}!`);
        break;
    }
  }

  return <>{content}</>;
}
