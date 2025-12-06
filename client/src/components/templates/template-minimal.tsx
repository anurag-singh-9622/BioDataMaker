import { TemplateData } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TemplateProps {
  data: TemplateData;
  className?: string;
}

export function TemplateMinimal({ data, className }: TemplateProps) {
  const personalFields = data.personalFields || [];
  const familyFields = data.familyFields || [];
  const contactFields = data.contactFields || [];
  const customFields = data.customFields || [];

  return (
    <div
      className={cn(
        "bg-white text-slate-900 shadow-xl w-[210mm] min-h-[297mm] mx-auto p-16 flex flex-col gap-10",
        className,
      )}
      id="biodata-preview"
    >
      <header className="border-b border-slate-200 pb-6 mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-4xl font-semibold">
            {data.fullName || "Your Name"}
          </h1>
          {data.occupation && (
            <p className="text-slate-500 mt-1 text-sm">{data.occupation}</p>
          )}
        </div>
        {data.photo && (
          <div className="w-28 h-28 rounded-lg overflow-hidden border border-slate-200 shadow-sm">
            <img
              src={data.photo}
              alt={data.fullName}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </header>

      <main className="flex-1 grid grid-cols-2 gap-10">
        <section className="space-y-4">
          {personalFields.length > 0 && (
            <InfoGroup title="Personal">
              {personalFields.map((field) => (
                <InfoRow
                  key={field.id}
                  label={field.label}
                  value={field.value}
                />
              ))}
            </InfoGroup>
          )}

          {familyFields.length > 0 && (
            <InfoGroup title="Family">
              {familyFields.map((field) => (
                <InfoRow
                  key={field.id}
                  label={field.label}
                  value={field.value}
                />
              ))}
            </InfoGroup>
          )}
        </section>

        <section className="space-y-4">
          {contactFields.length > 0 && (
            <InfoGroup title="Contact">
              {contactFields.map((field) => (
                <InfoRow
                  key={field.id}
                  label={field.label}
                  value={field.value}
                />
              ))}
            </InfoGroup>
          )}

          {customFields.length > 0 && (
            <InfoGroup title="Additional">
              {customFields.map((field) => (
                <InfoRow
                  key={field.id}
                  label={field.label}
                  value={field.value}
                />
              ))}
            </InfoGroup>
          )}
        </section>
      </main>

      <footer className="pt-4 border-t border-slate-100 text-xs text-slate-400">
        Generated with ShadiBio – minimal template
      </footer>
    </div>
  );
}

function InfoGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-3">
        {title}
      </h2>
      <div className="space-y-2 text-sm">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex gap-3">
      <div className="w-32 text-slate-500">{label}</div>
      <div className="flex-1 font-medium">{value}</div>
    </div>
  );
}


