import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import {
  defaultFormFields,
  FormData,
  FormFieldSchema,
} from "@/lib/form-schema";
import { TemplateRoyal } from "@/components/templates/template-royal";
import { TemplateClassic } from "@/components/templates/template-classic";
import { TemplateModern } from "@/components/templates/template-modern";
import { TemplateMinimal } from "@/components/templates/template-minimal";
import { TemplateData } from "@/lib/types";

type TemplateId = "royal" | "classic" | "modern" | "minimal";

type Role = "assistant" | "user" | "system";

interface ChatMessage {
  id: string;
  role: Role;
  content: string;
}

const importantFieldOrder: string[] = [
  "fullName",
  "dob",
  "birthPlace",
  "height",
  "complexion",
  "education",
  "occupation",
  "income",
  "fatherName",
  "fatherOccupation",
  "motherName",
  "motherOccupation",
  "siblings",
  "caste",
  "gotra",
  "contactNumber",
  "email",
  "address",
];

function createEmptyFormData(): FormData {
  const data: FormData = {};
  defaultFormFields.forEach((f) => {
    data[f.id] = "";
  });
  return data;
}

export default function Assistant() {
  const [, navigate] = useLocation();

  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateId | null>("royal");
  const [formData, setFormData] = useState<FormData>(() => createEmptyFormData());
  const [photo, setPhoto] = useState<string | undefined>();
  const [currentFieldIndex, setCurrentFieldIndex] = useState<number>(0);
  const [inputValue, setInputValue] = useState("");
  const [isFinished, setIsFinished] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Namaste 👋 I am your ShadiBio assistant. I will help you create a perfect biodata step by step.\n\nFirst, which design style do you like for your biodata?",
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const fieldsInFlow: FormFieldSchema[] = useMemo(() => {
    // Order fields according to importantFieldOrder, fallback to remaining
    const byId: Record<string, FormFieldSchema> = {};
    defaultFormFields.forEach((f) => {
      byId[f.id] = f;
    });
    const ordered: FormFieldSchema[] = [];
    importantFieldOrder.forEach((id) => {
      if (byId[id]) ordered.push(byId[id]);
    });
    defaultFormFields.forEach((f) => {
      if (!importantFieldOrder.includes(f.id)) ordered.push(f);
    });
    return ordered;
  }, []);

  const totalSteps = importantFieldOrder.length + 2; // +1 for template, +1 for photo

  const completedFieldCount = useMemo(() => {
    let count = 0;
    importantFieldOrder.forEach((id) => {
      if (formData[id]?.trim()) count += 1;
    });
    if (selectedTemplate) count += 1;
    if (photo) count += 1;
    return count;
  }, [formData, selectedTemplate, photo]);

  const progressValue = Math.min(
    100,
    Math.round((completedFieldCount / totalSteps) * 100)
  );

  function addAssistantMessage(content: string) {
    setMessages((prev) => [
      ...prev,
      {
        id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: "assistant",
        content,
      },
    ]);
  }

  function handleTemplateSelect(tpl: TemplateId) {
    setSelectedTemplate(tpl);
    setMessages((prev) => [
      ...prev,
      {
        id: `u_tpl_${tpl}`,
        role: "user",
        content: `I like the ${tpl} design.`,
      },
    ]);
    addAssistantMessage(
      "Great choice! Now I will ask you a few questions to fill your biodata. You can type your answers below.\n\nLet's start with your *Full Name*."
    );
    setCurrentFieldIndex(0);
  }

  function getCurrentField(): FormFieldSchema | null {
    if (currentFieldIndex < 0 || currentFieldIndex >= fieldsInFlow.length) {
      return null;
    }
    return fieldsInFlow[currentFieldIndex];
  }

  function goToNextQuestion() {
    const nextIndex = currentFieldIndex + 1;
    if (nextIndex < fieldsInFlow.length) {
      const nextField = fieldsInFlow[nextIndex];
      setCurrentFieldIndex(nextIndex);
      addAssistantMessage(
        `Now, please tell me your *${nextField.label}*${
          nextField.placeholder ? ` (e.g. ${nextField.placeholder})` : ""
        }.`
      );
    } else {
      // Ask for photo
      addAssistantMessage(
        "If you want, you can also add a photo.\nYou can either paste an image URL here, or click the upload button below to select a picture from your device."
      );
      setCurrentFieldIndex(fieldsInFlow.length); // mark as finished questions
    }
  }

  function handleUserSubmit() {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    // Append user message
    setMessages((prev) => [
      ...prev,
      {
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: trimmed,
      },
    ]);
    setInputValue("");

    // If we are still asking fields
    if (currentFieldIndex < fieldsInFlow.length) {
      const field = getCurrentField();
      if (field) {
        setFormData((prev) => ({
          ...prev,
          [field.id]: trimmed,
        }));
      }
      // Move to next field with a slight delay for UX
      setTimeout(() => {
        goToNextQuestion();
      }, 200);
      return;
    }

    // After all questions, this input is probably for photo URL
    if (!photo) {
      setPhoto(trimmed);
      addAssistantMessage(
        "Photo added. I have almost everything I need. When you are ready, click **Generate Biodata Preview** below."
      );
      return;
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto(reader.result);
        addAssistantMessage(
          "Nice picture! I have attached your photo to the biodata."
        );
      }
    };
    reader.readAsDataURL(file);
  }

  const templateData: TemplateData = useMemo(() => {
    const data: TemplateData = {
      ...formData,
      photo,
    };

    const personalFields = defaultFormFields
      .filter((f) => f.section === "personal" && formData[f.id])
      .map((f) => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));

    const familyFields = defaultFormFields
      .filter((f) => f.section === "family" && formData[f.id])
      .map((f) => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));

    const contactFields = defaultFormFields
      .filter((f) => f.section === "contact" && formData[f.id])
      .map((f) => ({
        id: f.id,
        label: f.label,
        value: formData[f.id] || "",
      }));

    data.personalFields = personalFields;
    data.familyFields = familyFields;
    data.contactFields = contactFields;
    data.customFields = [];

    return data;
  }, [formData, photo]);

  const showPreview = isFinished;

  function handleGeneratePreview() {
    setIsFinished(true);
    addAssistantMessage(
      "Here is your biodata preview based on the details you shared. You can still go back and edit details in the main editor later."
    );
  }

  function handleOpenEditor() {
    const searchParams = new URLSearchParams();
    if (selectedTemplate) searchParams.set("template", selectedTemplate);
    // We don't send all data to the /create page right now, but we could in a future version.
    navigate(`/create?${searchParams.toString()}`);
  }

  const currentField = getCurrentField();

  useEffect(() => {
    // If we already chose template but haven't started questions, start with first field prompt
    if (
      selectedTemplate &&
      messages.length === 1 &&
      currentFieldIndex === 0 &&
      !currentField
    ) {
      const first = fieldsInFlow[0];
      if (first) {
        addAssistantMessage(
          `Let's start with your *${first.label}*. ${
            first.placeholder ? `(e.g. ${first.placeholder})` : ""
          }`
        );
      }
    }
  }, [selectedTemplate, messages.length, currentFieldIndex, currentField, fieldsInFlow]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-16 bg-white border-b flex items-center justify-between px-4 sm:px-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-slate-100"
            >
              <ArrowLeft size={18} />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400">
              <MessageCircle size={14} />
              ShadiBio Assistant
            </div>
            <p className="text-sm font-medium text-slate-800">
              Guided biodata creation
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500">
          <span className="hidden md:inline">Progress</span>
          <div className="w-40">
            <Progress value={progressValue} />
          </div>
          <span className="w-10 text-right font-medium text-slate-700">
            {progressValue}%
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-4 lg:gap-6 p-3 sm:p-4 lg:p-6">
        {/* Chat column */}
        <div className="w-full lg:w-[420px] xl:w-[480px] flex flex-col gap-3">
          <Card className="flex-1 flex flex-col bg-white/90 backdrop-blur border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Sparkles className="text-primary" size={18} />
                Chat with your biodata assistant
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Answer the questions in simple language. I&apos;ll convert them
                into a clean, printable biodata for you.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-3 pt-2">
              <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-500">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Assistant is online and ready to help.
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-primary text-white rounded-br-sm"
                          : "bg-slate-100 text-slate-900 rounded-bl-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Template choices at the top of conversation */}
              {!formData.fullName && (
                <div className="mt-2">
                  <p className="text-xs text-slate-500 mb-2">
                    Choose a template style to begin:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={selectedTemplate === "royal" ? "default" : "outline"}
                      className="h-8 text-xs justify-start"
                      onClick={() => handleTemplateSelect("royal")}
                    >
                      Royal design
                    </Button>
                    <Button
                      variant={
                        selectedTemplate === "classic" ? "default" : "outline"
                      }
                      className="h-8 text-xs justify-start"
                      onClick={() => handleTemplateSelect("classic")}
                    >
                      Classic design
                    </Button>
                    <Button
                      variant={
                        selectedTemplate === "modern" ? "default" : "outline"
                      }
                      className="h-8 text-xs justify-start"
                      onClick={() => handleTemplateSelect("modern")}
                    >
                      Modern design
                    </Button>
                    <Button
                      variant={
                        selectedTemplate === "minimal" ? "default" : "outline"
                      }
                      className="h-8 text-xs justify-start"
                      onClick={() => handleTemplateSelect("minimal")}
                    >
                      Minimal design
                    </Button>
                  </div>
                </div>
              )}

              {/* Input area */}
              <div className="mt-3 border-t pt-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder={
                      currentField
                        ? `Type your answer for: ${currentField.label}`
                        : photo
                        ? "You can still add more comments if you like..."
                        : "Paste a photo URL or answer the assistant..."
                    }
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleUserSubmit();
                      }
                    }}
                  />
                  <Button
                    onClick={handleUserSubmit}
                    className="shrink-0"
                    disabled={!inputValue.trim()}
                  >
                    Send
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <label className="inline-flex items-center gap-1 cursor-pointer text-[11px] text-slate-500">
                    <UploadCloud size={14} className="text-slate-400" />
                    <span>Upload picture</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                  <span className="text-slate-300">•</span>
                  <span>Or paste image URL in the box above</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white/80">
            <CardContent className="py-3 flex items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-700">
                  Completion status
                </p>
                <Progress value={progressValue} />
                <p className="text-[11px] text-slate-500">
                  I have all the *required* details at around{" "}
                  <span className="font-semibold text-slate-800">
                    {progressValue}%
                  </span>{" "}
                  complete.
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <Button
                  size="sm"
                  className="text-xs gap-1"
                  variant={showPreview ? "outline" : "default"}
                  onClick={handleGeneratePreview}
                >
                  <CheckCircle2 size={14} />
                  {showPreview ? "Refresh Preview" : "Generate Preview"}
                </Button>
                <Button
                  size="sm"
                  className="text-xs gap-1"
                  variant="outline"
                  onClick={handleOpenEditor}
                >
                  Open full editor <ArrowRight size={12} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview column */}
        <div className="flex-1 bg-slate-100/60 rounded-2xl border border-slate-200 shadow-inner p-3 sm:p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Live Preview
              </p>
              <p className="text-sm font-medium text-slate-800">
                Your biodata as it will look when printed
              </p>
            </div>
            <div className="hidden sm:block text-[11px] text-slate-500">
              You can change template anytime from the chat.
            </div>
          </div>
          <div className="flex-1 overflow-y-auto flex items-start justify-center py-2">
            <div className="scale-[0.55] md:scale-[0.65] lg:scale-[0.75] origin-top shadow-2xl bg-white">
              {selectedTemplate === "royal" && (
                <TemplateRoyal data={templateData} />
              )}
              {selectedTemplate === "classic" && (
                <TemplateClassic data={templateData} />
              )}
              {selectedTemplate === "modern" && (
                <TemplateModern data={templateData} />
              )}
              {selectedTemplate === "minimal" && (
                <TemplateMinimal data={templateData} />
              )}
            </div>
          </div>
          {!showPreview && (
            <p className="text-[11px] text-slate-500 text-center mt-1">
              Fill in the details in the chat. I&apos;ll keep updating this
              preview for you automatically.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}


