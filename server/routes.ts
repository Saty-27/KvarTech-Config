import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { projectSchema, pageSchema, elementSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/projects", async (_req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = projectSchema.omit({ id: true }).parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      res.status(400).json({ error: "Invalid project data" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.updateProject(req.params.id, req.body);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  app.get("/api/projects/:projectId/pages/:pageId", async (req, res) => {
    try {
      const page = await storage.getPage(req.params.projectId, req.params.pageId);
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch page" });
    }
  });

  app.post("/api/projects/:projectId/pages", async (req, res) => {
    try {
      const validatedData = pageSchema.omit({ id: true }).parse(req.body);
      const page = await storage.createPage(req.params.projectId, validatedData);
      if (!page) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.status(201).json(page);
    } catch (error) {
      res.status(400).json({ error: "Invalid page data" });
    }
  });

  app.patch("/api/projects/:projectId/pages/:pageId", async (req, res) => {
    try {
      const page = await storage.updatePage(req.params.projectId, req.params.pageId, req.body);
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: "Failed to update page" });
    }
  });

  app.delete("/api/projects/:projectId/pages/:pageId", async (req, res) => {
    try {
      const deleted = await storage.deletePage(req.params.projectId, req.params.pageId);
      if (!deleted) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete page" });
    }
  });

  app.post("/api/projects/:projectId/pages/:pageId/elements", async (req, res) => {
    try {
      const validatedData = elementSchema.omit({ id: true }).parse(req.body);
      const element = await storage.createElement(
        req.params.projectId, 
        req.params.pageId, 
        validatedData
      );
      if (!element) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.status(201).json(element);
    } catch (error) {
      res.status(400).json({ error: "Invalid element data" });
    }
  });

  app.patch("/api/projects/:projectId/pages/:pageId/elements/:elementId", async (req, res) => {
    try {
      const element = await storage.updateElement(
        req.params.projectId, 
        req.params.pageId, 
        req.params.elementId, 
        req.body
      );
      if (!element) {
        return res.status(404).json({ error: "Element not found" });
      }
      res.json(element);
    } catch (error) {
      res.status(500).json({ error: "Failed to update element" });
    }
  });

  app.delete("/api/projects/:projectId/pages/:pageId/elements/:elementId", async (req, res) => {
    try {
      const deleted = await storage.deleteElement(
        req.params.projectId, 
        req.params.pageId, 
        req.params.elementId
      );
      if (!deleted) {
        return res.status(404).json({ error: "Element not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete element" });
    }
  });

  return httpServer;
}
