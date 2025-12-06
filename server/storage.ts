import {
  type User,
  type InsertUser,
  type Folder,
  type BiodataDocument,
} from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Folder & biodata document operations
  listFolderTree(userId: string): Promise<{
    folders: Folder[];
    documents: BiodataDocument[];
  }>;
  createFolder(
    userId: string,
    name: string,
    parentId?: string | null,
  ): Promise<Folder>;
  createDocument(
    userId: string,
    name: string,
    data: unknown,
    folderId?: string | null,
  ): Promise<BiodataDocument>;
  updateDocument(
    userId: string,
    id: string,
    update: Partial<Pick<BiodataDocument, "name" | "data" | "folderId">>,
  ): Promise<BiodataDocument | undefined>;
  getDocument(
    userId: string,
    id: string,
  ): Promise<BiodataDocument | undefined>;
  deleteFolder(
    userId: string,
    id: string,
  ): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private folders: Map<string, Folder>;
  private documents: Map<string, BiodataDocument>;

  constructor() {
    this.users = new Map();
    this.folders = new Map();
    this.documents = new Map();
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

  async listFolderTree(userId: string) {
    const folders = Array.from(this.folders.values()).filter(
      (f) => f.userId === userId,
    );
    const documents = Array.from(this.documents.values()).filter(
      (d) => d.userId === userId,
    );
    return { folders, documents };
  }

  async createFolder(
    userId: string,
    name: string,
    parentId?: string | null,
  ): Promise<Folder> {
    const folder: Folder = {
      id: randomUUID(),
      userId,
      name,
      parentId: parentId ?? null,
    };
    this.folders.set(folder.id, folder);
    return folder;
  }

  async createDocument(
    userId: string,
    name: string,
    data: unknown,
    folderId?: string | null,
  ): Promise<BiodataDocument> {
    const now = new Date().toISOString();
    const doc: BiodataDocument = {
      id: randomUUID(),
      userId,
      name,
      folderId: folderId ?? null,
      data,
      createdAt: now,
      updatedAt: now,
    };
    this.documents.set(doc.id, doc);
    return doc;
  }

  async updateDocument(
    userId: string,
    id: string,
    update: Partial<Pick<BiodataDocument, "name" | "data" | "folderId">>,
  ): Promise<BiodataDocument | undefined> {
    const existing = this.documents.get(id);
    if (!existing || existing.userId !== userId) return undefined;
    const updated: BiodataDocument = {
      ...existing,
      ...update,
      folderId:
        update.folderId === undefined ? existing.folderId : update.folderId,
      updatedAt: new Date().toISOString(),
    };
    this.documents.set(id, updated);
    return updated;
  }

  async getDocument(
    userId: string,
    id: string,
  ): Promise<BiodataDocument | undefined> {
    const doc = this.documents.get(id);
    if (!doc || doc.userId !== userId) return undefined;
    return doc;
  }

  async deleteFolder(userId: string, id: string): Promise<void> {
    const folder = this.folders.get(id);
    if (!folder || folder.userId !== userId) return;

    // Move documents in this folder to root
    for (const doc of this.documents.values()) {
      if (doc.userId === userId && doc.folderId === id) {
        doc.folderId = null;
      }
    }

    this.folders.delete(id);
  }
}

export const storage = new MemStorage();
