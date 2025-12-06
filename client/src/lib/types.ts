import { z } from "zod";

export const customFieldSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
});

export type CustomField = z.infer<typeof customFieldSchema>;

export const biodataSchema = z.object({
  photo: z.string().optional(),

  fullName: z.string().min(1, "Full Name is required"),
  dob: z.string().min(1, "Date of Birth is required"),
  birthTime: z.string().optional(),
  birthPlace: z.string().optional(),
  height: z.string().optional(),
  complexion: z.string().optional(),
  education: z.string().optional(),
  occupation: z.string().optional(),
  income: z.string().optional(),
  
  fatherName: z.string().optional(),
  fatherOccupation: z.string().optional(),
  motherName: z.string().optional(),
  motherOccupation: z.string().optional(),
  siblings: z.string().optional(),
  familyType: z.string().optional(),
  familyStatus: z.string().optional(),
  gotra: z.string().optional(),
  caste: z.string().optional(),

  contactNumber: z.string().min(1, "Contact number is required"),
  email: z.string().optional(),
  address: z.string().optional(),

  partnerExpectations: z.string().optional(),

  customFields: z.array(customFieldSchema).optional(),
});

export type BiodataValues = z.infer<typeof biodataSchema>;

export interface DynamicField {
  id: string;
  label: string;
  value: string;
}

export interface TemplateData {
  photo?: string;
  fullName?: string;
  dob?: string;
  birthTime?: string;
  birthPlace?: string;
  height?: string;
  complexion?: string;
  education?: string;
  occupation?: string;
  income?: string;
  fatherName?: string;
  fatherOccupation?: string;
  motherName?: string;
  motherOccupation?: string;
  siblings?: string;
  familyType?: string;
  familyStatus?: string;
  gotra?: string;
  caste?: string;
  contactNumber?: string;
  email?: string;
  address?: string;
  partnerExpectations?: string;
  personalFields?: DynamicField[];
  familyFields?: DynamicField[];
  contactFields?: DynamicField[];
  customFields?: CustomField[];
  [key: string]: any;
}

// API types for auth and biodata tree
export interface ApiUser {
  id: string;
  username: string;
}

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
  data: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface FolderTreeResponse {
  folders: Folder[];
  documents: BiodataDocument[];
}
