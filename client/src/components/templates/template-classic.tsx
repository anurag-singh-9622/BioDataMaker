import { TemplateData, DynamicField } from "@/lib/types";
import { cn } from "@/lib/utils";
import floralCorner from "@assets/generated_images/floral_wedding_corner_frame.png";

interface TemplateProps {
  data: TemplateData;
  className?: string;
}

export function TemplateClassic({ data, className }: TemplateProps) {
  const personalFields = data.personalFields || [];
  const familyFields = data.familyFields || [];
  const contactFields = data.contactFields || [];
  const customFields = data.customFields || [];

  return (
    <div className={cn("bg-white text-slate-800 relative overflow-hidden shadow-xl w-[210mm] min-h-[297mm] mx-auto p-12", className)} id="biodata-preview">
      <img src={floralCorner} className="absolute top-0 left-0 w-48 opacity-90 -scale-x-100" alt="decor" />
      <img src={floralCorner} className="absolute top-0 right-0 w-48 opacity-90" alt="decor" />
      <img src={floralCorner} className="absolute bottom-0 left-0 w-48 opacity-90 -scale-x-100 -scale-y-100" alt="decor" />
      <img src={floralCorner} className="absolute bottom-0 right-0 w-48 opacity-90 -scale-y-100" alt="decor" />

      <div className="relative z-10 h-full flex flex-col items-center justify-center py-8">
        <div className="text-center mb-12">
          <h3 className="text-primary tracking-widest uppercase text-sm mb-2 font-semibold">|| Shree Ganeshay Namah ||</h3>
          
          {data.photo && (
            <div className="flex justify-center my-6">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/30 shadow-lg">
                <img src={data.photo} alt={data.fullName} className="w-full h-full object-cover" />
              </div>
            </div>
          )}
          
          <h1 className="font-serif text-5xl text-slate-900 mb-4 mt-4">{data.fullName || "Your Name"}</h1>
          <div className="h-1 w-24 bg-primary mx-auto rounded-full"></div>
        </div>

        <div className="w-full max-w-2xl space-y-8">
          {personalFields.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl text-primary border-b border-primary/20 pb-2 mb-6">Personal Details</h2>
              <div className="grid grid-cols-[160px_1fr] gap-y-3 text-lg">
                {personalFields.map((field) => (
                  <div key={field.id} className="contents">
                    <span className="font-semibold text-slate-600">{field.label}</span>
                    <span>{field.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {familyFields.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl text-primary border-b border-primary/20 pb-2 mb-6">Family Background</h2>
              <div className="grid grid-cols-[160px_1fr] gap-y-3 text-lg">
                {familyFields.map((field) => (
                  <div key={field.id} className="contents">
                    <span className="font-semibold text-slate-600">{field.label}</span>
                    <span>{field.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {contactFields.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl text-primary border-b border-primary/20 pb-2 mb-6">Contact Details</h2>
              <div className="grid grid-cols-[160px_1fr] gap-y-3 text-lg">
                {contactFields.map((field) => (
                  <div key={field.id} className="contents">
                    <span className="font-semibold text-slate-600">{field.label}</span>
                    <span>{field.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {customFields.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl text-primary border-b border-primary/20 pb-2 mb-6">Additional Information</h2>
              <div className="grid grid-cols-[160px_1fr] gap-y-3 text-lg">
                {customFields.map((field) => (
                  <div key={field.id} className="contents">
                    <span className="font-semibold text-slate-600">{field.label}</span>
                    <span>{field.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
