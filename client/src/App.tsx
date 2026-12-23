import { BrowserRouter, Routes, Route } from "react-router-dom";
import { UserProvider } from "./context/UserContext";
import Layout from "./components/Layout";
import GlobalLoadingOverlay from "./components/GlobalLoadingOverlay";
import RoleDashboardPage from "./pages/RoleDashboardPage";
import ExploreLiveriesPage from "./pages/ExploreLiveriesPage";
import MyLiveriesPage from "./pages/MyLiveriesPage";
import CreateLiveryPage from "./pages/CreateLiveryPage";
import EditLiveryPage from "./pages/EditLiveryPage";
import ArtistAnalyticsPage from "./pages/ArtistAnalyticsPage";
import OffersPage from "./pages/OffersPage";
import CommissionDetailsPage from "./pages/CommissionDetailsPage";
import RequestCommissionPage from "./pages/RequestCommissionPage";
import TransactionHistoryPage from "./pages/TransactionHistoryPage";
import ProfileSettingsPage from "./pages/ProfileSettingsPage";
import AdminConsolePage from "./pages/AdminConsolePage";
import LiveryDetailsPage from "./pages/LiveryDetailsPage";
import AircraftCatalogPage from "./pages/AircraftCatalogPage";
import AircraftDetailsPage from "./pages/AircraftDetailsPage";
import ArtistsPage from "./pages/ArtistsPage";
import ArtistProfilePage from "./pages/ArtistProfilePage";
import CommissionsPage from "./pages/CommissionsPage";
import OrdersPage from "./pages/OrdersPage";
import WalletPage from "./pages/WalletPage";

export default function App() {
  return (
    <UserProvider>
      <GlobalLoadingOverlay />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<RoleDashboardPage />} />
            <Route path="/explore" element={<ExploreLiveriesPage />} />
            <Route path="/my-liveries" element={<MyLiveriesPage />} />
            <Route path="/liveries/new" element={<CreateLiveryPage />} />
            <Route path="/liveries/:id/edit" element={<EditLiveryPage />} />
            <Route path="/analytics" element={<ArtistAnalyticsPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/commissions/new" element={<RequestCommissionPage />} />
            <Route path="/commissions/:id" element={<CommissionDetailsPage />} />
            <Route path="/transactions" element={<TransactionHistoryPage />} />
            <Route path="/settings" element={<ProfileSettingsPage />} />
            <Route path="/admin" element={<AdminConsolePage />} />
            <Route path="/liveries/:id" element={<LiveryDetailsPage />} />
            <Route path="/aircraft" element={<AircraftCatalogPage />} />
            <Route path="/aircraft/:id" element={<AircraftDetailsPage />} />
            <Route path="/artists" element={<ArtistsPage />} />
            <Route path="/artists/:id" element={<ArtistProfilePage />} />
            <Route path="/commissions" element={<CommissionsPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="*" element={<RoleDashboardPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}
