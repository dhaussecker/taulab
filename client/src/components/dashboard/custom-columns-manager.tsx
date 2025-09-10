import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Eye, Trash2 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import type { CustomColumn } from "@shared/schema";

interface CustomColumnsManagerProps {
  tableType: 'equipment' | 'jobs';
  visibleColumns: { [key: string]: boolean };
  onVisibleColumnsChange: (columns: { [key: string]: boolean }) => void;
}

export default function CustomColumnsManager({ 
  tableType, 
  visibleColumns, 
  onVisibleColumnsChange 
}: CustomColumnsManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newColumn, setNewColumn] = useState({
    columnName: '',
    columnType: 'text' as const,
  });

  const { data: customColumns = [], isLoading } = useQuery<CustomColumn[]>({
    queryKey: [`/api/custom-columns/${tableType}`],
  });

  const addColumnMutation = useMutation({
    mutationFn: async (columnData: { columnName: string; columnType: string }) => {
      const response = await fetch('/api/custom-columns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableType,
          columnName: columnData.columnName,
          columnType: columnData.columnType,
          isVisible: 1,
          columnOrder: customColumns.length,
        }),
      });
      if (!response.ok) throw new Error('Failed to add custom column');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/custom-columns/${tableType}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/${tableType}/with-custom-data`] });
      setIsAddDialogOpen(false);
      setNewColumn({ columnName: '', columnType: 'text' });
    },
  });

  const deleteColumnMutation = useMutation({
    mutationFn: async (columnId: string) => {
      const response = await fetch(`/api/custom-columns/${columnId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete custom column');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/custom-columns/${tableType}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/${tableType}/with-custom-data`] });
    },
  });

  const updateColumnVisibilityMutation = useMutation({
    mutationFn: async ({ columnId, isVisible }: { columnId: string; isVisible: boolean }) => {
      const response = await fetch(`/api/custom-columns/${columnId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVisible: isVisible ? 1 : 0 }),
      });
      if (!response.ok) throw new Error('Failed to update column visibility');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/custom-columns/${tableType}`] });
    },
  });

  const handleCustomColumnToggle = (columnId: string, checked: boolean) => {
    const newVisibleColumns = { ...visibleColumns, [`custom_${columnId}`]: checked };
    onVisibleColumnsChange(newVisibleColumns);
    updateColumnVisibilityMutation.mutate({ columnId, isVisible: checked });
  };

  const handleAddColumn = () => {
    if (newColumn.columnName.trim()) {
      addColumnMutation.mutate(newColumn);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-view-fields">
          <Eye className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* Standard columns - these are passed through the existing visibleColumns logic */}
        {Object.entries(visibleColumns).map(([key, value]) => {
          if (key.startsWith('custom_')) return null; // Skip custom columns here
          return (
            <DropdownMenuCheckboxItem
              key={key}
              checked={value}
              onCheckedChange={(checked) => onVisibleColumnsChange({ ...visibleColumns, [key]: checked })}
            >
              {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
            </DropdownMenuCheckboxItem>
          );
        })}
        
        {customColumns.length > 0 && (
          <>
            <DropdownMenuSeparator />
            {customColumns.map((column) => (
              <div key={column.id} className="flex items-center justify-between px-2 py-1.5">
                <DropdownMenuCheckboxItem
                  checked={visibleColumns[`custom_${column.id}`] ?? column.isVisible === 1}
                  onCheckedChange={(checked) => handleCustomColumnToggle(column.id, checked)}
                  className="flex-1"
                >
                  {column.columnName}
                </DropdownMenuCheckboxItem>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 ml-2"
                  onClick={() => deleteColumnMutation.mutate(column.id)}
                  data-testid={`button-delete-column-${column.id}`}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </>
        )}
        
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5">
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full justify-start text-sm" data-testid="button-add-custom-column">
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Column
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Custom Column</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="column-name" className="text-right">Name</Label>
                  <Input
                    id="column-name"
                    value={newColumn.columnName}
                    onChange={(e) => setNewColumn(prev => ({ ...prev, columnName: e.target.value }))}
                    className="col-span-3"
                    placeholder="Column name"
                    data-testid="input-column-name"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="column-type" className="text-right">Type</Label>
                  <Select value={newColumn.columnType} onValueChange={(value: any) => setNewColumn(prev => ({ ...prev, columnType: value }))}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="boolean">Yes/No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleAddColumn}
                  disabled={addColumnMutation.isPending || !newColumn.columnName.trim()}
                  className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80"
                  data-testid="button-create-column"
                >
                  {addColumnMutation.isPending ? 'Creating...' : 'Create Column'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}