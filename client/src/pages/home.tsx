import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Heart, Download, PenTool, Sparkles, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { TemplateRoyal } from "@/components/templates/template-royal";
import { TemplateClassic } from "@/components/templates/template-classic";
import { TemplateModern } from "@/components/templates/template-modern";
import { TemplateMinimal } from "@/components/templates/template-minimal";
import { TemplateData } from "@/lib/types";
import { useState, useEffect } from "react";

// Sample data for template previews
const sampleTemplateData: TemplateData = {
  fullName: "Priya Sharma",
  dob: "15th August 1995",
  birthTime: "10:30 AM",
  birthPlace: "Mumbai, Maharashtra",
  height: "5'4\"",
  complexion: "Fair",
  education: "M.Sc. in Computer Science, IIT Bombay",
  occupation: "Senior Software Engineer at Google",
  income: "28 LPA",
  fatherName: "Mr. Rajesh Sharma",
  fatherOccupation: "Businessman (Real Estate)",
  motherName: "Mrs. Sunita Sharma",
  motherOccupation: "Homemaker",
  siblings: "1 Elder Brother (Engineer)",
  caste: "Brahmin",
  gotra: "Kashyap",
  contactNumber: "+91 98765 43210",
  email: "priya.sharma@example.com",
  address: "42, Green Valley Apartments, Andheri West, Mumbai",
  personalFields: [
    { id: "dob", label: "Date of Birth", value: "15th August 1995" },
    { id: "height", label: "Height", value: "5'4\"" },
    { id: "complexion", label: "Complexion", value: "Fair" },
    { id: "education", label: "Education", value: "M.Sc. in Computer Science, IIT Bombay" },
    { id: "occupation", label: "Occupation", value: "Senior Software Engineer at Google" },
  ],
  familyFields: [
    { id: "fatherName", label: "Father's Name", value: "Mr. Rajesh Sharma" },
    { id: "fatherOccupation", label: "Father's Occupation", value: "Businessman (Real Estate)" },
    { id: "motherName", label: "Mother's Name", value: "Mrs. Sunita Sharma" },
    { id: "motherOccupation", label: "Mother's Occupation", value: "Homemaker" },
  ],
  contactFields: [
    { id: "contactNumber", label: "Contact", value: "+91 98765 43210" },
    { id: "email", label: "Email", value: "priya.sharma@example.com" },
    { id: "address", label: "Address", value: "42, Green Valley Apartments, Mumbai" },
  ],
  customFields: [],
};

