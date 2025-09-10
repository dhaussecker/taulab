import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import type { Job, JobWithCustomData, CustomColumn, CustomView } from "@shared/schema";
import CustomColumnsManager from "./custom-columns-manager";
import CustomViewsManager from "./custom-views-manager";
import { cn } from "@/lib/utils";
import { queryClient } from "@/lib/queryClient";

interface JobsTableProps {
  searchQuery: string;
  onViewReport: (jobId: string) => void;
}

export default function JobsTable({ searchQuery, onViewReport }: JobsTableProps) {
  const [activeJobTab, setActiveJobTab] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'location' | 'status' | 'totalHours'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<{ [key: string]: boolean }>({
    name: true,
    location: true,
    status: true,
    totalHours: true,
    actions: true,
  });

  const [newJob, setNewJob] = useState({
    name: '',
    location: '',
    status: 'active' as const,
    totalHours: 0,
    startDate: '',
    expectedEndDate: '',
    notes: '',
    contactName: '',
    contactPhone: '',
    contactEmail: ''
  });

  const { data: jobs = [], isLoading } = useQuery<JobWithCustomData[]>({
    queryKey: ["/api/jobs/with-custom-data"],
  });

  const { data: customColumns = [] } = useQuery<CustomColumn[]>({
    queryKey: ["/api/custom-columns/jobs"],
  });

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = searchQuery === '' || 
      job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.status.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab = activeJobTab === 'all' || 
      (activeJobTab === 'completed' && job.status === 'complete');

    return matchesSearch && matchesTab;
  }).sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'location':
        comparison = a.location.localeCompare(b.location);
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'totalHours':
        comparison = a.totalHours - b.totalHours;
        break;
      default:
        comparison = 0;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const addJobMutation = useMutation({
    mutationFn: async (jobData: typeof newJob) => {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobData),
      });
      if (!response.ok) throw new Error('Failed to add job');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/with-custom-data'] });
      setIsAddDialogOpen(false);
      setNewJob({
        name: '',
        location: '',
        status: 'active',
        totalHours: 0,
        startDate: '',
        expectedEndDate: '',
        notes: '',
        contactName: '',
        contactPhone: '',
        contactEmail: ''
      });
    },
  });

  const handleExport = async () => {
    try {
      const response = await fetch('/api/jobs/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'jobs.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export jobs:', error);
    }
  };

  const handleApplyView = (view: CustomView) => {
    try {
      // Parse and apply filters with proper error handling
      if (view.filters) {
        try {
          const filters = JSON.parse(view.filters);
          if (filters && typeof filters === 'object') {
            if (filters.status) {
              if (filters.status === 'complete') {
                setActiveJobTab('completed');
              } else {
                setActiveJobTab('all');
              }
            }
          }
        } catch (filterParseError) {
          console.warn('Failed to parse filters from view:', filterParseError);
        }
      }
      
      // Parse and apply column visibility with proper error handling
      if (view.columnVisibility) {
        try {
          const columnVisibility = JSON.parse(view.columnVisibility);
          if (columnVisibility && typeof columnVisibility === 'object') {
            setVisibleColumns(columnVisibility);
          }
        } catch (columnParseError) {
          console.warn('Failed to parse column visibility from view:', columnParseError);
        }
      }
      
      // Apply sorting with validation
      if (view.sortBy && ['name', 'location', 'status', 'totalHours'].includes(view.sortBy)) {
        setSortBy(view.sortBy as any);
      }
      if (view.sortOrder && ['asc', 'desc'].includes(view.sortOrder)) {
        setSortOrder(view.sortOrder as 'asc' | 'desc');
      }
    } catch (error) {
      console.error('Failed to apply custom view:', error);
    }
  };


  const getStatusBadge = (status: string) => {
    const variants = {
      'active': { className: 'bg-green-100 text-green-800 hover:bg-green-100', label: 'Active' },
      'complete': { className: 'bg-gray-100 text-gray-800 hover:bg-gray-100', label: 'Complete' },
      'delayed': { className: 'bg-orange-100 text-orange-800 hover:bg-orange-100', label: 'Delayed' },
    };
    
    const variant = variants[status as keyof typeof variants] || variants.active;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getRowClassName = (status: string) => {
    return cn(
      "table-row",
      {
        'status-active': status === 'active',
        'status-complete': status === 'complete',
        'status-delayed': status === 'delayed',
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="loading-jobs">
        <div className="text-muted-foreground">Loading jobs...</div>
      </div>
    );
  }

  return (
    <Card data-testid="card-jobs">
      {/* Table Header */}
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between mb-4">
          <CardTitle>Jobs</CardTitle>
          <div className="flex items-center space-x-2">
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80" data-testid="button-add-job">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Job
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Job</DialogTitle>
                  <DialogDescription>
                    Create a new job entry for tracking and management.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-name" className="text-right">Name</Label>
                    <Input
                      id="job-name"
                      value={newJob.name}
                      onChange={(e) => setNewJob(prev => ({ ...prev, name: e.target.value }))}
                      className="col-span-3"
                      placeholder="Job name"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-location" className="text-right">Location</Label>
                    <Input
                      id="job-location"
                      value={newJob.location}
                      onChange={(e) => setNewJob(prev => ({ ...prev, location: e.target.value }))}
                      className="col-span-3"
                      placeholder="Job location"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-status" className="text-right">Status</Label>
                    <Select value={newJob.status} onValueChange={(value: any) => setNewJob(prev => ({ ...prev, status: value }))}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="complete">Complete</SelectItem>
                        <SelectItem value="delayed">Delayed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-hours" className="text-right">Total Hours</Label>
                    <Input
                      id="job-hours"
                      type="number"
                      value={newJob.totalHours}
                      onChange={(e) => setNewJob(prev => ({ ...prev, totalHours: Number(e.target.value) }))}
                      className="col-span-3"
                      placeholder="0"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-start-date" className="text-right">Start Date</Label>
                    <Input
                      id="job-start-date"
                      type="date"
                      value={newJob.startDate}
                      onChange={(e) => setNewJob(prev => ({ ...prev, startDate: e.target.value }))}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-end-date" className="text-right">Expected End</Label>
                    <Input
                      id="job-end-date"
                      type="date"
                      value={newJob.expectedEndDate}
                      onChange={(e) => setNewJob(prev => ({ ...prev, expectedEndDate: e.target.value }))}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-contact-name" className="text-right">Contact Name</Label>
                    <Input
                      id="job-contact-name"
                      value={newJob.contactName}
                      onChange={(e) => setNewJob(prev => ({ ...prev, contactName: e.target.value }))}
                      className="col-span-3"
                      placeholder="Primary contact name"
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-contact-phone" className="text-right">Contact Phone</Label>
                    <Input
                      id="job-contact-phone"
                      value={newJob.contactPhone}
                      onChange={(e) => setNewJob(prev => ({ ...prev, contactPhone: e.target.value }))}
                      className="col-span-3"
                      placeholder="(306) 555-0123"
                      data-testid="input-contact-phone"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-contact-email" className="text-right">Contact Email</Label>
                    <Input
                      id="job-contact-email"
                      type="email"
                      value={newJob.contactEmail}
                      onChange={(e) => setNewJob(prev => ({ ...prev, contactEmail: e.target.value }))}
                      className="col-span-3"
                      placeholder="contact@example.com"
                      data-testid="input-contact-email"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="job-notes" className="text-right">Notes</Label>
                    <Textarea
                      id="job-notes"
                      value={newJob.notes}
                      onChange={(e) => setNewJob(prev => ({ ...prev, notes: e.target.value }))}
                      className="col-span-3"
                      placeholder="Job notes and details"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={() => addJobMutation.mutate(newJob)}
                    disabled={addJobMutation.isPending || !newJob.name || !newJob.location}
                    className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80"
                  >
                    {addJobMutation.isPending ? 'Adding...' : 'Add Job'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-sort-jobs">
                  <ArrowUpDown className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2 py-1.5 text-sm font-medium">Sort by:</div>
                <DropdownMenuRadioGroup value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="location">Location</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="status">Status</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="totalHours">Total Hours</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <div className="px-2 py-1.5 text-sm font-medium">Order:</div>
                <DropdownMenuRadioGroup value={sortOrder} onValueChange={(value: any) => setSortOrder(value)}>
                  <DropdownMenuRadioItem value="asc">Ascending</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="desc">Descending</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <CustomColumnsManager
              tableType="jobs"
              visibleColumns={visibleColumns}
              onVisibleColumnsChange={setVisibleColumns}
            />
            <Button variant="ghost" size="icon" className="hover-chartreuse" onClick={handleExport} data-testid="button-export-jobs">
              <Download className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Sub-tabs and Custom Views */}
        <div className="flex items-center justify-between">
          <Tabs value={activeJobTab} onValueChange={setActiveJobTab} className="w-fit">
            <TabsList className="bg-muted p-1">
              <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:shadow-sm" data-testid="tab-all-jobs">
                All
              </TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-white data-[state=active]:shadow-sm" data-testid="tab-completed-jobs">
                Completed
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          {/* Custom Views Manager */}
          <div className="flex items-center">
            <CustomViewsManager
              tableType="jobs"
              currentFilters={{
                status: activeJobTab === 'completed' ? 'complete' : undefined,
                searchQuery: searchQuery || undefined,
              }}
              currentColumnVisibility={visibleColumns}
              currentSort={{
                sortBy,
                sortOrder,
              }}
              onApplyView={handleApplyView}
              onCreateView={() => {}}
            />
          </div>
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
                {visibleColumns.totalHours && <TableHead>Total Hours</TableHead>}
                {customColumns.map(column => 
                  visibleColumns[`custom_${column.id}`] && (
                    <TableHead key={column.id} data-testid={`head-custom-${column.id}`}>
                      {column.columnName}
                    </TableHead>
                  )
                )}
                {visibleColumns.actions && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJobs.map((job) => (
                <TableRow 
                  key={job.id} 
                  className={getRowClassName(job.status)}
                  data-testid={`row-job-${job.id}`}
                >
                  {visibleColumns.name && (
                    <TableCell className="font-medium" data-testid={`text-job-name-${job.id}`}>
                      {job.name}
                    </TableCell>
                  )}
                  {visibleColumns.location && (
                    <TableCell className="text-muted-foreground" data-testid={`text-job-location-${job.id}`}>
                      {job.location}
                    </TableCell>
                  )}
                  {visibleColumns.status && (
                    <TableCell data-testid={`status-job-${job.id}`}>
                      {getStatusBadge(job.status)}
                    </TableCell>
                  )}
                  {visibleColumns.totalHours && (
                    <TableCell className="text-muted-foreground" data-testid={`text-job-hours-${job.id}`}>
                      {job.totalHours} hrs
                    </TableCell>
                  )}
                  {customColumns.map(column => 
                    visibleColumns[`custom_${column.id}`] && (
                      <TableCell key={column.id} className="text-muted-foreground" data-testid={`text-job-custom-${column.id}-${job.id}`}>
                        {job.customData?.[column.id] || '-'}
                      </TableCell>
                    )
                  )}
                  {visibleColumns.actions && (
                    <TableCell>
                      <Button
                        onClick={() => onViewReport(job.id)}
                        className="bg-primary text-white hover:bg-primary/90 transition-colors"
                        size="sm"
                        data-testid={`button-view-report-${job.id}`}
                      >
                        View Report
                      </Button>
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
