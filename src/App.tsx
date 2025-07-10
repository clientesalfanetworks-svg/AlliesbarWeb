import { Route, Routes } from "react-router-dom";
import "./styles/App.css";
import Sensor from "./pages/sensor/Sensor";
import Signin from "./pages/auth/Signin";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import ProtectedRoute from "./middleware/src/middleware/ProtectedRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import Labels from "./pages/labels/Labels";
import RedirectIfAuthenticated from "./middleware/src/middleware/RedirectIfAuthenticated";
import Events from "./pages/events/Events";
import Users from "./pages/users/Users";
import Analytics from "./pages/analytics/Analytics";
import Exports from "./pages/exports/Exports";
import Settings from "./pages/settings/Settings";
import Stations from "./pages/stations/Stations";
import Inventory from "./pages/inventory/Inventory";
import { Feature, LayeredProviders } from "./context/LayeredProviders";

function App() {
  return (
    <>
      <Routes>
        <Route element={<RedirectIfAuthenticated />}>
          <Route
            path=""
            element={
              <LayeredProviders features={[Feature.AUTH]}>
                <Signin />
              </LayeredProviders>
            }
          />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <LayeredProviders features={[Feature.NOTIFICATION]}>
                <Home />
              </LayeredProviders>
            }
          >
            <Route
              path="/bottle-reading"
              element={
                <LayeredProviders features={[Feature.SENSOR]}>
                  <Sensor />
                </LayeredProviders>
              }
            />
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
                <LayeredProviders features={[Feature.BOTTLES]}>
                  <Inventory />
                </LayeredProviders>
              }
            />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/labels"
              element={
                <LayeredProviders features={[Feature.BOTTLES_LABEL]}>
                  <Labels />
                </LayeredProviders>
              }
            />
            <Route path="/events" element={<Events />} />
            <Route
              path="/users"
              element={
                <LayeredProviders features={[Feature.USER]}>
                  <Users />
                </LayeredProviders>
              }
            />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/exports" element={<Exports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/stations" element={<Stations />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
