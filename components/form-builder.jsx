"use client";

import { FormField } from "@/components/ui/form";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Trash2, Plus, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function FormBuilder() {
  const [fields, setFields] = useState([]);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("string");
  const [showCopySection, setShowCopySection] = useState(false);
  const [passwordVisibility, setPasswordVisibility] = useState({});

  const fieldTypeOptions = [
    { value: "string", label: "Text (String)" },
    { value: "email", label: "Email" },
    { value: "password", label: "Password" },
    { value: "tel", label: "Phone Number" },
    { value: "number", label: "Number" },
    { value: "date", label: "Date" },
    { value: "time", label: "Time" },
    { value: "datetime-local", label: "Date & Time" },
    { value: "url", label: "URL" },
    { value: "textarea", label: "Textarea (Long Text)" },
  ];

  // Create dynamic schema based on fields
  const createFormSchema = () => {
    const schemaFields = {};

    fields.forEach((field) => {
      let fieldSchema;

      switch (field.type) {
        case "email":
          fieldSchema = z.string().email("Please enter a valid email address");
          break;
        case "number":
          fieldSchema = z
            .string()
            .regex(/^\d*\.?\d*$/, "Please enter a valid number");
          break;
        case "tel":
          fieldSchema = z
            .string()
            .regex(/^[\d\s\-()+]*$/, "Please enter a valid phone number");
          break;
        case "url":
          fieldSchema = z.string().url("Please enter a valid URL");
          break;
        case "password":
          fieldSchema = z
            .string()
            .min(6, "Password must be at least 6 characters long");
          break;
        default:
          fieldSchema = z.string();
      }

      if (field.required) {
        fieldSchema = fieldSchema.min(1, `${field.name} is required`);
      } else {
        fieldSchema = fieldSchema.optional().or(z.literal(""));
      }

      schemaFields[field.id] = fieldSchema;
    });

    return z.object(schemaFields);
  };

  // Create form with dynamic schema
  const FormSchema = createFormSchema();
  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: fields.reduce((acc, field) => {
      acc[field.id] = "";
      return acc;
    }, {}),
  });

  const addField = () => {
    if (newFieldName.trim()) {
      const newField = {
        id: Date.now().toString(),
        name: newFieldName.trim(),
        type: newFieldType,
        required: false,
      };
      setFields([...fields, newField]);
      setNewFieldName("");
      setNewFieldType("string");
    }
  };

  const removeField = (id) => {
    setFields(fields.filter((field) => field.id !== id));
    if (passwordVisibility[id]) {
      const newVisibility = { ...passwordVisibility };
      delete newVisibility[id];
      setPasswordVisibility(newVisibility);
    }
  };

  const updateFieldRequired = (id, required) => {
    setFields(
      fields.map((field) => (field.id === id ? { ...field, required } : field))
    );
  };

  const togglePasswordVisibility = (fieldId) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const onSubmit = (data) => {
    toast("Form submitted successfully!", {
      description: (
        <pre className="mt-2 w-[320px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    });
  };

  const generateFormCode = () => {
    const formStructure = {
      fields: fields.map((field) => ({
        name: field.name,
        type: field.type,
        required: field.required,
      })),
    };
    return JSON.stringify(formStructure, null, 2);
  };

  const generateReactComponent = () => {
    return `"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Eye, EyeOff } from 'lucide-react'
import { toast } from "sonner"
import { useState } from "react"

const FormSchema = z.object({
${fields
  .map((field) => {
    const fieldName = field.name.toLowerCase().replace(/\s+/g, "");
    let validation = "";

    switch (field.type) {
      case "email":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").email("Please enter a valid email address")`
          : `${fieldName}: z.string().email("Please enter a valid email address").optional().or(z.literal(""))`;
        break;
      case "password":
        validation = field.required
          ? `${fieldName}: z.string().min(6, "Password must be at least 6 characters long")`
          : `${fieldName}: z.string().min(6, "Password must be at least 6 characters long").optional().or(z.literal(""))`;
        break;
      case "url":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").url("Please enter a valid URL")`
          : `${fieldName}: z.string().url("Please enter a valid URL").optional().or(z.literal(""))`;
        break;
      case "tel":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").regex(/^[\\d\\s\\-()+]*$/, "Please enter a valid phone number")`
          : `${fieldName}: z.string().regex(/^[\\d\\s\\-()+]*$/, "Please enter a valid phone number").optional().or(z.literal(""))`;
        break;
      case "number":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").regex(/^\\d*\\.?\\d*$/, "Please enter a valid number")`
          : `${fieldName}: z.string().regex(/^\\d*\\.?\\d*$/, "Please enter a valid number").optional().or(z.literal(""))`;
        break;
      default:
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required")`
          : `${fieldName}: z.string().optional().or(z.literal(""))`;
    }
    return `  ${validation}`;
  })
  .join(",\n")}
})

