import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Eye, EyeOff, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { CustomView } from '@shared/schema';

interface CustomViewsManagerProps {
  tableType: 'equipment' | 'jobs';
  currentFilters: {
    status?: string;
    searchQuery?: string;
  };
  currentColumnVisibility: { [key: string]: boolean };
  currentSort?: {
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  };
  onApplyView: (view: CustomView) => void;
  onCreateView: () => void;
}

export default function CustomViewsManager({
  tableType,
  currentFilters,
  currentColumnVisibility,
  currentSort,
  onApplyView,
  onCreateView
}: CustomViewsManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newViewName, setNewViewName] = useState('');

  // Fetch existing custom views
  const { data: customViews = [] } = useQuery<CustomView[]>({
    queryKey: [`/api/custom-views/${tableType}`],
  });

  // Create custom view mutation
  const createViewMutation = useMutation({
    mutationFn: async (viewData: {
      name: string;
      tableType: 'equipment' | 'jobs';
      filters: string;
      columnVisibility?: string;
      sortBy?: string;
      sortOrder?: string;
    }) => {
      const response = await fetch('/api/custom-views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(viewData),
      });
      if (!response.ok) throw new Error('Failed to create view');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/custom-views/${tableType}`] });
      setIsCreateDialogOpen(false);
      setNewViewName('');
    },
  });

  // Delete custom view mutation
  const deleteViewMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/custom-views/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete view');
      // DELETE returns 204 No Content, no JSON to parse
      return;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/custom-views/${tableType}`] });
    },
  });

  const handleCreateView = () => {
    if (!newViewName.trim()) return;

    const viewData = {
      name: newViewName,
      tableType,
      filters: JSON.stringify(currentFilters),
      columnVisibility: JSON.stringify(currentColumnVisibility),
      sortBy: currentSort?.sortBy,
      sortOrder: currentSort?.sortOrder,
    };

    createViewMutation.mutate(viewData);
  };

  const handleApplyView = (view: CustomView) => {
    onApplyView(view);
  };

  const handleDeleteView = (id: string) => {
    deleteViewMutation.mutate(id);
  };

  return (
    <div className="flex flex-col space-y-2">
      {/* Existing custom views */}
      {customViews.length > 0 && (
        <div className="space-y-1">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Saved Views</h4>
          {customViews.map((view: CustomView) => (
            <div
              key={view.id}
              className="flex items-center justify-between p-2 rounded-md bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <button
                onClick={() => handleApplyView(view)}
                className="flex-1 text-left text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-chartreuse transition-colors"
                data-testid={`button-apply-view-${view.id}`}
              >
                {view.name}
              </button>
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteView(view.id)}
                  className="text-gray-500 hover:text-red-600 h-6 w-6 p-0"
                  data-testid={`button-delete-view-${view.id}`}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create new view */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="justify-start h-8 text-xs border-dashed"
            onClick={onCreateView}
            data-testid="button-create-custom-view"
          >
            <Plus className="w-3 h-3 mr-1" />
            Save Current View
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Save Custom View</DialogTitle>
            <DialogDescription>
              Save your current filters, column visibility, and sorting as a custom view.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="viewName">View Name</Label>
              <Input
                id="viewName"
                placeholder="Enter view name..."
                value={newViewName}
                onChange={(e) => setNewViewName(e.target.value)}
                data-testid="input-view-name"
              />
            </div>
            
            {/* Preview of what will be saved */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">This view will save:</Label>
              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                {Object.keys(currentFilters).length > 0 && (
                  <div>• Current filters: {Object.entries(currentFilters).map(([key, value]) => `${key}: ${value}`).join(', ')}</div>
                )}
                <div>• Column visibility settings</div>
                {currentSort && (
                  <div>• Sort: {currentSort.sortBy} ({currentSort.sortOrder})</div>
                )}
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
                data-testid="button-cancel-view"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateView}
                disabled={!newViewName.trim() || createViewMutation.isPending}
                className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80"
                data-testid="button-save-view"
              >
                {createViewMutation.isPending ? 'Saving...' : 'Save View'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}