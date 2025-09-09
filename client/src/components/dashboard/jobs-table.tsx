import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, Eye, Download } from "lucide-react";
import type { Job } from "@shared/schema";
import { cn } from "@/lib/utils";

interface JobsTableProps {
  searchQuery: string;
  onViewReport: (jobId: string) => void;
}

export default function JobsTable({ searchQuery, onViewReport }: JobsTableProps) {
  const [activeJobTab, setActiveJobTab] = useState('all');
  const [visibleColumns, setVisibleColumns] = useState({
    name: true,
    location: true,
    status: true,
    totalHours: true,
    actions: true,
  });

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = searchQuery === '' || 
      job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.status.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab = activeJobTab === 'all' || 
      (activeJobTab === 'completed' && job.status === 'complete');

    return matchesSearch && matchesTab;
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
            <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-sort-jobs">
              <ArrowUpDown className="w-5 h-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-view-fields-jobs">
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
                  checked={visibleColumns.totalHours}
                  onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, totalHours: checked }))}
                >
                  Total Hours
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={visibleColumns.actions}
                  onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, actions: checked }))}
                >
                  Actions
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" className="hover-chartreuse" onClick={handleExport} data-testid="button-export-jobs">
              <Download className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Sub-tabs */}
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