export function GeneratedForm() {
  const [loading, setLoading] = useState(false)
  const [passwordVisibility, setPasswordVisibility] = useState({
${fields
  .filter((f) => f.type === "password")
  .map((field) => `    ${field.name.toLowerCase().replace(/\s+/g, "")}: false`)
  .join(",\n")}
  })

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
${fields
  .map((field) => `      ${field.name.toLowerCase().replace(/\s+/g, "")}: ""`)
  .join(",\n")}
    },
  })

  const togglePasswordVisibility = (fieldName: string) => {
    setPasswordVisibility(prev => ({
      ...prev,
      [fieldName]: !prev[fieldName]
    }))
  }

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setLoading(true)
    
    try {
      const response = await fetch('/api/submit-form', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      if (response.ok) {
        const result = await response.json()
        toast("Form submitted successfully!", {
          description: "Your form has been submitted successfully."
        })
        form.reset()
      } else {
        throw new Error('Failed to submit form')
      }
    } catch (error) {
      toast("Error", {
        description: "There was an error submitting your form. Please try again."
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Generated Form</h2>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
${fields
  .map((field) => {
    const fieldName = field.name.toLowerCase().replace(/\s+/g, "");

    if (field.type === "textarea") {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${
        field.required ? " *" : ""
      }</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter ${field.name.toLowerCase()}"
                    {...field}
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />`;
    }

    if (field.type === "password") {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${
        field.required ? " *" : ""
      }</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={passwordVisibility.${fieldName} ? "text" : "password"}
                      placeholder="Enter ${field.name.toLowerCase()}"
                      {...field}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePasswordVisibility('${fieldName}')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-transparent"
                    >
                      {passwordVisibility.${fieldName} ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />`;
    }

    const inputType = field.type === "string" ? "text" : field.type;
    return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${
      field.required ? " *" : ""
    }</FormLabel>
                <FormControl>
                  <Input
                    type="${inputType}"
                    placeholder="Enter ${field.name.toLowerCase()}"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />`;
  })
  .join("\n")}
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Submitting..." : "Submit Form"}
          </Button>
        </form>
      </Form>
    </div>
  )
}`;
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard!", {
        description: "The code has been copied to your clipboard.",
      });
    } catch (err) {
      console.error("Failed to copy:", err);
      toast("Failed to copy", {
        description: "Please try again.",
      });
    }
  };

  const renderPreviewField = (field) => {
    if (field.type === "textarea") {
      return (
        <FormField
          control={form.control}
          name={field.id}
          render={({ field: formField }) => (
            <FormItem>
              <FormLabel>
                {field.name}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder={`Enter ${field.name.toLowerCase()}`}
                  {...formField}
                  rows={4}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );
    }

    if (field.type === "password") {
      return (
        <FormField
          control={form.control}
          name={field.id}
          render={({ field: formField }) => (
            <FormItem>
              <FormLabel>
                {field.name}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={passwordVisibility[field.id] ? "text" : "password"}
                    placeholder={`Enter ${field.name.toLowerCase()}`}
                    {...formField}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePasswordVisibility(field.id)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-transparent"
                  >
                    {passwordVisibility[field.id] ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );
    }

    const inputType = field.type === "string" ? "text" : field.type;
    return (
      <FormField
        control={form.control}
        name={field.id}
        render={({ field: formField }) => (
          <FormItem>
            <FormLabel>
              {field.name}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </FormLabel>
            <FormControl>
              <Input
                type={inputType}
                placeholder={`Enter ${field.name.toLowerCase()}`}
                {...formField}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Dynamic Shadcn Form Builder</h1>
        <p className="text-muted-foreground mt-2">
          Create forms with shadcn/ui components
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Builder Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Add New Field</CardTitle>
            <CardDescription>Create fields for your form</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fieldName">Field Name</Label>
              <Input
                id="fieldName"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                placeholder="Enter field name (e.g., Name, Email, Password)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fieldType">Field Type</Label>
              <Select
                value={newFieldType}
                onValueChange={(value) => setNewFieldType(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select field type" />
                </SelectTrigger>
                <SelectContent>
                  {fieldTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={addField}
              className="w-full"
              disabled={!newFieldName.trim()}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Field
            </Button>

            {/* Fields List */}
            {fields.length > 0 && (
              <div className="space-y-3 mt-6">
                <h3 className="font-semibold">Added Fields:</h3>
                {fields.map((field) => (
                  <div
                    key={field.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="font-medium">{field.name}</div>
                      <div className="text-sm text-muted-foreground capitalize">
                        Type:{" "}
                        {
                          fieldTypeOptions.find(
                            (opt) => opt.value === field.type
                          )?.label
                        }
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-sm">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) =>
                            updateFieldRequired(field.id, e.target.checked)
                          }
                          className="rounded"
                        />
                        Required
                      </label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeField(field.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Form Preview Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Form Preview</CardTitle>
            <CardDescription>
              See how your shadcn form will look
            </CardDescription>
          </CardHeader>
          <CardContent>
            {fields.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No fields added yet.</p>
                <p className="text-sm">Add some fields to see the preview.</p>
              </div>
            ) : (
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  {fields.map((field) => (
                    <div key={field.id}>{renderPreviewField(field)}</div>
                  ))}
                  <Button type="submit" className="w-full">
                    Submit Form
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Copy Form Section */}
      {fields.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Copy shadcn Form Code</CardTitle>
            <CardDescription>
              Copy your shadcn/ui form structure to use elsewhere
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowCopySection(!showCopySection)}
                className="flex-1"
              >
                {showCopySection ? "Hide" : "Show"} Form Code
              </Button>
              <Button
                onClick={() => copyToClipboard(generateFormCode())}
                className="flex-1"
              >
                Copy JSON
              </Button>
              <Button
                onClick={() => copyToClipboard(generateReactComponent())}
                className="flex-1"
              >
                Copy shadcn Code
              </Button>
            </div>

            {showCopySection && (
              <div className="space-y-3">
                <div>
                  <Label>Form Structure (JSON)</Label>
                  <pre className="mt-2 p-4 bg-gray-100 rounded-lg text-sm overflow-x-auto">
                    <code>{generateFormCode()}</code>
                  </pre>
                </div>

                <div>
                  <Label>shadcn/ui Form Component (Ready to Use)</Label>
                  <pre className="mt-2 p-4 bg-gray-100 rounded-lg text-sm overflow-x-auto">
                    <code>{generateReactComponent()}</code>
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
