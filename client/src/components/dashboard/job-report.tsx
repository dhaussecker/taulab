import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download } from "lucide-react";
import type { JobWithDetails } from "@shared/schema";
import { cn } from "@/lib/utils";

interface JobReportProps {
  jobId: string;
}

export default function JobReport({ jobId }: JobReportProps) {
  const { data: job, isLoading } = useQuery<JobWithDetails>({
    queryKey: ["/api/jobs", jobId],
  });

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/jobs/${jobId}/export`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${job?.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'job'}_report.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export job report:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-muted/30" data-testid={`loading-job-report-${jobId}`}>
        <div className="text-muted-foreground">Loading job details...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-6 bg-muted/30" data-testid={`error-job-report-${jobId}`}>
        <div className="text-red-500">Failed to load job details</div>
      </div>
    );
  }

  const allWorkers = [...job.workers, ...job.equipment.map(eq => ({
    id: eq.id,
    jobId: eq.jobId,
    name: eq.equipmentName,
    hours: eq.hours,
    startTime: eq.startTime,
    endTime: eq.endTime,
    createdAt: eq.createdAt
  }))];

  return (
    <div 
      className={cn(
        "expanded-details p-6 bg-muted/30 transition-all duration-300 ease-in-out",
        "open"
      )}
      data-testid={`job-report-${jobId}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h4 className="font-semibold mb-3" data-testid={`text-job-details-title-${jobId}`}>
            Job Details
          </h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p data-testid={`text-job-start-date-${jobId}`}>
              <span className="font-medium">Start Date:</span> {job.startDate}
            </p>
            {job.endDate ? (
              <p data-testid={`text-job-end-date-${jobId}`}>
                <span className="font-medium">Completed:</span> {job.endDate}
              </p>
            ) : (
              <p data-testid={`text-job-expected-end-${jobId}`}>
                <span className="font-medium">Expected End:</span> {job.expectedEndDate}
              </p>
            )}
            {job.notes && (
              <p data-testid={`text-job-notes-${jobId}`}>
                <span className="font-medium">Notes:</span> {job.notes}
              </p>
            )}
          </div>
        </div>
        
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold" data-testid={`text-workers-equipment-title-${jobId}`}>
              Workers & Equipment
            </h4>
            <Button
              onClick={handleExport}
              size="sm"
              className="bg-chartreuse text-accent-foreground hover:bg-chartreuse/80 transition-colors"
              data-testid={`button-export-job-report-${jobId}`}
            >
              <Download className="w-4 h-4 mr-1" />
              Export CSV
            </Button>
          </div>
          
          <div className="border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted">
                  <TableHead className="text-left py-2 px-3 font-medium text-sm">Name</TableHead>
                  <TableHead className="text-left py-2 px-3 font-medium text-sm">Hours</TableHead>
                  <TableHead className="text-left py-2 px-3 font-medium text-sm">Start</TableHead>
                  <TableHead className="text-left py-2 px-3 font-medium text-sm">End</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allWorkers.map((worker, index) => (
                  <TableRow 
                    key={worker.id} 
                    className={index !== allWorkers.length - 1 ? "border-b border-border" : ""}
                    data-testid={`row-worker-${worker.id}`}
                  >
                    <TableCell className="py-2 px-3 text-sm" data-testid={`text-worker-name-${worker.id}`}>
                      {worker.name}
                    </TableCell>
                    <TableCell className="py-2 px-3 text-sm" data-testid={`text-worker-hours-${worker.id}`}>
                      {worker.hours}
                    </TableCell>
                    <TableCell className="py-2 px-3 text-sm" data-testid={`text-worker-start-${worker.id}`}>
                      {worker.startTime}
                    </TableCell>
                    <TableCell className="py-2 px-3 text-sm" data-testid={`text-worker-end-${worker.id}`}>
                      {worker.endTime}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
