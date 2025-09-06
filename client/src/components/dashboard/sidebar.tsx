import { cn } from "@/lib/utils";
import Logo from "@/components/logo";

interface SidebarProps {
  activeTab: 'map' | 'equipment' | 'jobs';
  onTabChange: (tab: 'map' | 'equipment' | 'jobs') => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const tabs = [
    { id: 'map' as const, label: 'Map' },
    { id: 'equipment' as const, label: 'Equipment' },
    { id: 'jobs' as const, label: 'Jobs' },
  ];

  return (
    <div className="w-64 bg-deepIndigo text-white flex flex-col" data-testid="sidebar">
      {/* Logo Section */}
      <div className="p-6 border-b border-blue-700/30">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-deepIndigo">
            <Logo className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold" data-testid="text-logo">TAUlab</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 font-medium",
                activeTab === tab.id
                  ? "tab-active"
                  : "hover-chartreuse"
              )}
              data-testid={`button-tab-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
