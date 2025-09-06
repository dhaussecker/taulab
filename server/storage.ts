import { 
  type User, 
  type Equipment, 
  type Job, 
  type JobWorker, 
  type JobEquipment,
  type JobWithDetails,
  type InsertUser,
  type InsertEquipment,
  type InsertJob,
  type InsertJobWorker,
  type InsertJobEquipment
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
  createEquipment(equipment: InsertEquipment): Promise<Equipment>;
  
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private equipment: Map<string, Equipment> = new Map();
  private jobs: Map<string, Job> = new Map();
  private jobWorkers: Map<string, JobWorker> = new Map();
  private jobEquipment: Map<string, JobEquipment> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed equipment data
    const equipmentData: Equipment[] = [
      {
        id: "eq1",
        name: "Excavator CAT 320",
        location: "Site Alpha - Zone 3",
        status: "close-maintenance",
        hours: 1847,
        createdAt: new Date()
      },
      {
        id: "eq2",
        name: "Drill Rig DR-40",
        location: "Site Beta - Zone 1", 
        status: "operational",
        hours: 923,
        createdAt: new Date()
      },
      {
        id: "eq3",
        name: "Crane TC-6013",
        location: "Site Gamma - Zone 2",
        status: "near-maintenance",
        hours: 1654,
        createdAt: new Date()
      },
      {
        id: "eq4",
        name: "Loader WL-544",
        location: "Site Delta - Zone 4",
        status: "operational",
        hours: 756,
        createdAt: new Date()
      },
      {
        id: "eq5",
        name: "Compactor CC-24",
        location: "Site Alpha - Zone 1",
        status: "operational",
        hours: 412,
        createdAt: new Date()
      }
    ];

    equipmentData.forEach(eq => this.equipment.set(eq.id, eq));

    // Seed job data
    const jobsData: Job[] = [
      {
        id: "job1",
        name: "Foundation Excavation",
        location: "Site Alpha - Building A",
        status: "active",
        totalHours: 156,
        startDate: "2024-03-15",
        expectedEndDate: "2024-04-02",
        endDate: null,
        notes: "Foundation work for new laboratory building. Requires precision excavation to 3.2m depth.",
        createdAt: new Date()
      },
      {
        id: "job2",
        name: "Concrete Pouring",
        location: "Site Beta - Phase 2",
        status: "delayed",
        totalHours: 89,
        startDate: "2024-03-20",
        expectedEndDate: "2024-03-28",
        endDate: null,
        notes: "Delayed due to weather conditions. Concrete supplier shortage.",
        createdAt: new Date()
      },
      {
        id: "job3",
        name: "Site Preparation",
        location: "Site Gamma - Zone 1",
        status: "complete",
        totalHours: 324,
        startDate: "2024-02-01",
        expectedEndDate: "2024-03-10",
        endDate: "2024-03-10",
        notes: "Site preparation completed on schedule. All environmental checks passed.",
        createdAt: new Date()
      },
      {
        id: "job4",
        name: "Steel Installation",
        location: "Site Delta - Building B",
        status: "active",
        totalHours: 67,
        startDate: "2024-03-25",
        expectedEndDate: "2024-04-15",
        endDate: null,
        notes: "Structural steel installation for laboratory equipment mounting.",
        createdAt: new Date()
      }
    ];

    jobsData.forEach(job => this.jobs.set(job.id, job));

    // Seed job workers
    const workersData: JobWorker[] = [
      { id: "w1", jobId: "job1", name: "John Smith", hours: 42, startTime: "07:00", endTime: "15:30", createdAt: new Date() },
      { id: "w2", jobId: "job1", name: "Safety Inspector", hours: 28, startTime: "09:00", endTime: "13:00", createdAt: new Date() },
      { id: "w3", jobId: "job2", name: "Mike Johnson", hours: 34, startTime: "06:00", endTime: "14:00", createdAt: new Date() },
      { id: "w4", jobId: "job3", name: "Sarah Wilson", hours: 168, startTime: "07:00", endTime: "15:00", createdAt: new Date() },
      { id: "w5", jobId: "job3", name: "Survey Team", hours: 64, startTime: "08:00", endTime: "12:00", createdAt: new Date() },
      { id: "w6", jobId: "job4", name: "Carlos Rodriguez", hours: 32, startTime: "07:00", endTime: "15:00", createdAt: new Date() }
    ];

    workersData.forEach(worker => this.jobWorkers.set(worker.id, worker));

    // Seed job equipment
    const jobEquipmentData: JobEquipment[] = [
      { id: "je1", jobId: "job1", equipmentId: "eq1", hours: 38, startTime: "07:30", endTime: "15:00", createdAt: new Date() },
      { id: "je2", jobId: "job2", equipmentId: "eq5", hours: 31, startTime: "06:30", endTime: "13:30", createdAt: new Date() },
      { id: "je3", jobId: "job3", equipmentId: "eq4", hours: 142, startTime: "07:30", endTime: "15:30", createdAt: new Date() },
      { id: "je4", jobId: "job4", equipmentId: "eq3", hours: 28, startTime: "08:00", endTime: "14:00", createdAt: new Date() }
    ];

    jobEquipmentData.forEach(je => this.jobEquipment.set(je.id, je));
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
    const job: Job = { ...insertJob, id, createdAt: new Date() };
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
}

export const storage = new MemStorage();
