import { useUser } from "../context/UserContext";
import AdminConsolePage from "./AdminConsolePage";
import ArtistAnalyticsPage from "./ArtistAnalyticsPage";
import OverviewPage from "./OverviewPage";

export default function RoleDashboardPage() {
  const { currentUser } = useUser();

  if (currentUser?.is_admin) {
    return <AdminConsolePage />;
  }
  if (currentUser?.is_verified) {
    return <ArtistAnalyticsPage />;
  }
  return <OverviewPage />;
}
