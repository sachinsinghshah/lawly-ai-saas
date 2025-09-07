"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ContractTemplateSelector } from "@/components/contracts/contract-template-selector";
import { DynamicContractForm } from "@/components/contracts/dynamic-contract-form";
import { ContractPreview } from "@/components/contracts/contract-preview";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  CheckCircle,
  Circle,
  ArrowRight,
  ArrowLeft,
  FileText,
  Sparkles,
  History,
  Edit,
} from "lucide-react";

interface ContractTemplate {
  id: string;
  name: string;
  type: string;
  description: string | null;
  template_content: string;
  fields: Record<string, any>;
  is_active: boolean;
}

interface ContractData {
  id?: string;
  title: string;
  content: string;
  type: string;
  status: "draft" | "generated" | "reviewed" | "finalized";
  metadata?: {
    generatedAt: string;
    template: string;
    wordCount: number;
  };
}

const STEPS = [
  {
    id: "select",
    label: "Select Template",
    description: "Choose a contract template",
  },
  {
    id: "form",
    label: "Fill Details",
    description: "Provide contract information",
  },
  {
    id: "generate",
    label: "Generate",
    description: "AI generates your contract",
  },
  { id: "review", label: "Review & Edit", description: "Review and finalize" },
];

function ContractsPageContent() {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] =
    useState<ContractTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [generatedContract, setGeneratedContract] =
    useState<ContractData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingContract, setEditingContract] = useState<ContractData | null>(
    null
  );
  const [isEditing, setIsEditing] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const supabase = createClient();

  // Check for editing mode on component mount
  useEffect(() => {
    // Check for edit parameter in URL
    if (editId) {
      const storedContract = localStorage.getItem("editingContract");
      if (storedContract) {
        try {
          const contract = JSON.parse(storedContract);
          setEditingContract(contract);
          setIsEditing(true);
          setGeneratedContract(contract);
          setFormData(contract.template_data || {});
          setCurrentStep(1); // Go to fill details step for editing

          // Find and set the template based on contract type
          fetchTemplateForEditing(contract);

          // Clear from localStorage
          localStorage.removeItem("editingContract");
        } catch (error) {
          console.error("Error parsing stored contract:", error);
          toast.error("Error loading contract for editing");
        }
      }
    }
  }, [editId]);

  const fetchTemplateForEditing = async (contract: ContractData) => {
    try {
      const { data, error } = await supabase
        .from("contract_templates")
        .select("*")
        .eq("type", contract.type)
        .eq("is_active", true)
        .limit(1)
        .single();

      if (error || !data) {
        console.warn("Template not found for contract type:", contract.type);
        return;
      }

      setSelectedTemplate(data);
      // Don't change the step here - it should stay at step 2 for editing
    } catch (error) {
      console.error("Error fetching template:", error);
    }
  };

  const handleTemplateSelect = (template: ContractTemplate) => {
    setSelectedTemplate(template);
    setCurrentStep(1);
  };

  const handleFormSubmit = async (data: Record<string, any>) => {
    setFormData(data);
    setIsGenerating(true);
    setCurrentStep(2);

    try {
      // Generate contract using API route
      const response = await fetch("/api/contracts/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          templateContent: selectedTemplate!.template_content,
          formData: data,
          contractType: selectedTemplate!.type,
          templateName: selectedTemplate!.name,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate contract");
      }

      const result = await response.json();

      const contractData: ContractData = {
        title: result.title,
        content: result.content,
        type: selectedTemplate!.type,
        status: "generated",
        metadata: result.metadata,
      };

      setGeneratedContract(contractData);
      setCurrentStep(3);
      toast.success("Contract generated successfully!");
    } catch (error) {
      console.error("Contract generation error:", error);
      toast.error("Failed to generate contract");
      setCurrentStep(1);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleContractSave = async (contract: ContractData) => {
    setIsSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("You must be logged in to save contracts");
        return;
      }

      if (isEditing && editingContract?.id) {
        // Update existing contract
        const { data, error } = await supabase
          .from("contracts")
          .update({
            title: contract.title,
            content: contract.content,
            status: contract.status,
            template_data: formData,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingContract.id)
          .eq("user_id", user.id)
          .select()
          .single();

        if (error) {
          throw error;
        }

        setGeneratedContract({ ...contract, id: editingContract.id });
        toast.success("Contract updated successfully!");

        // Redirect to history after successful update
        setTimeout(() => {
          router.push("/contracts/history");
        }, 1000);
      } else {
        // Create new contract
        const { data, error } = await supabase
          .from("contracts")
          .insert({
            user_id: user.id,
            title: contract.title,
            type: contract.type,
            content: contract.content,
            status: contract.status,
            template_data: formData,
          })
          .select()
          .single();

        if (error) {
          throw error;
        }

        setGeneratedContract({ ...contract, id: data.id });
        toast.success("Contract saved successfully!");
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(`Failed to ${isEditing ? "update" : "save"} contract`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async (format: "pdf" | "docx") => {
    if (!generatedContract) return;

    try {
      const response = await fetch("/api/contracts/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contract: generatedContract,
          format,
        }),
      });

      if (!response.ok) {
        throw new Error("Export failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `${generatedContract.title}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`Contract exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error(`Failed to export contract as ${format.toUpperCase()}`);
    }
  };

  const resetWizard = () => {
    setCurrentStep(0);
    setSelectedTemplate(null);
    setFormData({});
    setGeneratedContract(null);
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isEditing ? (
              <span className="flex items-center gap-2">
                <Edit className="h-8 w-8" />
                Edit Contract
              </span>
            ) : (
              "Contract Generator"
            )}
          </h1>
          <p className="text-muted-foreground">
            {isEditing
              ? `Editing: ${editingContract?.title || "Untitled Contract"}`
              : "Generate professional legal documents with AI assistance"}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/contracts/history")}
          >
            <History className="h-4 w-4 mr-2" />
            View History
          </Button>
          {isEditing && (
            <Button
              variant="outline"
              onClick={() => {
                setIsEditing(false);
                setEditingContract(null);
                setGeneratedContract(null);
                setFormData({});
                setSelectedTemplate(null);
                setCurrentStep(0);
                router.push("/contracts");
              }}
            >
              <FileText className="h-4 w-4 mr-2" />
              New Contract
            </Button>
          )}
        </div>
      </div>

      {/* Progress Steps */}
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">
                Step {currentStep + 1} of {STEPS.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center space-x-2 ${
                  index <= currentStep
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {index < currentStep ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <Circle className="h-5 w-5" />
                )}
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">{step.label}</p>
                  <p className="text-xs">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <div className="space-y-6">
        {currentStep === 0 && (
          <ContractTemplateSelector
            onTemplateSelect={handleTemplateSelect}
            selectedTemplateId={selectedTemplate?.id}
          />
        )}

        {currentStep === 1 && selectedTemplate && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {selectedTemplate.name}
                </CardTitle>
                <CardDescription>
                  {selectedTemplate.description}
                </CardDescription>
              </CardHeader>
            </Card>

            <DynamicContractForm
              template={selectedTemplate}
              onSubmit={handleFormSubmit}
              isLoading={isGenerating}
              initialData={formData}
            />

            <div className="flex gap-4">
              <Button variant="outline" onClick={goToPreviousStep}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Templates
              </Button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Sparkles className="h-12 w-12 text-primary mx-auto animate-pulse" />
                <h3 className="text-xl font-semibold">
                  Generating Your Contract
                </h3>
                <p className="text-muted-foreground">
                  AI is creating your legal document based on the provided
                  information...
                </p>
                <div className="w-full max-w-md mx-auto">
                  <Progress value={progress} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 3 && generatedContract && (
          <div className="space-y-6">
            <ContractPreview
              contract={generatedContract}
              onSave={handleContractSave}
              onExport={handleExport}
              isLoading={isSaving}
            />

            <div className="flex gap-4">
              <Button variant="outline" onClick={resetWizard}>
                Generate New Contract
              </Button>
              <Button variant="outline" onClick={goToPreviousStep}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Edit Details
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ContractsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    }>
      <ContractsPageContent />
    </Suspense>
  );
}
