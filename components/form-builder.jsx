"use client";

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Trash2, Plus, Eye, EyeOff, X } from "lucide-react"
import { toast } from "sonner"

export default function FormBuilder() {
  const [fields, setFields] = useState([])
  const [newFieldName, setNewFieldName] = useState("")
  const [newFieldType, setNewFieldType] = useState("string")
  const [showCopySection, setShowCopySection] = useState(false)
  const [passwordVisibility, setPasswordVisibility] = useState({})
  const [newOptionText, setNewOptionText] = useState({})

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
    { value: "radio", label: "Radio Button" },
    { value: "select", label: "Select Dropdown" },
    { value: "switch", label: "Switch/Toggle" },
  ]

  const createFormSchema = () => {
    if (fields.length === 0) {
      return z.object({})
    }

    const schemaFields= {}

    fields.forEach((field) => {
      let fieldSchema

      switch (field.type) {
        case "email":
          fieldSchema = z.string().email("Please enter a valid email address")
          break
        case "number":
          fieldSchema = z.string().regex(/^\d*\.?\d*$/, "Please enter a valid number")
          break
        case "tel":
          fieldSchema = z.string().regex(/^[\d\s\-()+]*$/, "Please enter a valid phone number")
          break
        case "url":
          fieldSchema = z.string().url("Please enter a valid URL")
          break
        case "password":
          fieldSchema = z.string().min(6, "Password must be at least 6 characters long")
          break
        case "radio":
        case "select":
          if (field.options && field.options.length > 0) {
            const validValues = field.options.map((opt) => opt.value)
            fieldSchema = z.enum(validValues, {
              required_error: `Please select a ${field.name.toLowerCase()}`,
            })
          } else {
            fieldSchema = z.string()
          }
          break
        case "switch":
          fieldSchema = z.boolean()
          break
        default:
          fieldSchema = z.string()
      }

      if (field.required && !["radio", "select", "switch"].includes(field.type)) {
        fieldSchema = fieldSchema.min(1, `${field.name} is required`)
      } else if (!field.required && !["radio", "select", "switch"].includes(field.type)) {
        fieldSchema = fieldSchema.optional().or(z.literal(""))
      }

      schemaFields[field.id] = fieldSchema
    })

    return z.object(schemaFields)
  }

  const createDefaultValues = () => {
    const defaultValues = {}
    fields.forEach((field) => {
      defaultValues[field.id] = field.type === "switch" ? false : ""
    })
    return defaultValues
  }

  const FormSchema = createFormSchema()
  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: createDefaultValues(),
  })

  // Reset form when fields change
  useEffect(() => {
    const newDefaultValues = createDefaultValues()
    form.reset(newDefaultValues)
  }, [fields, form])

  const addField = () => {
    if (newFieldName.trim()) {
      const newField = {
        id: Date.now().toString(),
        name: newFieldName.trim(),
        type: newFieldType,
        required: false,
        options: ["radio", "select"].includes(newFieldType) ? [] : undefined,
      }
      setFields([...fields, newField])

      if (["radio", "select"].includes(newFieldType)) {
        setNewOptionText((prev) => ({
          ...prev,
          [newField.id]: "",
        }))
      }

      setNewFieldName("")
      setNewFieldType("string")
    }
  }

  const removeField = (id) => {
    setFields(fields.filter((field) => field.id !== id))

    if (passwordVisibility[id]) {
      const newVisibility = { ...passwordVisibility }
      delete newVisibility[id]
      setPasswordVisibility(newVisibility)
    }

    if (newOptionText[id]) {
      const newOptionTexts = { ...newOptionText }
      delete newOptionTexts[id]
      setNewOptionText(newOptionTexts)
    }
  }

  const updateFieldRequired = (id, required) => {
    setFields(fields.map((field) => (field.id === id ? { ...field, required } : field)))
  }

  const togglePasswordVisibility = (fieldId) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }))
  }

  const addOption = (fieldId) => {
    const optionText = newOptionText[fieldId]?.trim()
    if (optionText) {
      const newOption = {
        id: Date.now().toString(),
        label: optionText,
        value: optionText.toLowerCase().replace(/\s+/g, "_"),
      }

      setFields((prev) =>
        prev.map((field) =>
          field.id === fieldId ? { ...field, options: [...(field.options || []), newOption] } : field,
        ),
      )

      setNewOptionText((prev) => ({
        ...prev,
        [fieldId]: "",
      }))
    }
  }

  const removeOption = (fieldId, optionId) => {
    setFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, options: field.options?.filter((opt) => opt.id !== optionId) } : field,
      ),
    )
  }

  const onSubmit = (data) => {
    toast("Form submitted successfully!", {
      description: (
        <pre className="mt-2 w-[320px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    })
  }

  const generateFormCode = () => {
    const formStructure = {
      fields: fields.map((field) => ({
        name: field.name,
        type: field.type,
        required: field.required,
        options: field.options || undefined,
      })),
    }
    return JSON.stringify(formStructure, null, 2)
  }

  const generateReactComponent = () => {
    return `"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff } from 'lucide-react'
import { toast } from "sonner"
import { useState } from "react"

const FormSchema = z.object({
${fields
  .map((field) => {
    const fieldName = field.name.toLowerCase().replace(/\s+/g, "")
    let validation = ""

    switch (field.type) {
      case "email":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").email("Please enter a valid email address")`
          : `${fieldName}: z.string().email("Please enter a valid email address").optional().or(z.literal(""))`
        break
      case "password":
        validation = field.required
          ? `${fieldName}: z.string().min(6, "Password must be at least 6 characters long")`
          : `${fieldName}: z.string().min(6, "Password must be at least 6 characters long").optional().or(z.literal(""))`
        break
      case "url":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").url("Please enter a valid URL")`
          : `${fieldName}: z.string().url("Please enter a valid URL").optional().or(z.literal(""))`
        break
      case "tel":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").regex(/^[\\d\\s\\-()+]*$/, "Please enter a valid phone number")`
          : `${fieldName}: z.string().regex(/^[\\d\\s\\-()+]*$/, "Please enter a valid phone number").optional().or(z.literal(""))`
        break
      case "number":
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required").regex(/^\\d*\\.?\\d*$/, "Please enter a valid number")`
          : `${fieldName}: z.string().regex(/^\\d*\\.?\\d*$/, "Please enter a valid number").optional().or(z.literal(""))`
        break
      case "radio":
      case "select":
        if (field.options && field.options.length > 0) {
          const validValues = field.options.map((opt) => `"${opt.value}"`).join(", ")
          validation = field.required
            ? `${fieldName}: z.enum([${validValues}], { required_error: "Please select a ${field.name.toLowerCase()}" })`
            : `${fieldName}: z.enum([${validValues}]).optional()`
        } else {
          validation = `${fieldName}: z.string().optional()`
        }
        break
      case "switch":
        validation = `${fieldName}: z.boolean().default(false)`
        break
      default:
        validation = field.required
          ? `${fieldName}: z.string().min(1, "${field.name} is required")`
          : `${fieldName}: z.string().optional().or(z.literal(""))`
    }
    return `  ${validation}`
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
  .map((field) => {
    const fieldName = field.name.toLowerCase().replace(/\s+/g, "")
    return field.type === "switch" ? `      ${fieldName}: false` : `      ${fieldName}: ""`
  })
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
    const fieldName = field.name.toLowerCase().replace(/\s+/g, "")

    if (field.type === "textarea") {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${field.required ? " *" : ""}</FormLabel>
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
          />`
    }

    if (field.type === "password") {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${field.required ? " *" : ""}</FormLabel>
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
          />`
    }

    if (field.type === "radio" && field.options && field.options.length > 0) {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>${field.name}${field.required ? " *" : ""}</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1"
                  >
${field.options
  .map(
    (option) => `                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="${option.value}" />
                      </FormControl>
                      <Label className="font-normal">
                        ${option.label}
                      </Label>
                    </FormItem>`,
  )
  .join("\n")}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />`
    }

    if (field.type === "select" && field.options && field.options.length > 0) {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${field.required ? " *" : ""}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select ${field.name.toLowerCase()}" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
${field.options
  .map((option) => `                    <SelectItem value="${option.value}">${option.label}</SelectItem>`)
  .join("\n")}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />`
    }

    if (field.type === "switch") {
      return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">
                    ${field.name}${field.required ? " *" : ""}
                  </FormLabel>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />`
    }

    const inputType = field.type === "string" ? "text" : field.type
    return `          <FormField
            control={form.control}
            name="${fieldName}"
            render={({ field }) => (
              <FormItem>
                <FormLabel>${field.name}${field.required ? " *" : ""}</FormLabel>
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
          />`
  })
  .join("\n")}
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Submitting..." : "Submit Form"}
          </Button>
        </form>
      </Form>
    </div>
  )
}`
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      toast("Copied to clipboard!", {
        description: "The code has been copied to your clipboard.",
      })
    } catch (err) {
      console.error("Failed to copy:", err)
      toast("Failed to copy", {
        description: "Please try again.",
      })
    }
  }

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
                  value={formField.value || ""}
                  rows={4}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )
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
                    value={formField.value || ""}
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
      )
    }

    if (field.type === "radio" && field.options && field.options.length > 0) {
      return (
        <FormField
          control={form.control}
          name={field.id}
          render={({ field: formField }) => (
            <FormItem className="space-y-3">
              <FormLabel>
                {field.name}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={formField.onChange}
                  value={formField.value || ""}
                  className="flex flex-col space-y-1"
                >
                  {field.options?.map((option) => (
                    <FormItem key={option.id} className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={option.value} />
                      </FormControl>
                      <Label className="font-normal">{option.label}</Label>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )
    }

    if (field.type === "select" && field.options && field.options.length > 0) {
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
              <Select onValueChange={formField.onChange} value={formField.value || ""}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={`Select ${field.name.toLowerCase()}`} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {field.options?.map((option) => (
                    <SelectItem key={option.id} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )
    }

    if (field.type === "switch") {
      return (
        <FormField
          control={form.control}
          name={field.id}
          render={({ field: formField }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">
                  {field.name}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
              </div>
              <FormControl>
                <Switch checked={formField.value || false} onCheckedChange={formField.onChange} />
              </FormControl>
            </FormItem>
          )}
        />
      )
    }

    const inputType = field.type === "string" ? "text" : field.type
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
                value={formField.value || ""}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Dynamic Shadcn Form Builder</h1>
        <p className="text-muted-foreground mt-2">Create forms with shadcn/ui components</p>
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
                placeholder="Enter field name (e.g., Name, Email, Gender)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fieldType">Field Type</Label>
              <Select value={newFieldType} onValueChange={(value) => setNewFieldType(value)}>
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

            <Button onClick={addField} className="w-full" disabled={!newFieldName.trim()}>
              <Plus className="w-4 h-4 mr-2" />
              Add Field
            </Button>

            {/* Fields List */}
            {fields.length > 0 && (
              <div className="space-y-3 mt-6">
                <h3 className="font-semibold">Added Fields:</h3>
                {fields.map((field) => (
                  <div key={field.id} className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{field.name}</div>
                        <div className="text-sm text-muted-foreground capitalize">
                          Type: {fieldTypeOptions.find((opt) => opt.value === field.type)?.label}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {field.type !== "switch" && (
                          <label className="flex items-center gap-1 text-sm">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) => updateFieldRequired(field.id, e.target.checked)}
                              className="rounded"
                            />
                            Required
                          </label>
                        )}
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

                    {/* Options Management for Radio and Select */}
                    {["radio", "select"].includes(field.type) && (
                      <div className="ml-4 p-3 bg-gray-50 rounded-lg space-y-3">
                        <h4 className="font-medium text-sm">
                          {field.type === "radio" ? "Radio Button Options:" : "Select Options:"}
                        </h4>

                        {/* Add Option Input */}
                        <div className="flex gap-2">
                          <Input
                            placeholder="Enter option text"
                            value={newOptionText[field.id] || ""}
                            onChange={(e) =>
                              setNewOptionText((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => addOption(field.id)}
                            disabled={!newOptionText[field.id]?.trim()}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Options List */}
                        {field.options && field.options.length > 0 && (
                          <div className="space-y-2">
                            {field.options.map((option) => (
                              <div
                                key={option.id}
                                className="flex items-center justify-between p-2 bg-white rounded border"
                              >
                                <span className="text-sm">{option.label}</span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeOption(field.id, option.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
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
            <CardDescription>See how your shadcn form will look</CardDescription>
          </CardHeader>
          <CardContent>
            {fields.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No fields added yet.</p>
                <p className="text-sm">Add some fields to see the preview.</p>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
            <CardDescription>Copy your shadcn/ui form structure to use elsewhere</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowCopySection(!showCopySection)} className="flex-1">
                {showCopySection ? "Hide" : "Show"} Form Code
              </Button>
              <Button onClick={() => copyToClipboard(generateFormCode())} className="flex-1">
                Copy JSON
              </Button>
              <Button onClick={() => copyToClipboard(generateReactComponent())} className="flex-1">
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
  )
}
