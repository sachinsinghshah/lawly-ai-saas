"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Download,
  Edit3,
  Save,
  X,
  FileText,
  Calendar,
  User,
  Hash,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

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

interface ContractPreviewProps {
  contract: ContractData;
  onSave: (contract: ContractData) => void;
  onExport: (format: "pdf" | "docx") => void;
  isLoading?: boolean;
  showEditor?: boolean;
}

export function ContractPreview({
  contract,
  onSave,
  onExport,
  isLoading = false,
  showEditor = false,
}: ContractPreviewProps) {
  const [isEditing, setIsEditing] = useState(showEditor);
  const [editedContract, setEditedContract] = useState(contract);
  const [isPreviewMode, setIsPreviewMode] = useState(true);

  const handleSave = async () => {
    try {
      await onSave(editedContract);
      setIsEditing(false);
      toast.success("Contract saved successfully");
    } catch (error) {
      toast.error("Failed to save contract");
    }
  };

  const handleCancel = () => {
    setEditedContract(contract);
    setIsEditing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "generated":
        return "bg-blue-100 text-blue-800";
      case "reviewed":
        return "bg-yellow-100 text-yellow-800";
      case "finalized":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatContent = (content: string) => {
    // Basic formatting for better readability
    return content.split("\n\n").map((paragraph, index) => (
      <p key={index} className="mb-4 text-sm leading-relaxed">
        {paragraph}
      </p>
    ));
  };

  return (
    <div className="space-y-6">
      {/* Contract Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-2xl">
                {isEditing ? (
                  <Input
                    value={editedContract.title}
                    onChange={(e) =>
                      setEditedContract({
                        ...editedContract,
                        title: e.target.value,
                      })
                    }
                    className="text-2xl font-bold border-none p-0 focus:ring-0"
                  />
                ) : (
                  contract.title
                )}
              </CardTitle>
              <CardDescription>Contract Type: {contract.type}</CardDescription>
            </div>
            <Badge className={getStatusColor(contract.status)}>
              {contract.status.charAt(0).toUpperCase() +
                contract.status.slice(1)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {contract.metadata?.generatedAt && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Generated</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(
                      contract.metadata.generatedAt
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
            {contract.metadata?.template && (
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Template</p>
                  <p className="text-sm text-muted-foreground">
                    {contract.metadata.template}
                  </p>
                </div>
              </div>
            )}
            {contract.metadata?.wordCount && (
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Word Count</p>
                  <p className="text-sm text-muted-foreground">
                    {contract.metadata.wordCount.toLocaleString()} words
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Contract Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3">
            {!isEditing ? (
              <>
                <Button onClick={() => setIsEditing(true)} variant="outline">
                  <Edit3 className="mr-2 h-4 w-4" />
                  Edit Contract
                </Button>
                <Button
                  onClick={() => setIsPreviewMode(!isPreviewMode)}
                  variant="outline"
                >
                  {isPreviewMode ? (
                    <>
                      <EyeOff className="mr-2 h-4 w-4" />
                      Show Raw Text
                    </>
                  ) : (
                    <>
                      <Eye className="mr-2 h-4 w-4" />
                      Show Preview
                    </>
                  )}
                </Button>
              </>
            ) : (
              <>
                <Button onClick={handleSave} disabled={isLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
                <Button onClick={handleCancel} variant="outline">
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </>
            )}

            <Separator orientation="vertical" className="h-8" />

            <Button
              onClick={() => onExport("pdf")}
              variant="outline"
              disabled={isLoading}
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
            <Button
              onClick={() => onExport("docx")}
              variant="outline"
              disabled={isLoading}
            >
              <Download className="mr-2 h-4 w-4" />
              Export DOCX
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Contract Content */}
      <Card>
        <CardHeader>
          <CardTitle>Contract Content</CardTitle>
          <CardDescription>
            {isEditing
              ? "Edit the contract content below"
              : "Review the generated contract content"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <Label htmlFor="contract-content">Contract Content</Label>
              <Textarea
                id="contract-content"
                value={editedContract.content}
                onChange={(e) =>
                  setEditedContract({
                    ...editedContract,
                    content: e.target.value,
                  })
                }
                className="min-h-[500px] font-mono text-sm"
                placeholder="Enter contract content..."
              />
              <p className="text-sm text-muted-foreground">
                Word count:{" "}
                {editedContract.content.split(" ").length.toLocaleString()}
              </p>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              {isPreviewMode ? (
                <div className="bg-white border rounded-lg p-6 shadow-sm">
                  {formatContent(contract.content)}
                </div>
              ) : (
                <pre className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-lg overflow-auto max-h-[600px]">
                  {contract.content}
                </pre>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}





