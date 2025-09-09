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
        <div className="map-container h-96 p-4 relative rounded-lg border border-border">
          {/* Equipment dots */}
          {filteredEquipment.map((eq, index) => {
            const positions = [
              { top: '20%', left: '15%' },
              { top: '35%', left: '60%' },
              { top: '70%', left: '25%' },
              { top: '45%', left: '80%' },
              { top: '55%', left: '40%' },
            ];
            const position = positions[index % positions.length];
            const statusColor = eq.status === 'operational' ? 'bg-green-500' :
                              eq.status === 'close-maintenance' ? 'bg-red-500' :
                              'bg-yellow-500';
            
            return (
              <div
                key={eq.id}
                className={`equipment-dot ${statusColor}`}
                style={{ top: position.top, left: position.left }}
                title={`${eq.name} - ${eq.location}`}
                data-testid={`dot-equipment-${eq.id}`}
              />
            );
          })}

          {/* Job dots */}
          {filteredJobs.map((job, index) => {
            const positions = [
              { top: '30%', left: '20%' },
              { top: '60%', left: '70%' },
              { top: '50%', left: '40%' },
              { top: '25%', left: '65%' },
            ];
            const position = positions[index % positions.length];
            const statusColor = job.status === 'active' ? 'bg-chartreuse' :
                              job.status === 'delayed' ? 'bg-orangeZest' :
                              'bg-gray-400';
            
            return (
              <div
                key={job.id}
                className={`job-dot ${statusColor}`}
                style={{ top: position.top, left: position.left }}
                title={`${job.name} - ${job.location}`}
                data-testid={`dot-job-${job.id}`}
              />
            );
          })}

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-sm border" data-testid="map-legend">
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Operational Equipment</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Equipment Near Maintenance</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-chartreuse rounded-full"></div>
                <span>Active Jobs</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orangeZest rounded-full"></div>
                <span>Delayed Jobs</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
