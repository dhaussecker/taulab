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

// Helper function to format datetime strings
const formatDateTime = (dateTimeStr: string) => {
  try {
    const date = new Date(dateTimeStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateTimeStr; // fallback to original string if parsing fails
  }
};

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


  return (
    <div 
      className={cn(
        "expanded-details p-6 bg-muted/30 transition-all duration-300 ease-in-out",
        "open"
      )}
      data-testid={`job-report-${jobId}`}
    >
      <div className="space-y-6">
        {/* Export Button */}
        <div className="flex justify-end">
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

        {/* Job Details Section */}
        <div>
          <h4 className="font-semibold mb-3" data-testid={`text-job-details-title-${jobId}`}>
            Job Details
          </h4>
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-border p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p data-testid={`text-job-start-date-${jobId}`}>
                  <span className="font-medium text-foreground">Start Date:</span> 
                  <span className="text-muted-foreground ml-1">{job.startDate}</span>
                </p>
                {job.endDate ? (
                  <p data-testid={`text-job-end-date-${jobId}`}>
                    <span className="font-medium text-foreground">Completed:</span> 
                    <span className="text-muted-foreground ml-1">{job.endDate}</span>
                  </p>
                ) : (
                  <p data-testid={`text-job-expected-end-${jobId}`}>
                    <span className="font-medium text-foreground">Expected End:</span> 
                    <span className="text-muted-foreground ml-1">{job.expectedEndDate}</span>
                  </p>
                )}
                <p data-testid={`text-job-location-${jobId}`}>
                  <span className="font-medium text-foreground">Location:</span> 
                  <span className="text-muted-foreground ml-1">{job.location}</span>
                </p>
              </div>
              <div className="space-y-2">
                {job.contactName && (
                  <p data-testid={`text-job-contact-name-${jobId}`}>
                    <span className="font-medium text-foreground">Contact:</span> 
                    <span className="text-muted-foreground ml-1">{job.contactName}</span>
                  </p>
                )}
                {job.contactPhone && (
                  <p data-testid={`text-job-contact-phone-${jobId}`}>
                    <span className="font-medium text-foreground">Phone:</span> 
                    <span className="text-muted-foreground ml-1">{job.contactPhone}</span>
                  </p>
                )}
                {job.contactEmail && (
                  <p data-testid={`text-job-contact-email-${jobId}`}>
                    <span className="font-medium text-foreground">Email:</span> 
                    <span className="text-muted-foreground ml-1">{job.contactEmail}</span>
                  </p>
                )}
              </div>
            </div>
            {job.notes && (
              <div className="mt-4 pt-4 border-t border-border">
                <p data-testid={`text-job-notes-${jobId}`}>
                  <span className="font-medium text-foreground">Notes:</span> 
                  <span className="text-muted-foreground ml-1">{job.notes}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Workers Section */}
        {job && job.workers && job.workers.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold" data-testid={`text-workers-title-${jobId}`}>
                Workers ({job.workers.length})
              </h4>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted">
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">Name</TableHead>
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">Hours</TableHead>
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">Start Time</TableHead>
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">End Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {job.workers.map((worker, index) => (
                    <TableRow 
                      key={worker.id} 
                      className={index !== job.workers.length - 1 ? "border-b border-border" : ""}
                      data-testid={`row-worker-${worker.id}`}
                    >
                      <TableCell className="py-2 px-3 text-sm font-medium" data-testid={`text-worker-name-${worker.id}`}>
                        {worker.name}
                      </TableCell>
                      <TableCell className="py-2 px-3 text-sm text-muted-foreground" data-testid={`text-worker-hours-${worker.id}`}>
                        {worker.hours}h
                      </TableCell>
                      <TableCell className="py-2 px-3 text-sm text-muted-foreground" data-testid={`text-worker-start-${worker.id}`}>
                        {formatDateTime(worker.startTime)}
                      </TableCell>
                      <TableCell className="py-2 px-3 text-sm text-muted-foreground" data-testid={`text-worker-end-${worker.id}`}>
                        {formatDateTime(worker.endTime)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Equipment Section */}
        {job && job.equipment && job.equipment.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold" data-testid={`text-equipment-title-${jobId}`}>
                Equipment ({job.equipment.length})
              </h4>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted">
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">Equipment</TableHead>
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">Hours</TableHead>
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">Start Time</TableHead>
                    <TableHead className="text-left py-2 px-3 font-medium text-sm">End Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {job.equipment.map((eq, index) => (
                    <TableRow 
                      key={eq.id} 
                      className={index !== job.equipment.length - 1 ? "border-b border-border" : ""}
                      data-testid={`row-equipment-${eq.id}`}
                    >
                      <TableCell className="py-2 px-3 text-sm font-medium" data-testid={`text-equipment-name-${eq.id}`}>
                        {eq.equipmentName}
                      </TableCell>
                      <TableCell className="py-2 px-3 text-sm text-muted-foreground" data-testid={`text-equipment-hours-${eq.id}`}>
                        {eq.hours}h
                      </TableCell>
                      <TableCell className="py-2 px-3 text-sm text-muted-foreground" data-testid={`text-equipment-start-${eq.id}`}>
                        {formatDateTime(eq.startTime)}
                      </TableCell>
                      <TableCell className="py-2 px-3 text-sm text-muted-foreground" data-testid={`text-equipment-end-${eq.id}`}>
                        {formatDateTime(eq.endTime)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