export default function Home() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load session");
      return res.json() as Promise<{
        user: { id: string; username: string } | null;
      }>;
    },
    staleTime: 60_000,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      navigate("/");
    },
  });

  const user = meQuery.data?.user ?? null;

  return (
    <div className="min-h-screen bg-background font-sans text-foreground overflow-x-hidden">
      {/* Header */}
      <header className="fixed w-full top-0 z-50 bg-white/80 backdrop-blur-md border-b border-primary/10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
              <Heart size={16} fill="currentColor" />
            </div>
            <span className="font-serif text-2xl font-bold text-primary">ShadiBio</span>
          </div>
          <nav className="hidden md:flex gap-8 font-medium text-sm items-center">
            <a 
              href="#features" 
              className="hover:text-primary transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Features
            </a>
            <a 
              href="#templates" 
              className="hover:text-primary transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Templates
            </a>
            <a href="#faq" className="hover:text-primary transition-colors">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  className="hidden sm:inline-flex rounded-full px-4 text-sm text-slate-600"
                  onClick={() => navigate("/projects")}
                >
                  <span className="mr-2 h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[120px] truncate">
                    {user.username}
                  </span>
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-4 text-xs sm:text-sm"
                  onClick={() => navigate("/projects")}
                >
                  My biodatas
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-4 text-xs sm:text-sm"
                  onClick={() => logoutMutation.mutate()}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" className="rounded-full px-5">
                    Login
                  </Button>
                </Link>
                <Link href="/create">
                  <Button className="rounded-full px-6 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
                    Create Biodata
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10" />
        
        <div className="container mx-auto text-center max-w-4xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-secondary text-secondary-foreground text-xs font-bold tracking-wider uppercase mb-6 border border-secondary-foreground/10">
              India's #1 Biodata Maker
            </span>
            <h1 className="font-serif text-5xl md:text-7xl font-medium leading-tight text-slate-900 mb-6">
              Create Elegant Wedding <br/>
              <span className="text-primary italic">Biodata in Minutes</span>
            </h1>
            <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Impress prospective matches with a professionally designed biodata. 
              Choose from our royal, classic, and modern templates tailored for Indian weddings.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/create">
                <Button size="lg" className="h-14 px-8 rounded-full text-lg gap-2 shadow-xl shadow-primary/20">
                  Start Creating Now <ArrowRight size={18} />
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="lg" 
                className="h-14 px-8 rounded-full text-lg border-slate-200 hover:bg-slate-50"
                onClick={() => {
                  document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                View Samples
              </Button>
            </div>
          </motion.div>

          {/* Mockup Preview */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-20 relative z-10"
          >
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-4">
                {(["royal", "classic", "modern", "minimal"] as const).map((templateName, idx) => (
                  <motion.div
                    key={templateName}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 + idx * 0.1 }}
                    className="bg-white p-2 rounded-xl shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
                    onClick={() => {
                      document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
                      setTimeout(() => {
                        setSelectedTemplate(templateName);
                      }, 500);
                    }}
                  >
                    <div className="aspect-[3/4] bg-slate-50 rounded-lg overflow-hidden relative">
                      <div className="absolute inset-0 flex items-center justify-center p-1 overflow-hidden">
                        <div className="w-full h-full transform scale-[0.12] origin-top" style={{ pointerEvents: 'none' }}>
                          {templateName === "royal" && <TemplateRoyal data={sampleTemplateData} className="shadow-none" />}
                          {templateName === "classic" && <TemplateClassic data={sampleTemplateData} className="shadow-none" />}
                          {templateName === "modern" && <TemplateModern data={sampleTemplateData} className="shadow-none" />}
                          {templateName === "minimal" && <TemplateMinimal data={sampleTemplateData} className="shadow-none" />}
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                        <span className="text-white font-serif font-semibold text-sm capitalize">{templateName}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Templates Section */}
      <section className="py-24 bg-gradient-to-b from-white to-slate-50" id="templates">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-slate-900 mb-4">Choose Your Perfect Template</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Browse through our collection of professionally designed templates. Each one is crafted to make a lasting impression.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <TemplateCard
              name="Royal"
              description="Elegant design with traditional mandala patterns and golden borders"
              template="royal"
              onSelect={() => setSelectedTemplate("royal")}
            />
            <TemplateCard
              name="Classic"
              description="Timeless floral corner frames with a clean, traditional layout"
              template="classic"
              onSelect={() => setSelectedTemplate("classic")}
            />
            <TemplateCard
              name="Modern"
              description="Contemporary split-screen design with bold typography"
              template="modern"
              onSelect={() => setSelectedTemplate("modern")}
            />
            <TemplateCard
              name="Minimal"
              description="Clean and simple design perfect for a professional look"
              template="minimal"
              onSelect={() => setSelectedTemplate("minimal")}
            />
          </div>

          {/* Template Preview Modal */}
          {selectedTemplate && (
            <TemplatePreviewModal
              template={selectedTemplate}
              onClose={() => setSelectedTemplate(null)}
              onUseTemplate={(template) => {
                navigate(`/create?template=${template}`);
                setSelectedTemplate(null);
              }}
            />
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white" id="features">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl text-slate-900 mb-4">Why Choose ShadiBio?</h2>
            <p className="text-slate-600">Everything you need to create the perfect first impression.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <FeatureCard 
              icon={<Sparkles className="text-primary" />}
              title="Premium Designs"
              desc="Hand-crafted templates that reflect elegance and tradition."
            />
            <FeatureCard 
              icon={<PenTool className="text-primary" />}
              title="Easy Customization"
              desc="Fill in your details and watch your biodata come to life instantly."
            />
            <FeatureCard 
              icon={<Download className="text-primary" />}
              title="Instant Download"
              desc="Get a high-quality PDF ready to share on WhatsApp or email."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function TemplateCard({ 
  name, 
  description, 
  template, 
  onSelect 
}: { 
  name: string; 
  description: string; 
  template: string;
  onSelect: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="group cursor-pointer"
      onClick={onSelect}
    >
      <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-200">
        <div className="aspect-[3/4] bg-slate-100 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center p-2 overflow-hidden">
            <div className="w-full h-full transform scale-[0.15] origin-top" style={{ pointerEvents: 'none' }}>
              {template === "royal" && <TemplateRoyal data={sampleTemplateData} className="shadow-none" />}
              {template === "classic" && <TemplateClassic data={sampleTemplateData} className="shadow-none" />}
              {template === "modern" && <TemplateModern data={sampleTemplateData} className="shadow-none" />}
              {template === "minimal" && <TemplateMinimal data={sampleTemplateData} className="shadow-none" />}
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 transform translate-y-4 group-hover:translate-y-0 transition-transform">
              <Eye className="text-primary" size={20} />
            </div>
          </div>
        </div>
        <div className="p-6">
          <h3 className="font-serif text-xl font-bold text-slate-900 mb-2">{name}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
          <Button 
            className="w-full mt-4 rounded-full" 
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            Preview Template
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function TemplatePreviewModal({
  template,
  onClose,
  onUseTemplate,
}: {
  template: string;
  onClose: () => void;
  onUseTemplate: (template: string) => void;
}) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b flex items-center justify-between">
          <div>
            <h3 className="font-serif text-2xl font-bold text-slate-900 capitalize">{template} Template</h3>
            <p className="text-sm text-slate-600 mt-1">Preview how your biodata will look</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            ✕
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 bg-slate-100 flex items-start justify-center">
          <div className="scale-[0.4] sm:scale-[0.5] md:scale-[0.6] origin-top shadow-2xl">
            {template === "royal" && <TemplateRoyal data={sampleTemplateData} />}
            {template === "classic" && <TemplateClassic data={sampleTemplateData} />}
            {template === "modern" && <TemplateModern data={sampleTemplateData} />}
            {template === "minimal" && <TemplateMinimal data={sampleTemplateData} />}
          </div>
        </div>

        <div className="p-6 border-t bg-white flex items-center justify-between gap-4">
          <Button variant="outline" onClick={onClose} className="rounded-full">
            Close Preview
          </Button>
          <Button 
            onClick={() => onUseTemplate(template)} 
            className="rounded-full bg-primary hover:bg-primary/90 text-white"
          >
            Use This Template <ArrowRight size={16} className="ml-2" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-all group">
      <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform border border-slate-100">
        {icon}
      </div>
      <h3 className="font-serif text-xl font-bold mb-3 text-slate-900">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}
