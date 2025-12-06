import { useState, useMemo, useEffect } from "react";
import { FormBuilder } from "@/components/form-builder";
import { TemplateClassic } from "@/components/templates/template-classic";
import { TemplateRoyal } from "@/components/templates/template-royal";
import { TemplateModern } from "@/components/templates/template-modern";
import { TemplateMinimal } from "@/components/templates/template-minimal";
import { FormFieldSchema, FormData, defaultFormFields } from "@/lib/form-schema";
import { TemplateData } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { BiodataDocument } from "@/lib/types";

const initialFormData: FormData = {
  fullName: "Aarav Patel",
  dob: "15th August 1995",
  birthTime: "10:30 AM",
  birthPlace: "Ahmedabad, Gujarat",
  height: "5'10\"",
  complexion: "fair",
  education: "B.Tech in Computer Science, IIT Bombay",
  occupation: "Senior Software Engineer at Microsoft",
  income: "35 LPA",
  fatherName: "Mr. Vikram Patel",
  fatherOccupation: "Businessman (Textiles)",
  motherName: "Mrs. Anjali Patel",
  motherOccupation: "Homemaker",
  siblings: "1 Younger Sister (Studying)",
  caste: "Patidar",
  gotra: "Kashyap",
  contactNumber: "+91 98765 43210",
  email: "aarav.patel@example.com",
  address: "42, Gokuldham Society, Powder Gali, Ahmedabad",
};

