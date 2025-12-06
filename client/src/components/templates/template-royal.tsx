import { TemplateData, DynamicField } from "@/lib/types";
import { cn } from "@/lib/utils";
import mandalaTexture from "@assets/generated_images/golden_mandala_background_texture.png";

interface TemplateProps {
  data: TemplateData;
  className?: string;
}

export function TemplateRoyal({ data, className }: TemplateProps) {
  const personalFields = data.personalFields || [];
  const familyFields = data.familyFields || [];
  const contactFields = data.contactFields || [];
  const customFields = data.customFields || [];

  return (
    <div className={cn("bg-[#FFFBF0] text-[#4a3b2a] relative overflow-hidden shadow-xl w-[210mm] min-h-[297mm] mx-auto", className)} id="biodata-preview">
      {/* Use an actual image instead of only a CSS background so it also appears in printed PDFs */}
      <img 
        src={mandalaTexture}
        alt="Royal mandala background"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
      />

      <div className="absolute inset-4 border-[3px] border-[#C5A059] pointer-events-none">
        <div className="absolute inset-1 border border-[#C5A059] opacity-50"></div>
        <div className="absolute top-0 left-0 w-16 h-16 border-t-[6px] border-l-[6px] border-[#C5A059]"></div>
        <div className="absolute top-0 right-0 w-16 h-16 border-t-[6px] border-r-[6px] border-[#C5A059]"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 border-b-[6px] border-l-[6px] border-[#C5A059]"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-[6px] border-r-[6px] border-[#C5A059]"></div>
      </div>

      <div className="relative z-10 h-full flex flex-col p-16">
        <div className="text-center mb-12 pt-8">
          <span className="text-[#8B0000] font-serif italic text-lg">|| Shree Ganeshay Namah ||</span>
          
          {data.photo && (
            <div className="flex justify-center my-6">
              <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-[#C5A059] shadow-lg">
                <img src={data.photo} alt={data.fullName} className="w-full h-full object-cover" />
              </div>
            </div>
          )}
          
          <h1 className="font-serif text-6xl text-[#8B0000] mb-6 mt-4 tracking-wide">{data.fullName || "Your Name"}</h1>
          <div className="flex items-center justify-center gap-4 opacity-60">
            <div className="h-[1px] w-20 bg-[#C5A059]"></div>
            <span className="text-[#C5A059] text-xl">&#9830;</span>
            <div className="h-[1px] w-20 bg-[#C5A059]"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 px-8">
          {personalFields.length > 0 && (
            <div className="border border-[#C5A059]/30 bg-white/50 backdrop-blur-sm p-8 rounded-lg shadow-sm">
              <h2 className="font-serif text-2xl text-[#8B0000] mb-6 flex items-center">
                <span className="w-8 h-[2px] bg-[#8B0000] mr-3"></span>
                Personal Details
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                {personalFields.map((field) => (
                  <InfoRow key={field.id} label={field.label} value={field.value} />
                ))}
              </div>
            </div>
          )}

          {familyFields.length > 0 && (
            <div className="border border-[#C5A059]/30 bg-white/50 backdrop-blur-sm p-8 rounded-lg shadow-sm">
              <h2 className="font-serif text-2xl text-[#8B0000] mb-6 flex items-center">
                <span className="w-8 h-[2px] bg-[#8B0000] mr-3"></span>
                Family Details
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                {familyFields.map((field) => (
                  <InfoRow key={field.id} label={field.label} value={field.value} />
                ))}
              </div>
            </div>
          )}

          {contactFields.length > 0 && (
            <div className="border border-[#C5A059]/30 bg-white/50 backdrop-blur-sm p-8 rounded-lg shadow-sm">
              <h2 className="font-serif text-2xl text-[#8B0000] mb-6 flex items-center">
                <span className="w-8 h-[2px] bg-[#8B0000] mr-3"></span>
                Contact Info
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                {contactFields.map((field) => (
                  <InfoRow key={field.id} label={field.label} value={field.value} />
                ))}
              </div>
            </div>
          )}

          {customFields.length > 0 && (
            <div className="border border-[#C5A059]/30 bg-white/50 backdrop-blur-sm p-8 rounded-lg shadow-sm">
              <h2 className="font-serif text-2xl text-[#8B0000] mb-6 flex items-center">
                <span className="w-8 h-[2px] bg-[#8B0000] mr-3"></span>
                Additional Information
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                {customFields.map((field) => (
                  <InfoRow key={field.id} label={field.label} value={field.value} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, fullWidth }: { label: string, value?: string, fullWidth?: boolean }) {
  if (!value) return null;
  return (
    <div className={cn("flex flex-col", fullWidth ? "col-span-2" : "col-span-1")}>
      <span className="text-xs uppercase tracking-wider text-[#C5A059] font-bold mb-1">{label}</span>
      <span className="text-lg font-medium text-[#4a3b2a]">{value}</span>
    </div>
  );
}
