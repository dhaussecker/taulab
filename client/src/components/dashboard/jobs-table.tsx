import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import JobReport from "./job-report";

interface JobsTableProps {
  searchQuery: string;
}

export default function JobsTable({ searchQuery }: JobsTableProps) {
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [activeJobTab, setActiveJobTab] = useState('all');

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

  const toggleJobReport = (jobId: string) => {
    setExpandedJobId(expandedJobId === jobId ? null : jobId);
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
            <Button variant="ghost" size="icon" className="hover-chartreuse" data-testid="button-view-fields-jobs">
              <Eye className="w-5 h-5" />
            </Button>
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
          <Table>
            <TableHeader>
              <TableRow className="bg-muted">
                <TableHead className="font-medium text-muted-foreground">Name</TableHead>
                <TableHead className="font-medium text-muted-foreground">Location</TableHead>
                <TableHead className="font-medium text-muted-foreground">Status</TableHead>
                <TableHead className="font-medium text-muted-foreground">Total Hours</TableHead>
                <TableHead className="font-medium text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJobs.map((job) => (
                <>
                  <TableRow 
                    key={job.id} 
                    className={getRowClassName(job.status)}
                    data-testid={`row-job-${job.id}`}
                  >
                    <TableCell className="font-medium" data-testid={`text-job-name-${job.id}`}>
                      {job.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground" data-testid={`text-job-location-${job.id}`}>
                      {job.location}
                    </TableCell>
                    <TableCell data-testid={`status-job-${job.id}`}>
                      {getStatusBadge(job.status)}
                    </TableCell>
                    <TableCell className="text-muted-foreground" data-testid={`text-job-hours-${job.id}`}>
                      {job.totalHours} hrs
                    </TableCell>
                    <TableCell>
                      <Button
                        onClick={() => toggleJobReport(job.id)}
                        className="bg-primary text-white hover:bg-primary/90 transition-colors"
                        size="sm"
                        data-testid={`button-view-report-${job.id}`}
                      >
                        {expandedJobId === job.id ? 'Hide Report' : 'View Report'}
                      </Button>
                    </TableCell>
                  </TableRow>
                  {expandedJobId === job.id && (
                    <TableRow data-testid={`row-job-details-${job.id}`}>
                      <TableCell colSpan={5} className="p-0">
                        <JobReport jobId={job.id} />
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
