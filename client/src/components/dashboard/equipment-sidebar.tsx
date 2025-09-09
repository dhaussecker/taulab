import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { X, Clock, Wrench, AlertTriangle, FileText, Camera } from "lucide-react";
import type { EquipmentWithMaintenance } from "@shared/schema";

interface EquipmentSidebarProps {
  equipmentId: string;
  onClose: () => void;
}

export default function EquipmentSidebar({ equipmentId, onClose }: EquipmentSidebarProps) {
  const { data: equipment, isLoading } = useQuery<EquipmentWithMaintenance>({
    queryKey: ["/api/equipment", equipmentId, "details"],
    queryFn: async () => {
      const response = await fetch(`/api/equipment/${equipmentId}`);
      if (!response.ok) throw new Error('Equipment not found');
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="w-1/2 min-w-96 bg-white border-l border-border flex flex-col shadow-lg" data-testid="sidebar-equipment">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-lg font-medium text-gray-600">Loading equipment details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="w-1/2 min-w-96 bg-white border-l border-border flex flex-col shadow-lg" data-testid="sidebar-equipment">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-lg font-medium text-gray-600">Equipment not found</div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-500';
      case 'close-maintenance': return 'bg-red-500';
      case 'near-maintenance': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'operational': return 'Operational';
      case 'close-maintenance': return 'Close to Maintenance';
      case 'near-maintenance': return 'Near Maintenance';
      default: return status;
    }
  };

  const getMaintenanceTypeIcon = (type: string) => {
    switch (type) {
      case 'routine': return <Clock className="w-4 h-4" />;
      case 'repair': return <Wrench className="w-4 h-4" />;
      case 'inspection': return <AlertTriangle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const formatCurrency = (cents: number | null) => {
    if (!cents) return 'N/A';
    return `$${(cents / 100).toFixed(2)}`;
  };

  return (
    <div className="w-1/2 min-w-96 bg-white border-l border-border flex flex-col shadow-lg" data-testid="sidebar-equipment">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold">Equipment Details</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="hover-chartreuse"
          data-testid="button-close-equipment-sidebar"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Equipment Overview */}
        <div className="p-4 space-y-4">
          <div>
            <h4 className="text-lg font-semibold mb-2">{equipment.name}</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600">Location:</span>
                <div>{equipment.location}</div>
              </div>
              <div>
                <span className="font-medium text-gray-600">Hours:</span>
                <div>{equipment.hours.toLocaleString()}</div>
              </div>
              <div>
                <span className="font-medium text-gray-600">Status:</span>
                <div className="flex items-center space-x-2 mt-1">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(equipment.status)}`}></div>
                  <span>{getStatusText(equipment.status)}</span>
                </div>
              </div>
              {equipment.nextMaintenanceDue && (
                <div>
                  <span className="font-medium text-gray-600">Next Maintenance:</span>
                  <div className="text-orange-600 font-medium">
                    {new Date(equipment.nextMaintenanceDue).toLocaleDateString()}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {/* Maintenance History */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold">Maintenance History</h4>
            <Badge variant="secondary" className="text-xs">
              {equipment.maintenanceHistory.length} records
            </Badge>
          </div>

          <div className="space-y-4">
            {equipment.maintenanceHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Wrench className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <div>No maintenance records found</div>
              </div>
            ) : (
              equipment.maintenanceHistory.map((record) => (
                <Card key={record.id} className="border-l-4 border-l-blue-500">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getMaintenanceTypeIcon(record.type)}
                        <CardTitle className="text-sm font-medium capitalize">
                          {record.type}
                        </CardTitle>
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(record.date).toLocaleDateString()}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">Description:</span>
                        <div className="mt-1">{record.description}</div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium text-gray-600">Cost:</span>
                          <div>{formatCurrency(record.cost)}</div>
                        </div>
                        {record.performedBy && (
                          <div>
                            <span className="font-medium text-gray-600">Performed by:</span>
                            <div>{record.performedBy}</div>
                          </div>
                        )}
                      </div>

                      {record.nextMaintenanceDate && (
                        <div>
                          <span className="font-medium text-gray-600">Next Maintenance:</span>
                          <div className="text-orange-600">
                            {new Date(record.nextMaintenanceDate).toLocaleDateString()}
                          </div>
                        </div>
                      )}

                      {record.pictures && Array.isArray(record.pictures) && (record.pictures as string[]).length > 0 && (
                        <div>
                          <span className="font-medium text-gray-600">Pictures:</span>
                          <div className="flex items-center space-x-1 mt-1">
                            <Camera className="w-4 h-4 text-gray-500" />
                            <span className="text-xs">{(record.pictures as string[]).length} photo(s)</span>
                          </div>
                        </div>
                      )}

                      {record.notes && (
                        <div>
                          <span className="font-medium text-gray-600">Notes:</span>
                          <div className="mt-1 text-xs bg-gray-50 p-2 rounded">
                            {record.notes}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}