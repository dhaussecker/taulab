import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertJobSchema, 
  insertEquipmentSchema,
  insertCustomColumnSchema,
  insertCustomColumnDataSchema,
  insertCustomViewSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Equipment routes - specific routes before parameterized ones
  app.get("/api/equipment", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipment();
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  app.get("/api/equipment/with-custom-data", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipmentWithCustomData();
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment with custom data" });
    }
  });

  app.get("/api/equipment/export", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipment();
      
      const csvHeaders = "Name,Location,Status,Hours\n";
      const csvRows = equipment.map(eq => 
        `"${eq.name}","${eq.location}","${eq.status}",${eq.hours.toLocaleString()}`
      ).join("\n");
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="equipment.csv"');
      res.send(csvHeaders + csvRows);
    } catch (error) {
      res.status(500).json({ error: "Failed to export equipment" });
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

  // Jobs routes - specific routes before parameterized ones
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/with-custom-data", async (req, res) => {
    try {
      const jobs = await storage.getAllJobsWithCustomData();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs with custom data" });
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

  app.post("/api/jobs", async (req, res) => {
    try {
      const validatedData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error) {
      res.status(400).json({ error: "Invalid job data" });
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

  // Custom columns routes
  app.get("/api/custom-columns/:tableType", async (req, res) => {
    try {
      const tableType = req.params.tableType as 'equipment' | 'jobs';
      if (!['equipment', 'jobs'].includes(tableType)) {
        return res.status(400).json({ error: "Invalid table type" });
      }
      
      const columns = await storage.getCustomColumns(tableType);
      res.json(columns);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch custom columns" });
    }
  });

  app.post("/api/custom-columns", async (req, res) => {
    try {
      const validatedData = insertCustomColumnSchema.parse(req.body);
      const column = await storage.createCustomColumn(validatedData);
      res.status(201).json(column);
    } catch (error) {
      res.status(400).json({ error: "Invalid custom column data" });
    }
  });

  app.put("/api/custom-columns/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const column = await storage.updateCustomColumn(id, updates);
      res.json(column);
    } catch (error) {
      res.status(400).json({ error: "Failed to update custom column" });
    }
  });

  app.delete("/api/custom-columns/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCustomColumn(id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete custom column" });
    }
  });

  // Custom column data routes
  app.post("/api/custom-column-data", async (req, res) => {
    try {
      const validatedData = insertCustomColumnDataSchema.parse(req.body);
      const data = await storage.setCustomColumnData(validatedData);
      res.status(201).json(data);
    } catch (error) {
      res.status(400).json({ error: "Invalid custom column data" });
    }
  });

  // Custom view routes
  app.get("/api/custom-views/:tableType", async (req, res) => {
    try {
      const tableType = req.params.tableType as 'equipment' | 'jobs';
      if (!['equipment', 'jobs'].includes(tableType)) {
        return res.status(400).json({ error: "Invalid table type" });
      }
      
      const views = await storage.getCustomViews(tableType);
      res.json(views);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch custom views" });
    }
  });

  app.post("/api/custom-views", async (req, res) => {
    try {
      const validatedData = insertCustomViewSchema.parse(req.body);
      const view = await storage.createCustomView(validatedData);
      res.status(201).json(view);
    } catch (error) {
      res.status(400).json({ error: "Invalid custom view data" });
    }
  });

  app.put("/api/custom-views/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const view = await storage.updateCustomView(id, updates);
      res.json(view);
    } catch (error) {
      res.status(400).json({ error: "Failed to update custom view" });
    }
  });

  app.delete("/api/custom-views/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCustomView(id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete custom view" });
    }
  });

  // Enhanced data routes with custom columns
  app.get("/api/equipment/with-custom-data", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipmentWithCustomData();
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment with custom data" });
    }
  });

  app.get("/api/jobs/with-custom-data", async (req, res) => {
    try {
      const jobs = await storage.getAllJobsWithCustomData();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs with custom data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
