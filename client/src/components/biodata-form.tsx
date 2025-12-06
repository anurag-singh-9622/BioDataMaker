import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { biodataSchema, BiodataValues, CustomField } from "@/lib/types";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Upload, User, X } from "lucide-react";

interface BiodataFormProps {
  defaultValues?: Partial<BiodataValues>;
  onChange: (values: BiodataValues) => void;
}

export function BiodataForm({ defaultValues, onChange }: BiodataFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(defaultValues?.photo);
  
  const form = useForm<BiodataValues>({
    resolver: zodResolver(biodataSchema),
    defaultValues: defaultValues || {
      fullName: "",
      dob: "",
      contactNumber: "",
      customFields: [],
    },
    mode: "onChange"
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "customFields",
  });

  const values = form.watch();
  useEffect(() => {
    onChange(values);
  }, [JSON.stringify(values)]);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        form.setValue("photo", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoPreview(undefined);
    form.setValue("photo", undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const addCustomField = () => {
    append({ id: crypto.randomUUID(), label: "", value: "" });
  };

  return (
    <Form {...form}>
      <form className="space-y-6">
        <Accordion type="multiple" defaultValue={["photo", "personal"]} className="w-full">
          
          <AccordionItem value="photo" className="border-b-primary/10">
            <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
              Profile Photo
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4 px-1">
              <div className="flex flex-col items-center gap-4">
                {photoPreview ? (
                  <div className="relative group">
                    <img 
                      src={photoPreview} 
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
                  {photoPreview ? "Change Photo" : "Upload Photo"}
                </Button>
                <p className="text-xs text-slate-400 text-center">
                  Recommended: Square photo, max 5MB
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="personal" className="border-b-primary/10">
            <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
              Personal Details
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4 px-1">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="e.g. Aditi Sharma" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dob"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Birth</FormLabel>
                      <FormControl><Input placeholder="DD/MM/YYYY" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time of Birth</FormLabel>
                      <FormControl><Input placeholder="e.g. 10:30 AM" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height</FormLabel>
                      <FormControl><Input placeholder="e.g. 5'6" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthPlace"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Place of Birth</FormLabel>
                      <FormControl><Input placeholder="e.g. Mumbai" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Education</FormLabel>
                    <FormControl><Input placeholder="e.g. MBA from IIM" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="occupation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Occupation</FormLabel>
                    <FormControl><Input placeholder="e.g. Software Engineer at Google" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="income"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Income</FormLabel>
                    <FormControl><Input placeholder="e.g. 18 LPA" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="family" className="border-b-primary/10">
            <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
              Family Details
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4 px-1">
               <FormField
                control={form.control}
                name="fatherName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Father's Name</FormLabel>
                    <FormControl><Input placeholder="e.g. Mr. Rajesh Sharma" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fatherOccupation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Father's Occupation</FormLabel>
                    <FormControl><Input placeholder="e.g. Businessman" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="motherName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mother's Name</FormLabel>
                    <FormControl><Input placeholder="e.g. Mrs. Sunita Sharma" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="motherOccupation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mother's Occupation</FormLabel>
                    <FormControl><Input placeholder="e.g. Homemaker" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="siblings"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Siblings</FormLabel>
                    <FormControl><Input placeholder="e.g. 1 Elder Brother (Married)" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="caste"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Caste</FormLabel>
                      <FormControl><Input placeholder="e.g. Brahmin" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gotra"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gotra</FormLabel>
                      <FormControl><Input placeholder="e.g. Bharadwaj" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="contact" className="border-b-primary/10">
            <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
              Contact Details
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4 px-1">
              <FormField
                control={form.control}
                name="contactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mobile Number</FormLabel>
                    <FormControl><Input placeholder="+91 98765 43210" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl><Input placeholder="email@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Residential Address</FormLabel>
                    <FormControl><Textarea placeholder="Full address..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="custom" className="border-b-primary/10">
            <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">
              Custom Fields
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4 px-1">
              <p className="text-sm text-slate-500 mb-4">
                Add your own custom fields to personalize your biodata.
              </p>
              
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name={`customFields.${index}.label`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="Field Label" {...field} className="bg-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`customFields.${index}.value`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="Field Value" {...field} className="bg-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 shrink-0"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                onClick={addCustomField}
                className="w-full gap-2 border-dashed"
              >
                <Plus size={16} />
                Add Custom Field
              </Button>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </form>
    </Form>
  );
}
