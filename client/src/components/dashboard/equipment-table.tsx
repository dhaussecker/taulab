import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, Eye, Download } from "lucide-react";
import type { Equipment } from "@shared/schema";
import { cn } from "@/lib/utils";

interface EquipmentTableProps {
  searchQuery: string;
}

export default function EquipmentTable({ searchQuery }: EquipmentTableProps) {
  const { data: equipment = [], isLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const filteredEquipment = equipment.filter(eq => 
    searchQuery === '' || 
    eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    eq.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    eq.status.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    // Sort by status priority: close-maintenance (red) > near-maintenance (yellow) > operational
    const statusPriority = {
      'close-maintenance': 0,
      'near-maintenance': 1,
      'operational': 2
    };
    return statusPriority[a.status as keyof typeof statusPriority] - statusPriority[b.status as keyof typeof statusPriority];
  });

  const handleExport = async () => {
    try {
      const response = await fetch('/api/equipment/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'equipment.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export equipment:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      'operational': { className: 'bg-green-100 text-green-800 hover:bg-green-100', label: 'Operational' },
      'close-maintenance': { className: 'bg-red-100 text-red-800 hover:bg-red-100', label: 'Close to maintenance' },
      'near-maintenance': { className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100', label: 'Near maintenance' },
    };
    
    const variant = variants[status as keyof typeof variants] || variants.operational;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getRowClassName = (status: string) => {
    return cn(
      "table-row",
      {
        'status-close-maintenance': status === 'close-maintenance',
        'status-near-maintenance': status === 'near-maintenance',
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="loading-equipment">
        <div className="text-muted-foreground">Loading equipment...</div>
      </div>
    );
  }

  return (
    <Card data-testid="card-equipment">
      {/* Table Header */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
        <CardTitle>Equipment</CardTitle>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-sort">
            <ArrowUpDown className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-view-fields">
            <Eye className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="hover-chartreuse" onClick={handleExport} data-testid="button-export">
            <Download className="w-5 h-5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <Table className="professional-table">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Hours</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEquipment.map((eq) => (
                <TableRow 
                  key={eq.id} 
                  className={getRowClassName(eq.status)}
                  data-testid={`row-equipment-${eq.id}`}
                >
                  <TableCell className="font-medium" data-testid={`text-equipment-name-${eq.id}`}>
                    {eq.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground" data-testid={`text-equipment-location-${eq.id}`}>
                    {eq.location}
                  </TableCell>
                  <TableCell data-testid={`status-equipment-${eq.id}`}>
                    {getStatusBadge(eq.status)}
                  </TableCell>
                  <TableCell className="text-muted-foreground" data-testid={`text-equipment-hours-${eq.id}`}>
                    {eq.hours.toLocaleString()} hrs
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
