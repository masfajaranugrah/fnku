
import Welcome from "@/components/Dashboard/Welcome";
import DashboardStats from "@/components/Dashboard/DashboardStats";
import KpiRealtime from "@/components/Kpi/KpiRealtime";
import RecentActivity from "@/components/Dashboard/RecentActivity";
import QuickActions from "@/components/Dashboard/QuickActions";

export default function Page() {
  return (
    <>
      <Welcome />

      {/* Stats Cards */}
      <DashboardStats />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* KPI Chart - Takes 2 columns */}
        <div className="lg:col-span-2">
          <KpiRealtime />
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActions />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6">
        <RecentActivity />
      </div>
    </>
  );
}

