import { type User, type InsertUser, type EditorProject, type EditorPage, type EditorElement } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getProject(id: string): Promise<EditorProject | undefined>;
  getAllProjects(): Promise<EditorProject[]>;
  createProject(project: Omit<EditorProject, "id">): Promise<EditorProject>;
  updateProject(id: string, project: Partial<EditorProject>): Promise<EditorProject | undefined>;
  deleteProject(id: string): Promise<boolean>;
  
  getPage(projectId: string, pageId: string): Promise<EditorPage | undefined>;
  createPage(projectId: string, page: Omit<EditorPage, "id">): Promise<EditorPage | undefined>;
  updatePage(projectId: string, pageId: string, page: Partial<EditorPage>): Promise<EditorPage | undefined>;
  deletePage(projectId: string, pageId: string): Promise<boolean>;
  
  createElement(projectId: string, pageId: string, element: Omit<EditorElement, "id">): Promise<EditorElement | undefined>;
  updateElement(projectId: string, pageId: string, elementId: string, element: Partial<EditorElement>): Promise<EditorElement | undefined>;
  deleteElement(projectId: string, pageId: string, elementId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, EditorProject>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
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

  async getProject(id: string): Promise<EditorProject | undefined> {
    return this.projects.get(id);
  }

  async getAllProjects(): Promise<EditorProject[]> {
    return Array.from(this.projects.values());
  }

  async createProject(projectData: Omit<EditorProject, "id">): Promise<EditorProject> {
    const id = randomUUID();
    const project: EditorProject = { ...projectData, id };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<EditorProject>): Promise<EditorProject | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    
    const updatedProject = { ...project, ...updates, id };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  async getPage(projectId: string, pageId: string): Promise<EditorPage | undefined> {
    const project = this.projects.get(projectId);
    if (!project) return undefined;
    return project.pages.find(p => p.id === pageId);
  }

  async createPage(projectId: string, pageData: Omit<EditorPage, "id">): Promise<EditorPage | undefined> {
    const project = this.projects.get(projectId);
    if (!project) return undefined;

    const page: EditorPage = { ...pageData, id: randomUUID() };
    project.pages.push(page);
    this.projects.set(projectId, project);
    return page;
  }

  async updatePage(projectId: string, pageId: string, updates: Partial<EditorPage>): Promise<EditorPage | undefined> {
    const project = this.projects.get(projectId);
    if (!project) return undefined;

    const pageIndex = project.pages.findIndex(p => p.id === pageId);
    if (pageIndex === -1) return undefined;

    project.pages[pageIndex] = { ...project.pages[pageIndex], ...updates, id: pageId };
    this.projects.set(projectId, project);
    return project.pages[pageIndex];
  }

  async deletePage(projectId: string, pageId: string): Promise<boolean> {
    const project = this.projects.get(projectId);
    if (!project) return false;

    const pageIndex = project.pages.findIndex(p => p.id === pageId);
    if (pageIndex === -1) return false;

    project.pages.splice(pageIndex, 1);
    this.projects.set(projectId, project);
    return true;
  }

  async createElement(projectId: string, pageId: string, elementData: Omit<EditorElement, "id">): Promise<EditorElement | undefined> {
    const project = this.projects.get(projectId);
    if (!project) return undefined;

    const page = project.pages.find(p => p.id === pageId);
    if (!page) return undefined;

    const element: EditorElement = { ...elementData, id: randomUUID() };
    page.elements.push(element);
    this.projects.set(projectId, project);
    return element;
  }

  async updateElement(projectId: string, pageId: string, elementId: string, updates: Partial<EditorElement>): Promise<EditorElement | undefined> {
    const project = this.projects.get(projectId);
    if (!project) return undefined;

    const page = project.pages.find(p => p.id === pageId);
    if (!page) return undefined;

    const elementIndex = page.elements.findIndex(e => e.id === elementId);
    if (elementIndex === -1) return undefined;

    page.elements[elementIndex] = { ...page.elements[elementIndex], ...updates, id: elementId };
    this.projects.set(projectId, project);
    return page.elements[elementIndex];
  }

  async deleteElement(projectId: string, pageId: string, elementId: string): Promise<boolean> {
    const project = this.projects.get(projectId);
    if (!project) return false;

    const page = project.pages.find(p => p.id === pageId);
    if (!page) return false;

    const elementIndex = page.elements.findIndex(e => e.id === elementId);
    if (elementIndex === -1) return false;

    page.elements.splice(elementIndex, 1);
    this.projects.set(projectId, project);
    return true;
  }
}

export const storage = new MemStorage();
