import { useState, useEffect } from "react";
import { FormFieldSchema, SelectOption } from "@/lib/form-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface FieldEditorProps {
  field: FormFieldSchema | null;
  open: boolean;
  onClose: () => void;
  onSave: (field: FormFieldSchema) => void;
}

export function FieldEditor({ field, open, onClose, onSave }: FieldEditorProps) {
  const [editedField, setEditedField] = useState<FormFieldSchema | null>(null);

  useEffect(() => {
    if (field) {
      setEditedField({ ...field });
    }
  }, [field]);

  if (!editedField) return null;

  const handleSave = () => {
    if (editedField) {
      onSave(editedField);
      onClose();
    }
  };

  const updateField = (updates: Partial<FormFieldSchema>) => {
    setEditedField({ ...editedField, ...updates });
  };

  const addOption = () => {
    const newOptions = [
      ...(editedField.options || []),
      { value: `option${(editedField.options?.length || 0) + 1}`, label: `Option ${(editedField.options?.length || 0) + 1}` },
    ];
    updateField({ options: newOptions });
  };

  const updateOption = (index: number, updates: Partial<SelectOption>) => {
    const newOptions = [...(editedField.options || [])];
    newOptions[index] = { ...newOptions[index], ...updates };
    updateField({ options: newOptions });
  };

  const removeOption = (index: number) => {
    const newOptions = (editedField.options || []).filter((_, i) => i !== index);
    updateField({ options: newOptions });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Edit Field Settings
            <span className="text-xs bg-slate-100 px-2 py-0.5 rounded uppercase text-slate-500">
              {editedField.type}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="label">Field Label</Label>
            <Input
              id="label"
              value={editedField.label}
              onChange={(e) => updateField({ label: e.target.value })}
              placeholder="Enter field label"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="placeholder">Placeholder Text</Label>
            <Input
              id="placeholder"
              value={editedField.placeholder || ""}
              onChange={(e) => updateField({ placeholder: e.target.value })}
              placeholder="Enter placeholder text"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Required Field</Label>
              <p className="text-xs text-slate-500">Make this field mandatory</p>
            </div>
            <Switch
              checked={editedField.required || false}
              onCheckedChange={(checked) => updateField({ required: checked })}
            />
          </div>

          {editedField.type === "select" && (
            <div className="space-y-3">
              <Label>Dropdown Options</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {editedField.options?.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={option.label}
                      onChange={(e) => updateOption(index, { label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                      placeholder="Option label"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(index)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 shrink-0"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOption}
                className="w-full gap-1"
              >
                <Plus size={14} /> Add Option
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="defaultValue">Default Value</Label>
            <Input
              id="defaultValue"
              value={editedField.defaultValue || ""}
              onChange={(e) => updateField({ defaultValue: e.target.value })}
              placeholder="Enter default value"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
