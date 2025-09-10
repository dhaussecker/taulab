import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { Equipment, Job } from "@shared/schema";

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for different types
const createEquipmentIcon = (status: string) => {
  const color = status === 'operational' ? 'green' : 
               status === 'close-maintenance' ? 'red' : 'orange';
  
  return new L.DivIcon({
    html: `<div style="background-color: ${color}; border: 2px solid white; border-radius: 50%; width: 20px; height: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    className: 'custom-equipment-marker',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const createJobIcon = (status: string) => {
  const color = status === 'active' ? '#E5F45D' : 
               status === 'delayed' ? '#DC6F3D' : '#gray';
  
  return new L.DivIcon({
    html: `<div style="background-color: ${color}; border: 2px solid white; border-radius: 4px; width: 16px; height: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    className: 'custom-job-marker',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
};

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

  // Mock coordinates for Saskatoon area (in real app, this would come from the database)
  const getCoordinates = (index: number, type: 'equipment' | 'job') => {
    const baseCoords = [
      [52.1332, -106.6700], // Saskatoon downtown
      [52.1579, -106.6702], // North Industrial
      [52.1178, -106.6297], // East Industrial
      [52.1089, -106.7234], // South Industrial
      [52.1456, -106.6234], // Sutherland Industrial
      [52.0987, -106.6456], // Blairmore
      [52.1567, -106.7123], // Silverwood Heights
    ];
    const coords = baseCoords[index % baseCoords.length];
    // Add small random offset to spread them out
    const offset = type === 'equipment' ? 0.003 : -0.003;
    return [coords[0] + (offset * (Math.random() - 0.5)), coords[1] + (offset * (Math.random() - 0.5))] as [number, number];
  };

  return (
    <div className="h-full flex flex-col" data-testid="card-map">
      <div className="mb-4">
        <h2 className="text-2xl font-bold">Equipment & Job Locations</h2>
      </div>
      
      <div className="flex-1 rounded-lg border border-border overflow-hidden min-h-[calc(100vh-200px)] relative">
        <MapContainer
          center={[52.1332, -106.6700]}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
          data-testid="leaflet-map"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Equipment markers */}
          {filteredEquipment.map((eq, index) => (
            <Marker
              key={eq.id}
              position={getCoordinates(index, 'equipment')}
              icon={createEquipmentIcon(eq.status)}
              data-testid={`marker-equipment-${eq.id}`}
            >
              <Popup>
                <div className="p-2">
                  <h4 className="font-semibold">{eq.name}</h4>
                  <p className="text-sm text-gray-600">{eq.location}</p>
                  <p className="text-sm">
                    <span className="font-medium">Status:</span> {eq.status}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Hours:</span> {eq.hours.toLocaleString()}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Job markers */}
          {filteredJobs.map((job, index) => (
            <Marker
              key={job.id}
              position={getCoordinates(index, 'job')}
              icon={createJobIcon(job.status)}
              data-testid={`marker-job-${job.id}`}
            >
              <Popup>
                <div className="p-2">
                  <h4 className="font-semibold">{job.name}</h4>
                  <p className="text-sm text-gray-600">{job.location}</p>
                  <p className="text-sm">
                    <span className="font-medium">Status:</span> {job.status}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Total Hours:</span> {job.totalHours}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        {/* Legend Overlay */}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg border border-border p-3 shadow-lg z-[1000]" data-testid="map-legend">
          <h3 className="text-sm font-semibold mb-2">Legend</h3>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-gray-700">Equipment</div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-green-500 border border-white shadow-sm"></div>
              <span>Operational</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-orange-500 border border-white shadow-sm"></div>
              <span>Maintenance</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-red-500 border border-white shadow-sm"></div>
              <span>Close Maintenance</span>
            </div>
            
            <div className="text-xs font-medium text-gray-700 mt-2">Jobs</div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded bg-[#E5F45D] border border-white shadow-sm"></div>
              <span>Active</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded bg-[#DC6F3D] border border-white shadow-sm"></div>
              <span>Delayed</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded bg-gray-400 border border-white shadow-sm"></div>
              <span>Complete</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
