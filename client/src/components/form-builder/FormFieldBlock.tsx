import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, Pencil, Settings } from "lucide-react";
import { FormFieldSchema, FieldType } from "@/lib/form-schema";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface FormFieldBlockProps {
  field: FormFieldSchema;
  value: string;
  onChange: (value: string) => void;
  onDelete: () => void;
  onEdit: () => void;
  onLabelChange: (label: string) => void;
  isDragging?: boolean;
}

export function FormFieldBlock({
  field,
  value,
  onChange,
  onDelete,
  onEdit,
  onLabelChange,
  isDragging,
}: FormFieldBlockProps) {
  const [isEditingLabel, setIsEditingLabel] = useState(false);
  const [labelValue, setLabelValue] = useState(field.label);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleLabelBlur = () => {
    setIsEditingLabel(false);
    if (labelValue.trim() && labelValue !== field.label) {
      onLabelChange(labelValue);
    } else {
      setLabelValue(field.label);
    }
  };

  const handleLabelKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLabelBlur();
    } else if (e.key === "Escape") {
      setLabelValue(field.label);
      setIsEditingLabel(false);
    }
  };

  const renderInput = () => {
    switch (field.type) {
      case "textarea":
        return (
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className="resize-none"
            rows={3}
          />
        );
      case "select":
        return (
          <Select value={value} onValueChange={onChange}>
            <SelectTrigger>
              <SelectValue placeholder={field.placeholder || "Select..."} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "number":
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
          />
        );
      case "date":
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      default:
        return (
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
          />
        );
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative bg-white rounded-lg border border-slate-200 p-4 transition-all duration-200",
        "hover:border-primary/50 hover:shadow-md",
        (isDragging || isSortableDragging) && "opacity-50 shadow-xl border-primary scale-[1.02] z-50"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-slate-100 to-transparent rounded-l-lg"
      >
        <GripVertical size={16} className="text-slate-400" />
      </div>

      <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={onEdit}
          className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          title="Edit field settings"
        >
          <Settings size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="p-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
          title="Delete field"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="pl-6 pr-16 space-y-2">
        <div className="flex items-center gap-2">
          {isEditingLabel ? (
            <input
              type="text"
              value={labelValue}
              onChange={(e) => setLabelValue(e.target.value)}
              onBlur={handleLabelBlur}
              onKeyDown={handleLabelKeyDown}
              autoFocus
              className="text-sm font-medium text-slate-700 bg-transparent border-b border-primary focus:outline-none px-0 py-0.5 w-full"
            />
          ) : (
            <label
              className="text-sm font-medium text-slate-700 cursor-pointer hover:text-primary flex items-center gap-1 group/label"
              onClick={() => setIsEditingLabel(true)}
            >
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
              <Pencil size={12} className="opacity-0 group-hover/label:opacity-100 text-slate-400" />
            </label>
          )}
        </div>
        {renderInput()}
      </div>

      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">
          {field.type}
        </span>
      </div>
    </div>
  );
}
