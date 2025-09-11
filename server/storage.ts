import { 
  type User, 
  type Equipment, 
  type Job, 
  type JobWorker, 
  type JobEquipment,
  type JobWithDetails,
  type MaintenanceRecord,
  type EquipmentWithMaintenance,
  type CustomColumn,
  type CustomColumnData,
  type EquipmentWithCustomData,
  type JobWithCustomData,
  type CustomView,
  type InsertUser,
  type InsertEquipment,
  type InsertJob,
  type InsertJobWorker,
  type InsertJobEquipment,
  type InsertMaintenanceRecord,
  type InsertCustomColumn,
  type InsertCustomColumnData,
  type InsertCustomView
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Equipment methods
  getAllEquipment(): Promise<Equipment[]>;
  getEquipment(id: string): Promise<Equipment | undefined>;
  getEquipmentWithMaintenance(id: string): Promise<EquipmentWithMaintenance | undefined>;
  createEquipment(equipment: InsertEquipment): Promise<Equipment>;
  
  // Maintenance methods
  getMaintenanceRecords(equipmentId: string): Promise<MaintenanceRecord[]>;
  createMaintenanceRecord(record: InsertMaintenanceRecord): Promise<MaintenanceRecord>;
  
  // Job methods
  getAllJobs(): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  getJobWithDetails(id: string): Promise<JobWithDetails | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  
  // Job worker methods
  getJobWorkers(jobId: string): Promise<JobWorker[]>;
  createJobWorker(worker: InsertJobWorker): Promise<JobWorker>;
  
  // Job equipment methods
  getJobEquipment(jobId: string): Promise<(JobEquipment & { equipmentName: string })[]>;
  createJobEquipment(equipment: InsertJobEquipment): Promise<JobEquipment>;
  
  // Custom column methods
  getCustomColumns(tableType: 'equipment' | 'jobs'): Promise<CustomColumn[]>;
  createCustomColumn(column: InsertCustomColumn): Promise<CustomColumn>;
  updateCustomColumn(id: string, updates: Partial<CustomColumn>): Promise<CustomColumn>;
  deleteCustomColumn(id: string): Promise<void>;
  
  // Custom column data methods
  getCustomColumnData(recordId: string): Promise<CustomColumnData[]>;
  setCustomColumnData(data: InsertCustomColumnData): Promise<CustomColumnData>;
  
  // Custom view methods
  getCustomViews(tableType: 'equipment' | 'jobs'): Promise<CustomView[]>;
  createCustomView(view: InsertCustomView): Promise<CustomView>;
  updateCustomView(id: string, updates: Partial<CustomView>): Promise<CustomView>;
  deleteCustomView(id: string): Promise<void>;
  
  // Enhanced methods with custom data
  getAllEquipmentWithCustomData(): Promise<EquipmentWithCustomData[]>;
  getAllJobsWithCustomData(): Promise<JobWithCustomData[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private equipment: Map<string, Equipment> = new Map();
  private jobs: Map<string, Job> = new Map();
  private jobWorkers: Map<string, JobWorker> = new Map();
  private jobEquipment: Map<string, JobEquipment> = new Map();
  private customColumns: Map<string, CustomColumn> = new Map();
  private customColumnData: Map<string, CustomColumnData> = new Map();
  private customViews: Map<string, CustomView> = new Map();
  private maintenanceRecords: Map<string, MaintenanceRecord> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed equipment data
    const equipmentData: Equipment[] = [
      {
        id: "eq1",
        name: "Excavator CAT 320",
        location: "Downtown Construction - 2nd Ave",
        status: "close-maintenance",
        hours: 1847,
        createdAt: new Date()
      },
      {
        id: "eq2",
        name: "Drill Rig DR-40",
        location: "North Industrial - Millar Ave", 
        status: "operational",
        hours: 923,
        createdAt: new Date()
      },
      {
        id: "eq3",
        name: "Crane TC-6013",
        location: "University Bridge Project",
        status: "near-maintenance",
        hours: 1654,
        createdAt: new Date()
      },
      {
        id: "eq4",
        name: "Loader WL-544",
        location: "Sutherland Industrial Park",
        status: "operational",
        hours: 756,
        createdAt: new Date()
      },
      {
        id: "eq5",
        name: "Compactor CC-24",
        location: "Circle Drive Construction",
        status: "operational",
        hours: 412,
        createdAt: new Date()
      },
      {
        id: "eq6",
        name: "Bulldozer CAT D6T",
        location: "Airport Road Extension",
        status: "operational",
        hours: 2341,
        createdAt: new Date()
      },
      {
        id: "eq7",
        name: "Grader 120M",
        location: "Highway 11 Maintenance",
        status: "near-maintenance",
        hours: 3456,
        createdAt: new Date()
      },
      {
        id: "eq8",
        name: "Paver P385A",
        location: "Residential Development - Willowgrove",
        status: "operational",
        hours: 892,
        createdAt: new Date()
      },
      {
        id: "eq9",
        name: "Concrete Mixer CM4000",
        location: "Innovation Place Expansion",
        status: "close-maintenance",
        hours: 1998,
        createdAt: new Date()
      },
      {
        id: "eq10",
        name: "Dump Truck DT-450",
        location: "Landfill Operations",
        status: "operational",
        hours: 4567,
        createdAt: new Date()
      }
    ];

    equipmentData.forEach(eq => this.equipment.set(eq.id, eq));

    // Seed job data
    const jobsData: Job[] = [
      {
        id: "job1",
        name: "Foundation Excavation",
        location: "Downtown Office Complex - 2nd Ave",
        status: "active",
        totalHours: 156,
        startDate: "2024-03-15",
        expectedEndDate: "2024-04-02",
        endDate: null,
        notes: "Foundation work for new 12-story office building. Requires precision excavation to 4.5m depth.",
        contactName: "Sarah Johnson",
        contactPhone: "(306) 555-0123",
        contactEmail: "sarah.johnson@cityplanning.sk.ca",
        createdAt: new Date()
      },
      {
        id: "job2",
        name: "Concrete Pouring",
        location: "University Bridge Expansion",
        status: "delayed",
        totalHours: 89,
        startDate: "2024-03-20",
        expectedEndDate: "2024-03-28",
        endDate: null,
        notes: "Delayed due to weather conditions and concrete supplier shortage.",
        contactName: "Mike Thompson",
        contactPhone: "(306) 555-0456",
        contactEmail: "m.thompson@bridgeworks.ca",
        createdAt: new Date()
      },
      {
        id: "job3",
        name: "Site Preparation",
        location: "Innovation Place Expansion",
        status: "complete",
        totalHours: 324,
        startDate: "2024-02-01",
        expectedEndDate: "2024-03-10",
        endDate: "2024-03-10",
        notes: "Site preparation completed on schedule. All environmental checks passed.",
        contactName: "Dr. Jennifer Lee",
        contactPhone: "(306) 555-0789",
        contactEmail: "j.lee@innovationplace.ca",
        createdAt: new Date()
      },
      {
        id: "job4",
        name: "Steel Installation",
        location: "Residential Development - Willowgrove",
        status: "active",
        totalHours: 67,
        startDate: "2024-03-25",
        expectedEndDate: "2024-04-15",
        endDate: null,
        notes: "Structural steel installation for multi-family residential complex.",
        contactName: "Robert Chen",
        contactPhone: "(306) 555-0234",
        contactEmail: "r.chen@willowgrove.dev",
        createdAt: new Date()
      },
      {
        id: "job5",
        name: "Road Resurfacing",
        location: "Circle Drive South",
        status: "active",
        totalHours: 245,
        startDate: "2024-04-01",
        expectedEndDate: "2024-04-20",
        endDate: null,
        notes: "Major road resurfacing project. Working nights to minimize traffic disruption.",
        contactName: "Lisa Martinez",
        contactPhone: "(306) 555-0567",
        contactEmail: "l.martinez@saskatoon.ca",
        createdAt: new Date()
      },
      {
        id: "job6",
        name: "Airport Runway Extension",
        location: "Saskatoon Airport",
        status: "active",
        totalHours: 1034,
        startDate: "2024-02-15",
        expectedEndDate: "2024-06-30",
        endDate: null,
        notes: "Major runway extension project to accommodate larger aircraft.",
        contactName: "Captain Dave Wilson",
        contactPhone: "(306) 555-0890",
        contactEmail: "d.wilson@yxeairport.ca",
        createdAt: new Date()
      },
      {
        id: "job7",
        name: "Water Main Replacement",
        location: "Broadway Avenue",
        status: "delayed",
        totalHours: 178,
        startDate: "2024-03-10",
        expectedEndDate: "2024-04-05",
        endDate: null,
        notes: "Delayed due to unexpected heritage pipe discoveries requiring specialized removal.",
        contactName: "Patricia Brown",
        contactPhone: "(306) 555-0345",
        contactEmail: "p.brown@saskatoonwater.ca",
        createdAt: new Date()
      },
      {
        id: "job8",
        name: "Parking Lot Construction",
        location: "Midtown Plaza Extension",
        status: "complete",
        totalHours: 98,
        startDate: "2024-02-20",
        expectedEndDate: "2024-03-15",
        endDate: "2024-03-12",
        notes: "Completed 3 days ahead of schedule. Excellent weather conditions.",
        contactName: "James Park",
        contactPhone: "(306) 555-0678",
        contactEmail: "j.park@midtownplaza.ca",
        createdAt: new Date()
      },
      {
        id: "job9",
        name: "Industrial Warehouse",
        location: "North Industrial Park",
        status: "active",
        totalHours: 456,
        startDate: "2024-03-01",
        expectedEndDate: "2024-05-15",
        endDate: null,
        notes: "Large-scale warehouse construction for agricultural equipment storage.",
        contactName: "Amanda White",
        contactPhone: "(306) 555-0901",
        contactEmail: "a.white@northindustrial.ca",
        createdAt: new Date()
      },
      {
        id: "job10",
        name: "Bridge Maintenance",
        location: "Highway 11 Overpass",
        status: "complete",
        totalHours: 67,
        startDate: "2024-01-15",
        expectedEndDate: "2024-02-01",
        endDate: "2024-01-28",
        notes: "Routine bridge inspection and minor structural repairs completed successfully.",
        contactName: "Tom Anderson",
        contactPhone: "(306) 555-0123",
        contactEmail: "t.anderson@highways.gov.sk.ca",
        createdAt: new Date()
      }
    ];

    jobsData.forEach(job => this.jobs.set(job.id, job));

    // Seed job workers
    const workersData: JobWorker[] = [
      { id: "w1", jobId: "job1", name: "John Smith", hours: 42, startTime: "2024-03-15T07:00:00", endTime: "2024-03-20T15:30:00", createdAt: new Date() },
      { id: "w2", jobId: "job1", name: "Safety Inspector", hours: 28, startTime: "2024-03-16T09:00:00", endTime: "2024-03-19T13:00:00", createdAt: new Date() },
      { id: "w3", jobId: "job2", name: "Mike Johnson", hours: 34, startTime: "2024-03-20T06:00:00", endTime: "2024-03-24T14:00:00", createdAt: new Date() },
      { id: "w4", jobId: "job3", name: "Sarah Wilson", hours: 168, startTime: "2024-02-01T07:00:00", endTime: "2024-03-05T15:00:00", createdAt: new Date() },
      { id: "w5", jobId: "job3", name: "Survey Team", hours: 64, startTime: "2024-02-15T08:00:00", endTime: "2024-02-28T12:00:00", createdAt: new Date() },
      { id: "w6", jobId: "job4", name: "Carlos Rodriguez", hours: 32, startTime: "2024-03-25T07:00:00", endTime: "2024-03-28T15:00:00", createdAt: new Date() },
      { id: "w7", jobId: "job5", name: "Road Crew Team A", hours: 89, startTime: "2024-04-01T06:00:00", endTime: "2024-04-12T14:00:00", createdAt: new Date() },
      { id: "w8", jobId: "job5", name: "Traffic Controller", hours: 45, startTime: "2024-04-02T22:00:00", endTime: "2024-04-11T06:00:00", createdAt: new Date() },
      { id: "w9", jobId: "job6", name: "Airport Construction Lead", hours: 234, startTime: "2024-02-15T07:00:00", endTime: "2024-04-20T15:00:00", createdAt: new Date() },
      { id: "w10", jobId: "job6", name: "Heavy Equipment Operator", hours: 189, startTime: "2024-02-20T06:30:00", endTime: "2024-04-15T14:30:00", createdAt: new Date() },
      { id: "w11", jobId: "job7", name: "Utilities Specialist", hours: 67, startTime: "2024-03-10T08:00:00", endTime: "2024-03-25T16:00:00", createdAt: new Date() },
      { id: "w12", jobId: "job7", name: "Heritage Preservation Expert", hours: 45, startTime: "2024-03-15T09:00:00", endTime: "2024-03-28T17:00:00", createdAt: new Date() },
      { id: "w13", jobId: "job8", name: "Paving Crew", hours: 56, startTime: "2024-02-20T07:00:00", endTime: "2024-03-08T15:00:00", createdAt: new Date() },
      { id: "w14", jobId: "job8", name: "Site Foreman", hours: 42, startTime: "2024-02-20T06:30:00", endTime: "2024-03-12T16:30:00", createdAt: new Date() },
      { id: "w15", jobId: "job9", name: "Warehouse Construction Team", hours: 187, startTime: "2024-03-01T07:00:00", endTime: "2024-04-25T15:00:00", createdAt: new Date() },
      { id: "w16", jobId: "job9", name: "Concrete Specialist", hours: 98, startTime: "2024-03-05T06:00:00", endTime: "2024-04-10T14:00:00", createdAt: new Date() },
      { id: "w17", jobId: "job10", name: "Bridge Inspector", hours: 34, startTime: "2024-01-15T08:00:00", endTime: "2024-01-25T16:00:00", createdAt: new Date() },
      { id: "w18", jobId: "job10", name: "Structural Engineer", hours: 33, startTime: "2024-01-16T09:00:00", endTime: "2024-01-28T17:00:00", createdAt: new Date() }
    ];

    workersData.forEach(worker => this.jobWorkers.set(worker.id, worker));

    // Seed job equipment
    const jobEquipmentData: JobEquipment[] = [
      { id: "je1", jobId: "job1", equipmentId: "eq1", hours: 38, startTime: "2024-03-15T07:30:00", endTime: "2024-03-20T15:00:00", createdAt: new Date() },
      { id: "je15", jobId: "job1", equipmentId: "eq2", hours: 45, startTime: "2024-03-16T08:00:00", endTime: "2024-03-22T16:00:00", createdAt: new Date() },
      { id: "je16", jobId: "job1", equipmentId: "eq4", hours: 52, startTime: "2024-03-17T07:00:00", endTime: "2024-03-25T15:00:00", createdAt: new Date() },
      { id: "je17", jobId: "job1", equipmentId: "eq5", hours: 36, startTime: "2024-03-20T09:00:00", endTime: "2024-03-26T17:00:00", createdAt: new Date() },
      { id: "je2", jobId: "job2", equipmentId: "eq5", hours: 31, startTime: "2024-03-20T06:30:00", endTime: "2024-03-24T13:30:00", createdAt: new Date() },
      { id: "je3", jobId: "job3", equipmentId: "eq4", hours: 142, startTime: "2024-02-01T07:30:00", endTime: "2024-03-05T15:30:00", createdAt: new Date() },
      { id: "je4", jobId: "job4", equipmentId: "eq3", hours: 28, startTime: "2024-03-25T08:00:00", endTime: "2024-03-28T14:00:00", createdAt: new Date() },
      { id: "je5", jobId: "job5", equipmentId: "eq8", hours: 67, startTime: "2024-04-01T06:00:00", endTime: "2024-04-12T14:00:00", createdAt: new Date() },
      { id: "je6", jobId: "job6", equipmentId: "eq6", hours: 234, startTime: "2024-02-15T07:00:00", endTime: "2024-04-20T15:00:00", createdAt: new Date() },
      { id: "je7", jobId: "job6", equipmentId: "eq10", hours: 156, startTime: "2024-02-20T07:00:00", endTime: "2024-04-15T15:00:00", createdAt: new Date() },
      { id: "je8", jobId: "job7", equipmentId: "eq2", hours: 45, startTime: "2024-03-10T08:00:00", endTime: "2024-03-25T16:00:00", createdAt: new Date() },
      { id: "je9", jobId: "job8", equipmentId: "eq5", hours: 47, startTime: "2024-02-20T07:30:00", endTime: "2024-03-08T15:30:00", createdAt: new Date() },
      { id: "je10", jobId: "job8", equipmentId: "eq8", hours: 32, startTime: "2024-02-25T06:00:00", endTime: "2024-03-12T14:00:00", createdAt: new Date() },
      { id: "je11", jobId: "job9", equipmentId: "eq9", hours: 89, startTime: "2024-03-01T07:30:00", endTime: "2024-04-10T15:30:00", createdAt: new Date() },
      { id: "je12", jobId: "job9", equipmentId: "eq4", hours: 123, startTime: "2024-03-05T07:30:00", endTime: "2024-04-25T15:30:00", createdAt: new Date() },
      { id: "je13", jobId: "job10", equipmentId: "eq7", hours: 25, startTime: "2024-01-15T08:00:00", endTime: "2024-01-25T16:00:00", createdAt: new Date() },
      { id: "je14", jobId: "job10", equipmentId: "eq2", hours: 18, startTime: "2024-01-20T09:00:00", endTime: "2024-01-28T17:00:00", createdAt: new Date() }
    ];

    jobEquipmentData.forEach(je => this.jobEquipment.set(je.id, je));

    // Seed maintenance records
    const maintenanceData: MaintenanceRecord[] = [
      {
        id: "m1",
        equipmentId: "eq1",
        date: "2024-03-20",
        type: "routine",
        description: "Hydraulic fluid change and filter replacement",
        cost: 45000, // $450.00
        performedBy: "Mike's Equipment Service",
        nextMaintenanceDate: "2024-06-20",
        pictures: ["https://example.com/maintenance1.jpg"],
        notes: "Found minor hydraulic leak, sealed during maintenance",
        createdAt: new Date()
      },
      {
        id: "m2",
        equipmentId: "eq1",
        date: "2024-02-15",
        type: "repair",
        description: "Track chain replacement",
        cost: 125000, // $1,250.00
        performedBy: "CAT Authorized Service",
        nextMaintenanceDate: null,
        pictures: ["https://example.com/repair1.jpg", "https://example.com/repair2.jpg"],
        notes: "Left track chain worn beyond acceptable limits. Replaced both chains for consistency.",
        createdAt: new Date()
      },
      {
        id: "m3",
        equipmentId: "eq2",
        date: "2024-03-10",
        type: "inspection",
        description: "Annual safety inspection",
        cost: 15000, // $150.00
        performedBy: "State Safety Inspector",
        nextMaintenanceDate: "2025-03-10",
        pictures: [],
        notes: "All safety systems operational. Certificate renewed.",
        createdAt: new Date()
      },
      {
        id: "m4",
        equipmentId: "eq3",
        date: "2024-03-05",
        type: "routine",
        description: "Cable inspection and lubrication",
        cost: 25000, // $250.00
        performedBy: "Tower Crane Services",
        nextMaintenanceDate: "2024-04-05",
        pictures: ["https://example.com/crane_maintenance.jpg"],
        notes: "Minor cable fraying noted on secondary line. Monitor closely.",
        createdAt: new Date()
      }
    ];

    maintenanceData.forEach(record => this.maintenanceRecords.set(record.id, record));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllEquipment(): Promise<Equipment[]> {
    return Array.from(this.equipment.values());
  }

  async getEquipment(id: string): Promise<Equipment | undefined> {
    return this.equipment.get(id);
  }

  async createEquipment(insertEquipment: InsertEquipment): Promise<Equipment> {
    const id = randomUUID();
    const equipment: Equipment = { ...insertEquipment, id, createdAt: new Date() };
    this.equipment.set(id, equipment);
    return equipment;
  }

  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values());
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobWithDetails(id: string): Promise<JobWithDetails | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const workers = await this.getJobWorkers(id);
    const equipment = await this.getJobEquipment(id);

    return {
      ...job,
      workers,
      equipment
    };
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = { 
      ...insertJob, 
      id, 
      createdAt: new Date(),
      endDate: insertJob.endDate || null,
      expectedEndDate: insertJob.expectedEndDate || null,
      notes: insertJob.notes || null,
      contactName: insertJob.contactName || null,
      contactPhone: insertJob.contactPhone || null,
      contactEmail: insertJob.contactEmail || null
    };
    this.jobs.set(id, job);
    return job;
  }

  async getJobWorkers(jobId: string): Promise<JobWorker[]> {
    return Array.from(this.jobWorkers.values()).filter(worker => worker.jobId === jobId);
  }

  async createJobWorker(insertWorker: InsertJobWorker): Promise<JobWorker> {
    const id = randomUUID();
    const worker: JobWorker = { ...insertWorker, id, createdAt: new Date() };
    this.jobWorkers.set(id, worker);
    return worker;
  }

  async getJobEquipment(jobId: string): Promise<(JobEquipment & { equipmentName: string })[]> {
    const jobEquipment = Array.from(this.jobEquipment.values()).filter(je => je.jobId === jobId);
    
    return jobEquipment.map(je => {
      const equipment = this.equipment.get(je.equipmentId);
      return {
        ...je,
        equipmentName: equipment?.name || 'Unknown Equipment'
      };
    });
  }

  async createJobEquipment(insertEquipment: InsertJobEquipment): Promise<JobEquipment> {
    const id = randomUUID();
    const equipment: JobEquipment = { ...insertEquipment, id, createdAt: new Date() };
    this.jobEquipment.set(id, equipment);
    return equipment;
  }

  async getEquipmentWithMaintenance(id: string): Promise<EquipmentWithMaintenance | undefined> {
    const equipment = this.equipment.get(id);
    if (!equipment) return undefined;

    const maintenanceHistory = await this.getMaintenanceRecords(id);
    
    // Find next maintenance due date
    const nextMaintenanceDue = maintenanceHistory
      .filter(record => record.nextMaintenanceDate)
      .map(record => record.nextMaintenanceDate!)
      .sort()
      .find(date => new Date(date) > new Date());

    return {
      ...equipment,
      maintenanceHistory: maintenanceHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      nextMaintenanceDue: nextMaintenanceDue || null
    };
  }

  async getMaintenanceRecords(equipmentId: string): Promise<MaintenanceRecord[]> {
    return Array.from(this.maintenanceRecords.values()).filter(record => record.equipmentId === equipmentId);
  }

  async createMaintenanceRecord(insertRecord: InsertMaintenanceRecord): Promise<MaintenanceRecord> {
    const id = randomUUID();
    const record: MaintenanceRecord = { 
      ...insertRecord, 
      id, 
      createdAt: new Date(),
      notes: insertRecord.notes || null,
      cost: insertRecord.cost || null,
      performedBy: insertRecord.performedBy || null,
      nextMaintenanceDate: insertRecord.nextMaintenanceDate || null,
      pictures: insertRecord.pictures || null
    };
    this.maintenanceRecords.set(id, record);
    return record;
  }

  // Custom column methods
  async getCustomColumns(tableType: 'equipment' | 'jobs'): Promise<CustomColumn[]> {
    return Array.from(this.customColumns.values()).filter(col => col.tableType === tableType);
  }

  async createCustomColumn(insertColumn: InsertCustomColumn): Promise<CustomColumn> {
    const id = randomUUID();
    const column: CustomColumn = { 
      ...insertColumn, 
      id, 
      createdAt: new Date(),
      columnType: insertColumn.columnType || 'text',
      columnOrder: insertColumn.columnOrder || 0,
      isVisible: insertColumn.isVisible ?? 1
    };
    this.customColumns.set(id, column);
    return column;
  }

  async updateCustomColumn(id: string, updates: Partial<CustomColumn>): Promise<CustomColumn> {
    const column = this.customColumns.get(id);
    if (!column) throw new Error(`Custom column with id ${id} not found`);
    
    const updatedColumn = { ...column, ...updates };
    this.customColumns.set(id, updatedColumn);
    return updatedColumn;
  }

  async deleteCustomColumn(id: string): Promise<void> {
    this.customColumns.delete(id);
    // Also delete all associated data
    const entriesToDelete = Array.from(this.customColumnData.entries())
      .filter(([_, data]) => data.columnId === id)
      .map(([dataId]) => dataId);
    
    entriesToDelete.forEach(dataId => this.customColumnData.delete(dataId));
  }

  // Custom column data methods
  async getCustomColumnData(recordId: string): Promise<CustomColumnData[]> {
    return Array.from(this.customColumnData.values()).filter(data => data.recordId === recordId);
  }

  async setCustomColumnData(insertData: InsertCustomColumnData): Promise<CustomColumnData> {
    // Check if data already exists for this column and record
    const existingDataId = Array.from(this.customColumnData.entries())
      .find(([_, data]) => data.columnId === insertData.columnId && data.recordId === insertData.recordId)
      ?.[0];

    if (existingDataId) {
      // Update existing data
      const existingData = this.customColumnData.get(existingDataId)!;
      const updatedData = { ...existingData, value: insertData.value || null };
      this.customColumnData.set(existingDataId, updatedData);
      return updatedData;
    } else {
      // Create new data
      const id = randomUUID();
      const data: CustomColumnData = { 
        ...insertData, 
        id, 
        createdAt: new Date(),
        value: insertData.value || null
      };
      this.customColumnData.set(id, data);
      return data;
    }
  }

  // Custom view methods
  async getCustomViews(tableType: 'equipment' | 'jobs'): Promise<CustomView[]> {
    return Array.from(this.customViews.values())
      .filter(view => view.tableType === tableType)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createCustomView(view: InsertCustomView): Promise<CustomView> {
    const id = randomUUID();
    const newView: CustomView = {
      ...view,
      id,
      createdAt: new Date(),
      columnVisibility: view.columnVisibility || null,
      sortBy: view.sortBy || null,
      sortOrder: view.sortOrder || null
    };
    
    this.customViews.set(id, newView);
    return newView;
  }

  async updateCustomView(id: string, updates: Partial<CustomView>): Promise<CustomView> {
    const existingView = this.customViews.get(id);
    if (!existingView) {
      throw new Error(`Custom view with id ${id} not found`);
    }
    
    const updatedView = { ...existingView, ...updates };
    this.customViews.set(id, updatedView);
    return updatedView;
  }

  async deleteCustomView(id: string): Promise<void> {
    this.customViews.delete(id);
  }

  // Enhanced methods with custom data
  async getAllEquipmentWithCustomData(): Promise<EquipmentWithCustomData[]> {
    const equipment = Array.from(this.equipment.values());
    const result: EquipmentWithCustomData[] = [];

    for (const eq of equipment) {
      const customData = await this.getCustomColumnData(eq.id);
      const customDataMap: { [columnId: string]: string } = {};
      
      for (const data of customData) {
        customDataMap[data.columnId] = data.value || '';
      }

      result.push({
        ...eq,
        customData: customDataMap
      });
    }

    return result;
  }

  async getAllJobsWithCustomData(): Promise<JobWithCustomData[]> {
    const jobs = Array.from(this.jobs.values());
    const result: JobWithCustomData[] = [];

    for (const job of jobs) {
      const customData = await this.getCustomColumnData(job.id);
      const customDataMap: { [columnId: string]: string } = {};
      
      for (const data of customData) {
        customDataMap[data.columnId] = data.value || '';
      }

      result.push({
        ...job,
        customData: customDataMap
      });
    }

    return result;
  }
}

export const storage = new MemStorage();
