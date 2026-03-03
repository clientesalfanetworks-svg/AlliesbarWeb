import { Route, Routes } from "react-router-dom";
import "./styles/App.css";
import Signin from "./pages/auth/Signin";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import ProtectedRoute from "./middleware/src/middleware/ProtectedRoute";
import RoleProtectedRoute from "./middleware/src/middleware/RoleProtectedRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import Labels from "./pages/labels/BottleLabels";
import RedirectIfAuthenticated from "./middleware/src/middleware/RedirectIfAuthenticated";
import Events from "./pages/events/Events";
import Users from "./pages/users/Users";
import Analytics from "./pages/analytics/Analytics";
import Exports from "./pages/exports/Exports";
import Settings from "./pages/settings/Settings";
import Stations from "./pages/stations/Stations";
import Inventory from "./pages/inventory/Inventory";
import { Feature, LayeredProviders } from "./context/LayeredProviders";
import Catalog from "./pages/catalog/Catalog";
import QuickCheckout from "./pages/magement/Management";
import LabelsInventory from "./pages/labels/InventoryLabels";
import { useUser } from "@/hooks/useUser";
import Pqr from "./pages/pqrs/Pqr";
import Roles from "./pages/roles/Roles";
import ForgotPassword from "@/pages/auth/ForgotPassword.tsx";
import Client from "./pages/client/Client";
import Suppliers from "./pages/suppliers/Suppliers";
import Supplies from "./pages/supplies/Supplies";
import Cocktail from "./pages/cocktail/Cocktail";
import PointSale from "./pages/point-sale/PointSale";
import Payment from "./pages/payments/Payment";
import TechnicalAssistance from "./pages/assistance/TechnicalAssistance";
import Reactivate from "./pages/reactivate/Reactivate";
import PhysicalInventory from "./pages/inventory/PhysicalInventory";

