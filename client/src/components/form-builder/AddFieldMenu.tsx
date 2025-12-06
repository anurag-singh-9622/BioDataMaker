import { useState } from "react";
import { Plus, Type, Hash, Calendar, List, AlignLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldType } from "@/lib/form-schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

interface AddFieldMenuProps {
  onAddField: (type: FieldType) => void;
}

const fieldTypes: { type: FieldType; label: string; icon: React.ReactNode; description: string }[] = [
  { type: "text", label: "Text", icon: <Type size={16} />, description: "Single line text input" },
  { type: "textarea", label: "Long Text", icon: <AlignLeft size={16} />, description: "Multi-line text area" },
  { type: "number", label: "Number", icon: <Hash size={16} />, description: "Numeric input" },
  { type: "date", label: "Date", icon: <Calendar size={16} />, description: "Date picker" },
  { type: "select", label: "Dropdown", icon: <List size={16} />, description: "Select from options" },
];

export function AddFieldMenu({ onAddField }: AddFieldMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="w-full border-dashed border-2 hover:border-primary hover:bg-primary/5 gap-2 h-12 text-slate-500 hover:text-primary transition-all"
        >
          <Plus size={18} />
          Add New Field
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-64">
        <DropdownMenuLabel className="text-xs text-slate-500 uppercase tracking-wider">
          Field Types
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {fieldTypes.map((item) => (
          <DropdownMenuItem
            key={item.type}
            onClick={() => {
              onAddField(item.type);
              setOpen(false);
            }}
            className="flex items-start gap-3 py-3 cursor-pointer"
          >
            <div className="p-2 bg-slate-100 rounded-md text-slate-600">
              {item.icon}
            </div>
            <div className="flex-1">
              <div className="font-medium text-slate-800">{item.label}</div>
              <div className="text-xs text-slate-500">{item.description}</div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
