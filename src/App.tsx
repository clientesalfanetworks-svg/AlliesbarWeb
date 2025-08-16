import { Route, Routes } from "react-router-dom";
import "./styles/App.css";
import Signin from "./pages/auth/Signin";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import ProtectedRoute from "./middleware/src/middleware/ProtectedRoute";
import RoleProtectedRoute, {
  UserRole,
} from "./middleware/src/middleware/RoleProtectedRoute";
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

function App() {
  const { user } = useUser();
  const userRole = user?.role;

  return (
    <>
        <Routes>
          <Route element={<RedirectIfAuthenticated />}>
            <Route
              path="/"
              element={
                <LayeredProviders features={[Feature.AUTH]} userRole={userRole}>
                  <Signin />
                </LayeredProviders>
              }
            />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <LayeredProviders
                  features={[Feature.NOTIFICATION]}
                  userRole={userRole}
                >
                  <Home />
                </LayeredProviders>
              }
            >
              {/* <Route
                path="/bottle-reading"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.USER,
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders features={[Feature.SENSOR]}>
                      <Sensor />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              /> */}
              <Route
                path="/profile"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.USER,
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders features={[Feature.USER]}>
                      <Profile />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/inventory"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.USER,
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders
                      features={[
                        Feature.BOTTLES,
                        Feature.INVENTORY,
                        Feature.STATION,
                        Feature.INVENTORY_LABEL,
                      ]}
                    >
                      <Inventory />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.USER,
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders features={[Feature.INVENTORY, Feature.NOTIFICATION]}>
                      <Dashboard />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/catalog"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[UserRole.UNIVERSAL_SUPER_ADMIN]}
                  >
                    <LayeredProviders features={[Feature.CATALOG]}>
                      <Catalog />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/checkout"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[UserRole.USER, UserRole.SUPER_ADMIN]}
                  >
                    <LayeredProviders
                      features={[Feature.INVENTORY, Feature.SENSOR]}
                    >
                      <QuickCheckout onClose={() => {}} onSuccess={() => {}} />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/pqr"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[UserRole.UNIVERSAL_SUPER_ADMIN]}
                  >
                    <LayeredProviders
                      features={[Feature.PQR, Feature.CATALOG]}
                      userRole={userRole}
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
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders
                      features={[
                        Feature.BOTTLES_LABEL,
                        Feature.BOTTLES,
                        Feature.BOTTLES_CLIENT,
                        Feature.PQR,
                      ]}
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
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders
                      features={[Feature.INVENTORY_LABEL, Feature.INVENTORY]}
                    >
                      <LabelsInventory />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/events"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <Events />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <LayeredProviders features={[Feature.USER]}>
                      <Users />
                    </LayeredProviders>
                  </RoleProtectedRoute>
                }
              />
               <Route
              path="/roles"
              element={
                <RoleProtectedRoute
                  allowedRoles={[
                    UserRole.SUPER_ADMIN,
                    UserRole.UNIVERSAL_SUPER_ADMIN,
                  ]}
                >
                  <LayeredProviders features={[]}>
                    <Roles />
                  </LayeredProviders>
                </RoleProtectedRoute>
              }
            />
              <Route
                path="/analytics"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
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
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
                    ]}
                  >
                    <Exports />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/stations"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[
                      UserRole.SUPER_ADMIN,
                      UserRole.UNIVERSAL_SUPER_ADMIN,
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
                  <RoleProtectedRoute
                    allowedRoles={[UserRole.UNIVERSAL_SUPER_ADMIN]}
                  >
                    <Settings />
                  </RoleProtectedRoute>
                }
              />
            </Route>
          </Route>
        </Routes>
    </>
  );
}

export default App;
