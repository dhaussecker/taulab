import { useState } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import MapView from "@/components/dashboard/map-view";
import EquipmentTable from "@/components/dashboard/equipment-table";
import JobsTable from "@/components/dashboard/jobs-table";
import JobReport from "@/components/dashboard/job-report";
import EquipmentSidebar from "@/components/dashboard/equipment-sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'map' | 'equipment' | 'jobs'>('jobs');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarJobId, setSidebarJobId] = useState<string | null>(null);
  const [sidebarEquipmentId, setSidebarEquipmentId] = useState<string | null>(null);

  const renderContent = () => {
    switch (activeTab) {
      case 'map':
        return <MapView searchQuery={searchQuery} />;
      case 'equipment':
        return <EquipmentTable searchQuery={searchQuery} onViewEquipment={setSidebarEquipmentId} />;
      case 'jobs':
        return <JobsTable searchQuery={searchQuery} onViewReport={setSidebarJobId} />;
      default:
        return <JobsTable searchQuery={searchQuery} onViewReport={setSidebarJobId} />;
    }
  };

  return (
    <div className="flex h-screen" data-testid="dashboard-main">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Search Bar */}
        <div className="p-6 border-b border-border bg-white">
          <div className="relative max-w-md">
            <Input
              type="text"
              placeholder="Search job or equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white focus:ring-chartreuse focus:border-transparent"
              data-testid="input-search"
            />
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {renderContent()}
        </div>
      </div>

      {/* Job Report Sidebar */}
      {sidebarJobId && (
        <div className="w-1/2 min-w-96 bg-white border-l border-border flex flex-col shadow-lg" data-testid="sidebar-job-report">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">Job Report</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarJobId(null)}
              data-testid="button-close-sidebar"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto">
            <JobReport jobId={sidebarJobId} />
          </div>
        </div>
      )}

      {/* Equipment Sidebar */}
      {sidebarEquipmentId && (
        <EquipmentSidebar 
          equipmentId={sidebarEquipmentId} 
          onClose={() => setSidebarEquipmentId(null)} 
        />
      )}
    </div>
  );
}