async function fetchDocument(id: string): Promise<BiodataDocument> {
  const res = await fetch(`/api/biodata/documents/${id}`, {
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error("Failed to load biodata");
  }
  return (await res.json()) as BiodataDocument;
}

export default function Create() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const search = useMemo(() => {
    if (typeof window === "undefined") return new URLSearchParams("");
    return new URLSearchParams(window.location.search);
  }, []);
  const docId = search.get("doc") || null;
  const templateParam = search.get("template") as "royal" | "classic" | "modern" | "minimal" | null;
  const [fields, setFields] = useState<FormFieldSchema[]>(defaultFormFields);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [template, setTemplate] = useState<
    "royal" | "classic" | "modern" | "minimal"
  >(templateParam && ["royal", "classic", "modern", "minimal"].includes(templateParam) ? templateParam : "royal");
  const [docTitle, setDocTitle] = useState<string>("Untitled biodata");

  const documentQuery = useQuery({
    queryKey: ["biodata-doc", docId],
    queryFn: () => fetchDocument(docId!),
    enabled: !!docId,
  });

  useEffect(() => {
    if (documentQuery.data) {
      const data: any = documentQuery.data.data ?? {};
      if (data.fields) setFields(data.fields);
      if (data.template) setTemplate(data.template);
      const { photo: savedPhoto, fields: _fields, template: _tpl, ...rest } =
        data;
      setFormData((prev) => ({ ...prev, ...rest }));
      setPhoto(savedPhoto);
      if (documentQuery.data.name) {
        setDocTitle(documentQuery.data.name);
      }
    }
  }, [documentQuery.data]);

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      name: string;
      data: any;
      docId: string | null;
    }): Promise<BiodataDocument> => {
      const isUpdate = !!payload.docId;
      const url = isUpdate
        ? `/api/biodata/documents/${payload.docId}`
        : "/api/biodata/documents";
      const method = isUpdate ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: payload.name,
          data: payload.data,
        }),
      });
      const text = await res.text();
      let data: any = undefined;
      try {
        data = text ? JSON.parse(text) : undefined;
      } catch {
        // non-JSON response (likely HTML / server error)
      }
      if (!res.ok) {
        const message =
          (data && data.message) ||
          (res.status === 404
            ? "Save endpoint not found – is the backend server running?"
            : "Failed to save biodata");
        throw new Error(message);
      }
      return (data ?? {}) as BiodataDocument;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["biodata-tree"] });
      toast({
        title: "Biodata saved",
        description: "You can find it later in your My Biodatas workspace.",
      });
      navigate("/projects");
    },
    onError: (err: any) => {
      toast({
        title: "Could not save biodata",
        description:
          err.message ??
          "You might need to login first before saving your biodata.",
        variant: "destructive",
      });
    },
  });

  const templateData: TemplateData = useMemo(() => {
    const data: TemplateData = { ...formData, photo };
    
    const personalFields = fields
      .filter(f => f.section === "personal" && formData[f.id])
      .map(f => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));
    
    const familyFields = fields
      .filter(f => f.section === "family" && formData[f.id])
      .map(f => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));
    
    const contactFields = fields
      .filter(f => f.section === "contact" && formData[f.id])
      .map(f => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));
    
    const customFields = fields
      .filter(f => f.section === "custom" && formData[f.id])
      .map(f => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));
    
    data.personalFields = personalFields;
    data.familyFields = familyFields;
    data.contactFields = contactFields;
    data.customFields = customFields;

    return data;
  }, [fields, formData, photo]);

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    const name = docTitle || formData.fullName || "Untitled biodata";
    const payload = {
      ...formData,
      photo,
      fields,
      template,
    };
    saveMutation.mutate({
      name,
      data: payload,
      docId,
    });
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      <header className="h-16 bg-white border-b flex items-center justify-between px-6 z-20 shadow-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div className="flex flex-col">
            <span className="font-serif text-xs uppercase tracking-[0.2em] text-slate-400">
              Biodata page
            </span>
            <input
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Untitled biodata"
              className="bg-transparent border-none outline-none text-lg font-semibold text-slate-800 placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setTemplate("royal")}
              className={cn("px-4 py-1.5 text-sm font-medium rounded-md transition-all", template === "royal" ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-700")}
            >
              Royal
            </button>
            <button
              onClick={() => setTemplate("classic")}
              className={cn("px-4 py-1.5 text-sm font-medium rounded-md transition-all", template === "classic" ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-700")}
            >
              Classic
            </button>
            <button
              onClick={() => setTemplate("modern")}
              className={cn("px-4 py-1.5 text-sm font-medium rounded-md transition-all", template === "modern" ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-700")}
            >
              Modern
            </button>
            <button
              onClick={() => setTemplate("minimal")}
              className={cn("px-4 py-1.5 text-sm font-medium rounded-md transition-all", template === "minimal" ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-700")}
            >
              Minimal
            </button>
          </div>
          <Button
            onClick={handleSave}
            variant="outline"
            className="gap-2"
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? "Saving..." : "Save to profile"}
          </Button>
          <div className="h-6 w-px bg-slate-200 mx-2"></div>
          <Button
            onClick={handlePrint}
            variant="outline"
            className="gap-2 hidden sm:flex"
          >
            <Printer size={16} /> Print
          </Button>
          <Button
            onClick={handlePrint}
            className="gap-2 bg-primary text-white hover:bg-primary/90"
          >
            <Download size={16} /> Download PDF
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-full md:w-[400px] lg:w-[480px] bg-white border-r overflow-y-auto flex-shrink-0 z-10 shadow-xl">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="font-serif text-2xl text-slate-900">Form Builder</h2>
              <p className="text-sm text-slate-500">Drag fields to reorder. Click to edit labels and settings.</p>
            </div>
            <FormBuilder
              fields={fields}
              formData={formData}
              photo={photo}
              onFieldsChange={setFields}
              onFormDataChange={setFormData}
              onPhotoChange={setPhoto}
            />
          </div>
        </div>

        <div className="flex-1 bg-slate-100/50 overflow-y-auto p-8 flex items-start justify-center relative print:bg-white">
          <div className="print:hidden absolute top-4 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-3 py-1 rounded-full opacity-50 pointer-events-none">
            Live Preview
          </div>

          <div className="scale-[0.6] sm:scale-[0.7] md:scale-[0.8] lg:scale-[0.85] origin-top shadow-2xl transition-all duration-300 ease-in-out">
            {template === "royal" && <TemplateRoyal data={templateData} />}
            {template === "classic" && <TemplateClassic data={templateData} />}
            {template === "modern" && <TemplateModern data={templateData} />}
            {template === "minimal" && <TemplateMinimal data={templateData} />}
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          @page { margin: 0; size: A4; }

          body { background: white; }

          /* Hide editor UI, only print the biodata itself */
          header,
          .w-full.md\\:w-\\[400px\\],
          .print\\:hidden {
            display: none !important;
          }

          .flex-1 {
            overflow: visible !important;
            height: auto !important;
            background: white !important;
            padding: 0 !important;
            display: block !important;
          }

          /* Remove scaling and shadows so the A4 design is printed at real size */
          .scale-\\[0.6\\],
          .scale-\\[0.7\\],
          .scale-\\[0.8\\],
          .scale-\\[0.85\\] {
            transform: none !important;
            box-shadow: none !important;
          }

          /* Keep the exact A4-sized design defined in the template (including royal design) */
          #biodata-preview {
            width: 210mm !important;
            min-height: 297mm !important;
            box-shadow: none !important;
            margin: 0 auto !important;
            background: #FFFBF0 !important;
            page-break-after: always;
          }
        }
      `}</style>
    </div>
  );
}
