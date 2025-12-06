import { z } from "zod";

export type FieldType = "text" | "number" | "date" | "select" | "textarea";

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormFieldSchema {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: SelectOption[];
  defaultValue?: string;
  section?: string;
}

export interface FormSection {
  id: string;
  title: string;
  order: number;
}

export interface FormSchema {
  sections: FormSection[];
  fields: FormFieldSchema[];
}

export const defaultSections: FormSection[] = [
  { id: "personal", title: "Personal Details", order: 0 },
  { id: "family", title: "Family Details", order: 1 },
  { id: "contact", title: "Contact Details", order: 2 },
  { id: "custom", title: "Additional Information", order: 3 },
];

export const defaultFormFields: FormFieldSchema[] = [
  { id: "fullName", type: "text", label: "Full Name", placeholder: "e.g. Aditi Sharma", required: true, section: "personal" },
  { id: "dob", type: "text", label: "Date of Birth", placeholder: "DD/MM/YYYY", required: true, section: "personal" },
  { id: "birthTime", type: "text", label: "Time of Birth", placeholder: "e.g. 10:30 AM", section: "personal" },
  { id: "birthPlace", type: "text", label: "Place of Birth", placeholder: "e.g. Mumbai", section: "personal" },
  { id: "height", type: "text", label: "Height", placeholder: "e.g. 5'6\"", section: "personal" },
  { id: "complexion", type: "select", label: "Complexion", options: [
    { value: "fair", label: "Fair" },
    { value: "wheatish", label: "Wheatish" },
    { value: "dusky", label: "Dusky" },
  ], section: "personal" },
  { id: "education", type: "text", label: "Education", placeholder: "e.g. MBA from IIM", section: "personal" },
  { id: "occupation", type: "text", label: "Occupation", placeholder: "e.g. Software Engineer", section: "personal" },
  { id: "income", type: "text", label: "Annual Income", placeholder: "e.g. 18 LPA", section: "personal" },
  
  { id: "fatherName", type: "text", label: "Father's Name", placeholder: "e.g. Mr. Rajesh Sharma", section: "family" },
  { id: "fatherOccupation", type: "text", label: "Father's Occupation", placeholder: "e.g. Businessman", section: "family" },
  { id: "motherName", type: "text", label: "Mother's Name", placeholder: "e.g. Mrs. Sunita Sharma", section: "family" },
  { id: "motherOccupation", type: "text", label: "Mother's Occupation", placeholder: "e.g. Homemaker", section: "family" },
  { id: "siblings", type: "text", label: "Siblings", placeholder: "e.g. 1 Elder Brother", section: "family" },
  { id: "caste", type: "text", label: "Caste", placeholder: "e.g. Brahmin", section: "family" },
  { id: "gotra", type: "text", label: "Gotra", placeholder: "e.g. Bharadwaj", section: "family" },
  
  { id: "contactNumber", type: "text", label: "Mobile Number", placeholder: "+91 98765 43210", required: true, section: "contact" },
  { id: "email", type: "text", label: "Email Address", placeholder: "email@example.com", section: "contact" },
  { id: "address", type: "textarea", label: "Residential Address", placeholder: "Full address...", section: "contact" },
];

export function createDefaultFormSchema(): FormSchema {
  return {
    sections: [...defaultSections],
    fields: [...defaultFormFields],
  };
}

export function generateFieldId(): string {
  return `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function createNewField(type: FieldType, section: string): FormFieldSchema {
  const baseField: FormFieldSchema = {
    id: generateFieldId(),
    type,
    label: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
    section,
  };

  if (type === "select") {
    baseField.options = [
      { value: "option1", label: "Option 1" },
      { value: "option2", label: "Option 2" },
    ];
  }

  if (type === "textarea") {
    baseField.placeholder = "Enter text...";
  }

  return baseField;
}

export type FormData = Record<string, string>;

export function createFormDataFromSchema(schema: FormSchema, existingData?: FormData): FormData {
  const data: FormData = {};
  schema.fields.forEach(field => {
    data[field.id] = existingData?.[field.id] || field.defaultValue || "";
  });
  return data;
}
