import { useState, useMemo } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { FormFieldBlock } from "./FormFieldBlock";
import { AddFieldMenu } from "./AddFieldMenu";
import { FieldEditor } from "./FieldEditor";
import { FormFieldSchema, FormData, FieldType, createNewField } from "@/lib/form-schema";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { User, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef, useEffect } from "react";

interface FormBuilderProps {
  fields: FormFieldSchema[];
  formData: FormData;
  photo?: string;
  onFieldsChange: (fields: FormFieldSchema[]) => void;
  onFormDataChange: (data: FormData) => void;
  onPhotoChange: (photo: string | undefined) => void;
}

export function FormBuilder({
  fields,
  formData,
  photo,
  onFieldsChange,
  onFormDataChange,
  onPhotoChange,
}: FormBuilderProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<FormFieldSchema | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const fieldsBySection = useMemo(() => {
    const sections: Record<string, FormFieldSchema[]> = {
      personal: [],
      family: [],
      contact: [],
      custom: [],
    };
    fields.forEach((field) => {
      const section = field.section || "custom";
      if (!sections[section]) sections[section] = [];
      sections[section].push(field);
    });
    return sections;
  }, [fields]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        const activeField = fields[oldIndex];
        const overField = fields[newIndex];
        
        const updatedFields = arrayMove(fields, oldIndex, newIndex);
        updatedFields[newIndex] = { ...activeField, section: overField.section };
        
        onFieldsChange(updatedFields);
      }
    }
  };

  const handleFieldChange = (fieldId: string, value: string) => {
    onFormDataChange({ ...formData, [fieldId]: value });
  };

  const handleDeleteField = (fieldId: string) => {
    onFieldsChange(fields.filter((f) => f.id !== fieldId));
    const newFormData = { ...formData };
    delete newFormData[fieldId];
    onFormDataChange(newFormData);
  };

  const handleLabelChange = (fieldId: string, newLabel: string) => {
    onFieldsChange(
      fields.map((f) => (f.id === fieldId ? { ...f, label: newLabel } : f))
    );
  };

  const handleAddField = (type: FieldType, section: string) => {
    const newField = createNewField(type, section);
    onFieldsChange([...fields, newField]);
    onFormDataChange({ ...formData, [newField.id]: "" });
  };

  const handleEditField = (field: FormFieldSchema) => {
    setEditingField(field);
  };

  const handleSaveField = (updatedField: FormFieldSchema) => {
    onFieldsChange(
      fields.map((f) => (f.id === updatedField.id ? updatedField : f))
    );
    setEditingField(null);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onPhotoChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    onPhotoChange(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const activeField = activeId ? fields.find((f) => f.id === activeId) : null;

  const renderSection = (sectionId: string, sectionTitle: string) => {
    const sectionFields = fieldsBySection[sectionId] || [];
    const fieldIds = sectionFields.map((f) => f.id);

    return (
      <AccordionItem value={sectionId} className="border-b-primary/10">
        <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
          {sectionTitle}
          <span className="ml-2 text-xs text-slate-400 font-normal">
            ({sectionFields.length} fields)
          </span>
        </AccordionTrigger>
        <AccordionContent className="space-y-3 pt-4 px-1">
          <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
            {sectionFields.map((field) => (
              <FormFieldBlock
                key={field.id}
                field={field}
                value={formData[field.id] || ""}
                onChange={(value) => handleFieldChange(field.id, value)}
                onDelete={() => handleDeleteField(field.id)}
                onEdit={() => handleEditField(field)}
                onLabelChange={(label) => handleLabelChange(field.id, label)}
                isDragging={activeId === field.id}
              />
            ))}
          </SortableContext>
          <AddFieldMenu onAddField={(type) => handleAddField(type, sectionId)} />
        </AccordionContent>
      </AccordionItem>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6">
        <Accordion type="multiple" defaultValue={["photo", "personal", "family", "contact"]} className="w-full">
          <AccordionItem value="photo" className="border-b-primary/10">
            <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
              Profile Photo
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4 px-1">
              <div className="flex flex-col items-center gap-4">
                {photo ? (
                  <div className="relative group">
                    <img
                      src={photo}
                      alt="Profile preview"
                      className="w-32 h-32 object-cover rounded-full border-4 border-primary/20 shadow-lg"
                    />
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md hover:bg-red-600 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-full border-4 border-dashed border-slate-200 flex items-center justify-center bg-slate-50">
                    <User size={40} className="text-slate-300" />
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-2"
                >
                  <Upload size={16} />
                  {photo ? "Change Photo" : "Upload Photo"}
                </Button>
                <p className="text-xs text-slate-400 text-center">
                  Recommended: Square photo, max 5MB
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {renderSection("personal", "Personal Details")}
          {renderSection("family", "Family Details")}
          {renderSection("contact", "Contact Details")}
          {renderSection("custom", "Additional Information")}
        </Accordion>
      </div>

      <DragOverlay>
        {activeField && (
          <div className="bg-white rounded-lg border-2 border-primary shadow-2xl p-4 opacity-90 rotate-2">
            <div className="text-sm font-medium text-slate-700">{activeField.label}</div>
            <div className="text-xs text-slate-400 mt-1">{activeField.type}</div>
          </div>
        )}
      </DragOverlay>

      <FieldEditor
        field={editingField}
        open={editingField !== null}
        onClose={() => setEditingField(null)}
        onSave={handleSaveField}
      />
    </DndContext>
  );
}