function App() {
  const { user } = useUser();
  return (
    <>
      <LayeredProviders features={[Feature.PHYSICAL_INVENTORY]}>
        <Routes>
          <Route element={<RedirectIfAuthenticated />}>
            <Route
              path="/"
              element={
                <LayeredProviders
                  features={[Feature.AUTH]}
                  isSuperAdmin={user?.isSuperAdmin}
                >
                  <Signin />
                </LayeredProviders>
              }
            />
            <Route
              path="/forgotPassword"
              element={
                <LayeredProviders features={[Feature.AUTH]}>
                  <ForgotPassword />
                </LayeredProviders>
              }
            />
          </Route>

          <Route path="/payment" element={<Payment />} />
          <Route path="/reactivate-subscription" element={<Reactivate />} />

          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <LayeredProviders
                  features={[Feature.NOTIFICATION]}
                  isSuperAdmin={user?.isSuperAdmin}
                >
                  <Home />
                </LayeredProviders>
              }
            >
            <Route
              path="/profile"
              element={
                <LayeredProviders features={[Feature.USER]}>
                  <Profile />
                </LayeredProviders>
              }
            />
            <Route
              path="/inventory"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "inventory" },
                    { action: "update", resource: "inventory" },
                  ]}
                >
                  <LayeredProviders
                    features={[
                      Feature.INVENTORY,
                      Feature.STATION,
                      Feature.BOTTLES_CLIENT,
                      Feature.SUPPLIERS,
                      Feature.PQR,
                    ]}
                  >
                    <Inventory />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/physical-inventory"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "inventory" },
                    { action: "update", resource: "inventory" },
                  ]}
                >
                  <LayeredProviders
                    features={[
                      Feature.INVENTORY,
                      Feature.STATION,
                      Feature.BOTTLES_CLIENT,
                      Feature.SUPPLIERS,
                      Feature.PQR,
                    ]}
                  >
                    <PhysicalInventory />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <RoleProtectedRoute allowedPermissions={[]}>
                  <LayeredProviders
                    features={[
                      Feature.INVENTORY,
                      Feature.NOTIFICATION,
                      Feature.PQR,
                      Feature.CLIENT,
                      Feature.CATALOG,
                    ]}
                  >
                    <Dashboard />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/catalog"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "bottle" },
                    { action: "create", resource: "bottle" },
                    { action: "update", resource: "bottle" },
                    { action: "delete", resource: "bottle" },
                  ]}
                >
                  <LayeredProviders features={[Feature.CATALOG]}>
                    <Catalog />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/supplies"
              element={
                <LayeredProviders features={[Feature.SUPPLIES]}>
                  <Supplies />
                </LayeredProviders>
              }
            />

            <Route
              path="/cocktail"
              element={
                <LayeredProviders
                  features={[
                    Feature.COCKTAIL,
                    Feature.SUPPLIES,
                    Feature.BOTTLES_CLIENT,
                  ]}
                >
                  <Cocktail />
                </LayeredProviders>
              }
            />

            <Route
              path="/sales"
              element={
                <LayeredProviders
                  features={[
                    Feature.COCKTAIL,
                    Feature.POINT_SALE,
                    Feature.BOTTLES_CLIENT,
                    Feature.STATION,
                    Feature.INVENTORY,
                    Feature.SUPPLIES,
                  ]}
                >
                  <PointSale />
                </LayeredProviders>
              }
            />

            <Route
              path="/checkout"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "checkout", resource: "inventory" },
                    { action: "checkin", resource: "inventory" },
                    { action: "broken", resource: "inventory" },
                    { action: "courtesy", resource: "inventory" },
                  ]}
                >
                  <LayeredProviders
                    features={[
                      Feature.INVENTORY,
                      Feature.SENSOR,
                      Feature.STATION,
                    ]}
                  >
                    <QuickCheckout />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/assistance"
              element={
                <LayeredProviders features={[Feature.CLIENT]}>
                  <TechnicalAssistance />
                </LayeredProviders>
              }
            />

            <Route
              path="/client"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "client" },
                    { action: "create", resource: "client" },
                    { action: "update", resource: "client" },
                    { action: "delete", resource: "client" },
                  ]}
                >
                  <LayeredProviders features={[Feature.CLIENT]}>
                    <Client />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/pqr"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "pqr" },
                    { action: "create", resource: "pqr" },
                    { action: "update", resource: "pqr" },
                    { action: "delete", resource: "pqr" },
                  ]}
                >
                  <LayeredProviders
                    features={[Feature.PQR, Feature.CATALOG]}
                    isSuperAdmin={user?.isSuperAdmin}
                  >
                    <Pqr />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/labels"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "bottle" },
                    { action: "create", resource: "bottle" },
                    { action: "update", resource: "bottle" },
                    { action: "delete", resource: "bottle" },
                  ]}
                >
                  <LayeredProviders
                    features={[Feature.BOTTLES_CLIENT, Feature.PQR]}
                  >
                    <Labels />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/labels/inventory"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "inventory" },
                    { action: "create", resource: "inventory" },
                    { action: "update", resource: "inventory" },
                    { action: "delete", resource: "inventory" },
                  ]}
                >
                  <LayeredProviders features={[Feature.INVENTORY]}>
                    <LabelsInventory />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/events"
              element={
                <RoleProtectedRoute allowedPermissions={[]}>
                  <LayeredProviders features={[Feature.EVENT]}>
                    <Events />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/suppliers"
              element={
                <RoleProtectedRoute allowedPermissions={[]}>
                  <LayeredProviders features={[Feature.SUPPLIERS]}>
                    <Suppliers />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "user" },
                    { action: "create", resource: "user" },
                    { action: "update", resource: "user" },
                    { action: "delete", resource: "user" },
                  ]}
                >
                  <LayeredProviders features={[Feature.USER, Feature.ROLE]}>
                    <Users />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/roles"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "role" },
                    { action: "create", resource: "role" },
                    { action: "update", resource: "role" },
                    { action: "delete", resource: "role" },
                  ]}
                >
                  <LayeredProviders features={[Feature.ROLE]}>
                    <Roles />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "analytics" },
                    { action: "create", resource: "analytics" },
                    { action: "update", resource: "analytics" },
                    { action: "delete", resource: "analytics" },
                  ]}
                >
                  <Analytics />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/exports"
              element={
                <RoleProtectedRoute
                  allowedPermissions={
                    [
                      // { action: 'read', resource: 'exports' },
                      // { action: 'create', resource: 'exports' },
                      // { action: 'update', resource: 'exports' },
                      // { action: 'delete', resource: 'exports' },
                    ]
                  }
                >
                  <LayeredProviders
                    features={[
                      Feature.INVENTORY,
                      Feature.CLIENT,
                      Feature.CATALOG,
                      Feature.PQR,
                      Feature.POINT_SALE,
                      Feature.STATION,
                      Feature.EVENT,
                    ]}
                  >
                    <Exports />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/stations"
              element={
                <RoleProtectedRoute
                  allowedPermissions={[
                    { action: "read", resource: "station" },
                    { action: "create", resource: "station" },
                    { action: "update", resource: "station" },
                    { action: "delete", resource: "station" },
                  ]}
                >
                  <LayeredProviders features={[Feature.STATION]}>
                    <Stations />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <RoleProtectedRoute allowedPermissions={[]}>
                  <LayeredProviders features={[Feature.CONFIGURATION]}>
                    <Settings />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
          </Route>
        </Route>
      </Routes>
      </LayeredProviders>
    </>
  );
}

export default App;
