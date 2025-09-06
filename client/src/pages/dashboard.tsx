import { useState } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import MapView from "@/components/dashboard/map-view";
import EquipmentTable from "@/components/dashboard/equipment-table";
import JobsTable from "@/components/dashboard/jobs-table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'map' | 'equipment' | 'jobs'>('jobs');
  const [searchQuery, setSearchQuery] = useState('');

  const renderContent = () => {
    switch (activeTab) {
      case 'map':
        return <MapView searchQuery={searchQuery} />;
      case 'equipment':
        return <EquipmentTable searchQuery={searchQuery} />;
      case 'jobs':
        return <JobsTable searchQuery={searchQuery} />;
      default:
        return <JobsTable searchQuery={searchQuery} />;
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
    </div>
  );
}
