import { z } from "zod";

/**
 * User model
 *
 * We keep this simple and in-memory for now. In the future this can
 * be backed by a real database using drizzle.
 */
export const insertUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(4),
});

export type InsertUser = z.infer<typeof insertUserSchema>;

export interface User {
  id: string;
  username: string;
  password: string;
}

/**
 * Folder and biodata document models
 * Used to build an Overleaf-like folder/document structure.
 */
export interface Folder {
  id: string;
  userId: string;
  name: string;
  parentId?: string | null;
}

export interface BiodataDocument {
  id: string;
  userId: string;
  name: string;
  folderId?: string | null;
  /**
   * Raw biodata data as captured from the client.
   * This is intentionally untyped to keep the storage generic.
   */
  data: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface FolderTreeResponse {
  folders: Folder[];
  documents: BiodataDocument[];
}
