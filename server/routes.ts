import type { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import MemoryStoreFactory from "memorystore";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  type FolderTreeResponse,
} from "@shared/schema";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

const MemoryStore = MemoryStoreFactory(session);

function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void | Response {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // Sessions
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "dev-secret-change-me",
      resave: false,
      saveUninitialized: false,
      store: new MemoryStore({
        checkPeriod: 24 * 60 * 60 * 1000,
      }),
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  // --- Auth routes ---
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.parse(req.body);

      const existing = await storage.getUserByUsername(parsed.username);
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // NOTE: For simplicity we store the password as-is.
      // Replace with proper hashing (e.g. bcrypt) for production.
      const user = await storage.createUser(parsed);
      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Invalid data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body ?? {};
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    const user = await storage.getUserByUsername(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    req.session.userId = user.id;
    res.json({ id: user.id, username: user.username });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ ok: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(200).json({ user: null });
    }
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(200).json({ user: null });
    }
    res.json({ user: { id: user.id, username: user.username } });
  });

  // --- Folder & biodata routes (Overleaf-style structure) ---
  app.get(
    "/api/biodata/tree",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const tree = await storage.listFolderTree(userId);
      const payload: FolderTreeResponse = tree;
      res.json(payload);
    },
  );

  app.post(
    "/api/biodata/folders",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const { name, parentId } = req.body ?? {};
      if (!name) {
        return res.status(400).json({ message: "Folder name is required" });
      }

      const folder = await storage.createFolder(userId, name, parentId ?? null);
      res.json(folder);
    },
  );

  app.patch(
    "/api/biodata/folders/:id",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const { id } = req.params;
      const { name } = req.body ?? {};
      if (!name) {
        return res.status(400).json({ message: "Folder name is required" });
      }
      const tree = await storage.listFolderTree(userId);
      const folder = tree.folders.find((f) => f.id === id);
      if (!folder) {
        return res.status(404).json({ message: "Folder not found" });
      }
      folder.name = name;
      res.json(folder);
    },
  );

  app.delete(
    "/api/biodata/folders/:id",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const { id } = req.params;
      await storage.deleteFolder(userId, id);
      res.json({ ok: true });
    },
  );

  app.post(
    "/api/biodata/documents",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const { name, data, folderId } = req.body ?? {};
      if (!name) {
        return res.status(400).json({ message: "Document name is required" });
      }

      const doc = await storage.createDocument(
        userId,
        name,
        data ?? {},
        folderId ?? null,
      );
      res.json(doc);
    },
  );

  app.get(
    "/api/biodata/documents/:id",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const { id } = req.params;
      const doc = await storage.getDocument(userId, id);
      if (!doc) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(doc);
    },
  );

  app.put(
    "/api/biodata/documents/:id",
    requireAuth,
    async (req: Request, res: Response) => {
      const userId = req.session.userId!;
      const { id } = req.params;
      const { name, data, folderId } = req.body ?? {};

      const updated = await storage.updateDocument(userId, id, {
        name,
        data,
        folderId,
      });

      if (!updated) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.json(updated);
    },
  );

  return httpServer;
}
