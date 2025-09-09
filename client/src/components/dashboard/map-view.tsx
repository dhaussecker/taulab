import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Equipment, Job } from "@shared/schema";

interface MapViewProps {
  searchQuery: string;
}

export default function MapView({ searchQuery }: MapViewProps) {
  const { data: equipment = [], isLoading: equipmentLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const filteredEquipment = equipment.filter(eq => 
    searchQuery === '' || 
    eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    eq.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredJobs = jobs.filter(job => 
    searchQuery === '' ||
    job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (equipmentLoading || jobsLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="loading-map">
        <div className="text-muted-foreground">Loading map...</div>
      </div>
    );
  }

  return (
    <Card data-testid="card-map">
      <CardHeader>
        <CardTitle>Equipment & Job Locations</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-96 rounded-lg border border-border overflow-hidden bg-gray-50 relative">
          {/* Interactive Map Placeholder - will implement with working Leaflet soon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-lg font-medium text-gray-600 mb-2">Interactive Map</div>
              <div className="text-sm text-gray-500">
                Showing {filteredEquipment.length} equipment items and {filteredJobs.length} jobs
              </div>
            </div>
          </div>
          
          {/* Equipment and Job previews */}
          <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-sm border max-w-xs" data-testid="map-summary">
            <div className="space-y-2 text-sm">
              <div className="font-medium">Locations Overview:</div>
              {filteredEquipment.slice(0, 3).map((eq) => (
                <div key={eq.id} className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    eq.status === 'operational' ? 'bg-green-500' :
                    eq.status === 'close-maintenance' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="truncate">{eq.name}</span>
                </div>
              ))}
              {filteredJobs.slice(0, 2).map((job) => (
                <div key={job.id} className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    job.status === 'active' ? 'bg-green-500' :
                    job.status === 'delayed' ? 'bg-orange-500' : 'bg-gray-500'
                  }`}></div>
                  <span className="truncate">{job.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
