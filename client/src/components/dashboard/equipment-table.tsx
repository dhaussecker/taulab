import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, Eye, Download, Plus } from "lucide-react";
import type { Equipment } from "@shared/schema";
import { cn } from "@/lib/utils";
import { queryClient } from "@/lib/queryClient";

interface EquipmentTableProps {
  searchQuery: string;
  onViewEquipment?: (equipmentId: string) => void;
}

export default function EquipmentTable({ searchQuery, onViewEquipment }: EquipmentTableProps) {
  const [sortBy, setSortBy] = useState<'name' | 'location' | 'status' | 'hours'>('status');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    name: true,
    location: true,
    status: true,
    hours: true,
  });

  const [newEquipment, setNewEquipment] = useState({
    name: '',
    location: '',
    status: 'operational' as const,
    hours: 0
  });

  const { data: equipment = [], isLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const filteredEquipment = equipment.filter(eq => 
    searchQuery === '' || 
    eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    eq.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    eq.status.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'location':
        comparison = a.location.localeCompare(b.location);
        break;
      case 'status':
        // Default status priority: close-maintenance > near-maintenance > operational
        const statusPriority = {
          'close-maintenance': 0,
          'near-maintenance': 1,
          'operational': 2
        };
        comparison = statusPriority[a.status as keyof typeof statusPriority] - statusPriority[b.status as keyof typeof statusPriority];
        break;
      case 'hours':
        comparison = a.hours - b.hours;
        break;
      default:
        comparison = 0;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const addEquipmentMutation = useMutation({
    mutationFn: async (equipmentData: typeof newEquipment) => {
      const response = await fetch('/api/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(equipmentData),
      });
      if (!response.ok) throw new Error('Failed to add equipment');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/equipment'] });
      setIsAddDialogOpen(false);
      setNewEquipment({
        name: '',
        location: '',
        status: 'operational',
        hours: 0
      });
    },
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
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80" data-testid="button-add-equipment">
                <Plus className="w-4 h-4 mr-2" />
                Add Equipment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Equipment</DialogTitle>
                <DialogDescription>
                  Register new equipment for tracking and maintenance.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="equipment-name" className="text-right">Name</Label>
                  <Input
                    id="equipment-name"
                    value={newEquipment.name}
                    onChange={(e) => setNewEquipment(prev => ({ ...prev, name: e.target.value }))}
                    className="col-span-3"
                    placeholder="Equipment name"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="equipment-location" className="text-right">Location</Label>
                  <Input
                    id="equipment-location"
                    value={newEquipment.location}
                    onChange={(e) => setNewEquipment(prev => ({ ...prev, location: e.target.value }))}
                    className="col-span-3"
                    placeholder="Equipment location"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="equipment-status" className="text-right">Status</Label>
                  <Select value={newEquipment.status} onValueChange={(value: any) => setNewEquipment(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operational">Operational</SelectItem>
                      <SelectItem value="near-maintenance">Near Maintenance</SelectItem>
                      <SelectItem value="close-maintenance">Close to Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="equipment-hours" className="text-right">Hours</Label>
                  <Input
                    id="equipment-hours"
                    type="number"
                    value={newEquipment.hours}
                    onChange={(e) => setNewEquipment(prev => ({ ...prev, hours: Number(e.target.value) }))}
                    className="col-span-3"
                    placeholder="0"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={() => addEquipmentMutation.mutate(newEquipment)}
                  disabled={addEquipmentMutation.isPending || !newEquipment.name || !newEquipment.location}
                  className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80"
                >
                  {addEquipmentMutation.isPending ? 'Adding...' : 'Add Equipment'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-sort">
                <ArrowUpDown className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <div className="px-2 py-1.5 text-sm font-medium">Sort by:</div>
              <DropdownMenuRadioGroup value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="location">Location</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="status">Status (Priority)</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="hours">Hours</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <div className="px-2 py-1.5 text-sm font-medium">Order:</div>
              <DropdownMenuRadioGroup value={sortOrder} onValueChange={(value: any) => setSortOrder(value)}>
                <DropdownMenuRadioItem value="asc">Ascending</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="desc">Descending</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-view-fields">
                <Eye className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuCheckboxItem
                checked={visibleColumns.name}
                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, name: checked }))}
              >
                Name
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.location}
                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, location: checked }))}
              >
                Location
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.status}
                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, status: checked }))}
              >
                Status
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.hours}
                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, hours: checked }))}
              >
                Hours
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
                {visibleColumns.name && <TableHead>Name</TableHead>}
                {visibleColumns.location && <TableHead>Location</TableHead>}
                {visibleColumns.status && <TableHead>Status</TableHead>}
                {visibleColumns.hours && <TableHead>Hours</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEquipment.map((eq) => (
                <TableRow 
                  key={eq.id} 
                  className={`${getRowClassName(eq.status)} cursor-pointer hover:bg-muted/50 transition-colors`}
                  onClick={() => onViewEquipment?.(eq.id)}
                  data-testid={`row-equipment-${eq.id}`}
                  data-testid={`row-equipment-${eq.id}`}
                >
                  {visibleColumns.name && (
                    <TableCell className="font-medium" data-testid={`text-equipment-name-${eq.id}`}>
                      {eq.name}
                    </TableCell>
                  )}
                  {visibleColumns.location && (
                    <TableCell className="text-muted-foreground" data-testid={`text-equipment-location-${eq.id}`}>
                      {eq.location}
                    </TableCell>
                  )}
                  {visibleColumns.status && (
                    <TableCell data-testid={`status-equipment-${eq.id}`}>
                      {getStatusBadge(eq.status)}
                    </TableCell>
                  )}
                  {visibleColumns.hours && (
                    <TableCell className="text-muted-foreground" data-testid={`text-equipment-hours-${eq.id}`}>
                      {eq.hours.toLocaleString()} hrs
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
