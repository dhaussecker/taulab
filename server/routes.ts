import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJobSchema, insertEquipmentSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Equipment routes
  app.get("/api/equipment", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipment();
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  app.post("/api/equipment", async (req, res) => {
    try {
      const validatedData = insertEquipmentSchema.parse(req.body);
      const equipment = await storage.createEquipment(validatedData);
      res.status(201).json(equipment);
    } catch (error) {
      res.status(400).json({ error: "Invalid equipment data" });
    }
  });

  app.get("/api/equipment/:id", async (req, res) => {
    try {
      const equipment = await storage.getEquipmentWithMaintenance(req.params.id);
      if (!equipment) {
        return res.status(404).json({ error: "Equipment not found" });
      }
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment details" });
    }
  });

  // Jobs routes
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJobWithDetails(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job details" });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const validatedData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error) {
      res.status(400).json({ error: "Invalid job data" });
    }
  });

  // CSV export endpoints
  app.get("/api/equipment/export", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipment();
      
      const csvHeaders = "Name,Location,Status,Hours\n";
      const csvRows = equipment.map(eq => 
        `"${eq.name}","${eq.location}","${eq.status}",${eq.hours}`
      ).join("\n");
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="equipment.csv"');
      res.send(csvHeaders + csvRows);
    } catch (error) {
      res.status(500).json({ error: "Failed to export equipment" });
    }
  });

  app.get("/api/jobs/export", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      
      const csvHeaders = "Name,Location,Status,Total Hours,Start Date,End Date\n";
      const csvRows = jobs.map(job => 
        `"${job.name}","${job.location}","${job.status}",${job.totalHours},"${job.startDate}","${job.endDate || ''}"`
      ).join("\n");
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="jobs.csv"');
      res.send(csvHeaders + csvRows);
    } catch (error) {
      res.status(500).json({ error: "Failed to export jobs" });
    }
  });

  app.get("/api/jobs/:id/export", async (req, res) => {
    try {
      const job = await storage.getJobWithDetails(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      const csvHeaders = "Name,Hours,Start,End\n";
      const workerRows = job.workers.map(worker => 
        `"${worker.name}",${worker.hours},"${worker.startTime}","${worker.endTime}"`
      );
      const equipmentRows = job.equipment.map(eq => 
        `"${eq.equipmentName}",${eq.hours},"${eq.startTime}","${eq.endTime}"`
      );
      
      const csvRows = [...workerRows, ...equipmentRows].join("\n");
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${job.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.csv"`);
      res.send(csvHeaders + csvRows);
    } catch (error) {
      res.status(500).json({ error: "Failed to export job report" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
