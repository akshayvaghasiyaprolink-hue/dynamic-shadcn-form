"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, Code } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RelationshipGuide } from "@/components/relationship-guide"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"

const mongooseTypes = ["String", "Number", "Date", "Boolean", "Array", "ObjectId", "Mixed", "Reference"]

export default function MVCGenerator() {
  const [modelName, setModelName] = useState("")
  const [fields, setFields] = useState([
    {
      name: "",
      type: "String",
      required: false,
      isReference: false,
      referenceModel: "",
      isArray: false,
      unique: false,
      defaultValue: "",
      min: "",
      max: "",
      isEnum: false,
      enumOptions: [],
    },
  ])
  const [generatedCode, setGeneratedCode] = useState(null)
  const [availableModels, setAvailableModels] = useState([])

  const addField = () => {
    setFields([
      ...fields,
      {
        name: "",
        type: "String",
        required: false,
        isReference: false,
        referenceModel: "",
        isArray: false,
        unique: false,
        defaultValue: "",
        min: "",
        max: "",
        isEnum: false,
        enumOptions: [],
      },
    ])
    toast.success("New field added!")
  }

  const removeField = (index) => {
    if (fields.length > 1) {
      setFields(fields.filter((_, i) => i !== index))
      toast.success("Field removed!")
    } else {
      toast.error("At least one field is required!")
    }
  }

  const updateField = (index, key, value) => {
    const updatedFields = fields.map((field, i) => (i === index ? { ...field, [key]: value } : field))
    setFields(updatedFields)
  }

  const addEnumOption = (fieldIndex, option) => {
    if (option.trim()) {
      const updatedFields = fields.map((field, i) =>
        i === fieldIndex ? { ...field, enumOptions: [...field.enumOptions, option.trim()] } : field,
      )
      setFields(updatedFields)
      toast.success(`Enum option "${option}" added!`)
    } else {
      toast.error("Enum option cannot be empty!")
    }
  }

  const removeEnumOption = (fieldIndex, optionIndex) => {
    const updatedFields = fields.map((field, i) =>
      i === fieldIndex ? { ...field, enumOptions: field.enumOptions.filter((_, j) => j !== optionIndex) } : field,
    )
    setFields(updatedFields)
    toast.success("Enum option removed!")
  }

  const generateModel = () => {
    const schemaFields = fields
      .filter((field) => field.name.trim() !== "")
      .map((field) => {
        let fieldDef = `    ${field.name}: `

        if (field.type === "ObjectId") {
          if (field.isArray) {
            fieldDef += `[{\n      type: mongoose.Schema.Types.ObjectId,\n      ref: '${field.referenceModel}'`
          } else {
            fieldDef += `{\n      type: mongoose.Schema.Types.ObjectId,\n      ref: '${field.referenceModel}'`
          }
          if (field.required) {
            if (field.isArray) {
              fieldDef += `,\n      required: [true, 'At least 1 ${field.referenceModel.toLowerCase()} is required']`
              fieldDef += `,\n      validate: {\n        validator: function(v) { return v && v.length > 0; },\n        message: 'At least 1 ${field.referenceModel.toLowerCase()} needed'\n      }`
            } else {
              fieldDef += `,\n      required: [true, '${field.name} is required']`
            }
          }
          if (field.unique) {
            fieldDef += `,\n      unique: [true, '${field.name} must be unique']`
          }
          fieldDef += `\n    }`
          if (field.isArray) {
            fieldDef += `]`
          }
        } else {
          if (field.isArray) {
            fieldDef += `[{\n      type: ${field.type}`
            if (field.required) {
              fieldDef += `,\n      required: [true, 'At least 1 ${field.name.slice(0, -1)} needed']`
            }
            fieldDef += `\n    }]`
          } else {
            fieldDef += `{\n      type: ${field.type}`

            if (field.required) {
              fieldDef += `,\n      required: [true, '${field.name} is required']`
            }

            if (field.unique) {
              fieldDef += `,\n      unique: [true, '${field.name} must be unique']`
            }

            if (field.defaultValue) {
              // Handle different default value types
              if (field.type === "String" || field.isEnum) {
                fieldDef += `,\n      default: '${field.defaultValue}'`
              } else if (field.type === "Number") {
                fieldDef += `,\n      default: ${field.defaultValue}`
              } else if (field.type === "Boolean") {
                fieldDef += `,\n      default: ${field.defaultValue.toLowerCase()}`
              } else {
                fieldDef += `,\n      default: ${field.defaultValue}`
              }
            }

            // Add min/max for numbers with custom messages
            if (field.type === "Number") {
              if (field.min) {
                fieldDef += `,\n      min: [${field.min}, '${field.name} must be at least ${field.min}']`
              }
              if (field.max) {
                fieldDef += `,\n      max: [${field.max}, '${field.name} must not exceed ${field.max}']`
              }
            }

            // Add min/max length for strings with custom messages
            if (field.type === "String") {
              if (field.min) {
                fieldDef += `,\n      minlength: [${field.min}, '${field.name} must be at least ${field.min} characters long']`
              }
              if (field.max) {
                fieldDef += `,\n      maxlength: [${field.max}, '${field.name} must not exceed ${field.max} characters']`
              }
            }

            // Add enum options with custom message
            if (field.isEnum && field.enumOptions.length > 0) {
              fieldDef += `,\n      enum: {\n        values: [${field.enumOptions.map((opt) => `'${opt}'`).join(", ")}],\n        message: '${field.name} must be one of: ${field.enumOptions.join(", ")}'\n      }`
            }

            fieldDef += `\n    }`
          }
        }

        return fieldDef
      })
      .join(",\n")

    return `const mongoose = require('mongoose');

const ${modelName.toLowerCase()}Schema = new mongoose.Schema({
${schemaFields}
}, {
  timestamps: true
});

// Custom error handling for unique fields
${modelName.toLowerCase()}Schema.post('save', function(error, doc, next) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    next(new Error(\`\${field} must be unique\`));
  } else {
    next(error);
  }
});

module.exports = mongoose.model('${modelName}', ${modelName.toLowerCase()}Schema);`
  }

  const generateController = () => {
    const modelNameLower = modelName.toLowerCase()
    const ModelName = modelName.charAt(0).toUpperCase() + modelName.slice(1)

    // Get reference fields for population
    const referenceFields = fields
      .filter((field) => field.type === "ObjectId" && field.name.trim() !== "")
      .map((field) => field.name)

    const populateArray = referenceFields.length > 0 ? `['${referenceFields.join("', '")}']` : "null"

    // Get searchable fields (String fields)
    const searchableFields = fields
      .filter((field) => field.type === "String" && field.name.trim() !== "")
      .map((field) => field.name)

    const searchFieldsArray = searchableFields.length > 0 ? `['${searchableFields.join("', '")}']` : "[]"

    return `const ${ModelName} = require('../models/${ModelName}');
const tryGuard = require('../utils/tryGuard');
const paginate = require('../utils/paginate');

// Get all ${modelNameLower}s with pagination, search, and filters
exports.getAll${ModelName}s = tryGuard(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    ...filters
  } = req.query;

  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
  
  const result = await paginate({
    model: ${ModelName},
    page: parseInt(page),
    limit: parseInt(limit),
    searchFields: ${searchFieldsArray},
    searchTerm: search,
    filters,
    sort,
    populate: ${populateArray}
  });

  res.status(200).json({
    success: true,
    message: '${ModelName}s retrieved successfully',
    ...result
  });
});

// Get single ${modelNameLower}
exports.get${ModelName} = tryGuard(async (req, res) => {
  let query = ${ModelName}.findById(req.params.id);
  
  ${referenceFields.length > 0 ? `query = query.populate('${referenceFields.join("').populate('")}');` : ""}
  
  const ${modelNameLower} = await query;
  
  if (!${modelNameLower}) {
    return res.status(404).json({
      success: false,
      message: '${ModelName} not found'
    });
  }
  
  res.status(200).json({
    success: true,
    data: ${modelNameLower}
  });
});

// Create ${modelNameLower}
exports.create${ModelName} = tryGuard(async (req, res) => {
  const ${modelNameLower} = await ${ModelName}.create(req.body);
  
  ${referenceFields.length > 0 ? `await ${modelNameLower}.populate('${referenceFields.join("').populate('")}');` : ""}
  
  res.status(201).json({
    success: true,
    message: '${ModelName} created successfully',
    data: ${modelNameLower}
  });
});

// Update ${modelNameLower}
exports.update${ModelName} = tryGuard(async (req, res) => {
  let query = ${ModelName}.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  
  ${referenceFields.length > 0 ? `query = query.populate('${referenceFields.join("').populate('")}');` : ""}
  
  const ${modelNameLower} = await query;
  
  if (!${modelNameLower}) {
    return res.status(404).json({
      success: false,
      message: '${ModelName} not found'
    });
  }
  
  res.status(200).json({
    success: true,
    message: '${ModelName} updated successfully',
    data: ${modelNameLower}
  });
});

// Delete ${modelNameLower}
exports.delete${ModelName} = tryGuard(async (req, res) => {
  const ${modelNameLower} = await ${ModelName}.findByIdAndDelete(req.params.id);
  
  if (!${modelNameLower}) {
    return res.status(404).json({
      success: false,
      message: '${ModelName} not found'
    });
  }
  
  res.status(200).json({
    success: true,
    message: '${ModelName} deleted successfully'
  });
});`
  }

  const generateRoute = () => {
    const modelNameLower = modelName.toLowerCase()
    const ModelName = modelName.charAt(0).toUpperCase() + modelName.slice(1)

    return `const express = require('express');
const router = express.Router();
const {
  getAll${ModelName}s,
  get${ModelName},
  create${ModelName},
  update${ModelName},
  delete${ModelName}
} = require('../controllers/${modelNameLower}Controller');

// GET /api/${modelNameLower}s - Get all ${modelNameLower}s
router.get('/', getAll${ModelName}s);

// GET /api/${modelNameLower}s/:id - Get single ${ModelName}
router.get('/:id', get${ModelName});

// POST /api/${modelNameLower}s - Create new ${modelNameLower}
router.post('/', create${ModelName});

// PUT /api/${modelNameLower}s/:id - Update ${modelNameLower}
router.put('/:id', update${ModelName});

// DELETE /api/${modelNameLower}s/:id - Delete ${ModelName}
router.delete('/:id', delete${ModelName});

module.exports = router;`
  }

  const generateTryGuard = () => {
    return `const tryGuard = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = tryGuard;`
  }

  const generatePaginate = () => {
    return `const paginate = async ({
  model,
  page = 1,
  limit = 10,
  searchFields = [],
  searchTerm = '',
  filters = {},
  projection = {},
  sort = { createdAt: -1 },
  populate = null
}) => {
  const skip = (page - 1) * limit;

  // 🔍 Build search query (case-insensitive)
  let searchQuery = {};
  if (searchTerm && searchFields.length > 0) {
    searchQuery = {
      $or: searchFields.map(field => ({
        [field]: { $regex: decodeURIComponent(searchTerm), $options: 'i' }
      }))
    };
  }

  const query = { ...filters, ...searchQuery };

  let dbQuery = model.find(query, projection).sort(sort).skip(skip).limit(limit);

  if (populate) {
    // Support single or multiple populate fields
    if (Array.isArray(populate)) {
      populate.forEach(p => {
        dbQuery = dbQuery.populate(p);
      });
    } else {
      dbQuery = dbQuery.populate(populate);
    }
  }

  const [data, total] = await Promise.all([
    dbQuery,
    model.countDocuments(query)
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    totalPages,
    totalItems: total,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null,
    data
  };
};

module.exports = paginate;`
  }

  const handleGenerate = () => {
    if (!modelName.trim()) {
      toast.error("Please enter model name!")
      return
    }

    if (fields.every((field) => !field.name.trim())) {
      toast.error("Please add at least one field!")
      return
    }

    // Check for ObjectId fields without reference models
    const invalidObjectIdFields = fields.filter(
      (field) => field.type === "ObjectId" && field.name.trim() !== "" && !field.referenceModel.trim(),
    )

    if (invalidObjectIdFields.length > 0) {
      toast.error(`ObjectId fields need reference models: ${invalidObjectIdFields.map((f) => f.name).join(", ")}`)
      return
    }

    const code = {
      model: generateModel(),
      controller: generateController(),
      route: generateRoute(),
      tryGuard: generateTryGuard(),
      paginate: generatePaginate(),
    }

    setGeneratedCode(code)
    toast.success("🎉 MVC files generated successfully!")
  }

  const copyToClipboard = async (text, fileName="") => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`📋 ${fileName || "Code"} copied to clipboard!`)
    } catch (error) {
      toast.error("Failed to copy to clipboard!")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">MVC Generator</h1>
          <p className="text-gray-600">Generate MongoDB Model, Controller & Routes</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                Model Configuration
              </CardTitle>
              <CardDescription>Define your model name and fields to generate MVC files</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Model Name */}
              <div className="space-y-2">
                <Label htmlFor="modelName">Model Name</Label>
                <Input
                  id="modelName"
                  placeholder="e.g., User, Product, Order"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
              </div>

              {/* Fields */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Fields</Label>
                  <Button onClick={addField} size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-1" />
                    Add Field
                  </Button>
                </div>

                {fields.map((field, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg bg-gray-50">
                    <div className="flex gap-2 items-end">
                      <div className="flex-1">
                        <Label className="text-xs">Field Name</Label>
                        <Input
                          placeholder="Field name"
                          value={field.name}
                          onChange={(e) => updateField(index, "name", e.target.value)}
                        />
                      </div>
                      <div className="w-32">
                        <Label className="text-xs">Type</Label>
                        <Select value={field.type} onValueChange={(value) => updateField(index, "type", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {mongooseTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={() => removeField(index)}
                        size="sm"
                        variant="outline"
                        disabled={fields.length === 1}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Checkboxes Row 1 */}
                    <div className="flex gap-4 items-center flex-wrap">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`required-${index}`}
                          checked={field.required}
                          onCheckedChange={(checked) => updateField(index, "required", checked)}
                        />
                        <Label htmlFor={`required-${index}`} className="text-xs">
                          Required
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`unique-${index}`}
                          checked={field.unique}
                          onCheckedChange={(checked) => updateField(index, "unique", checked)}
                        />
                        <Label htmlFor={`unique-${index}`} className="text-xs">
                          Unique
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`array-${index}`}
                          checked={field.isArray}
                          onCheckedChange={(checked) => updateField(index, "isArray", checked)}
                        />
                        <Label htmlFor={`array-${index}`} className="text-xs">
                          Array
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`enum-${index}`}
                          checked={field.isEnum}
                          onCheckedChange={(checked) => updateField(index, "isEnum", checked)}
                        />
                        <Label htmlFor={`enum-${index}`} className="text-xs">
                          Enum
                        </Label>
                      </div>
                    </div>

                    {/* Default Value */}
                    <div className="space-y-2">
                      <Label className="text-xs">Default Value</Label>
                      <Input
                        placeholder="Default value (optional)"
                        value={field.defaultValue}
                        onChange={(e) => updateField(index, "defaultValue", e.target.value)}
                      />
                    </div>

                    {/* Min/Max for Numbers */}
                    {(field.type === "Number" || field.type === "String") && (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-2">
                          <Label className="text-xs">{field.type === "Number" ? "Min Value" : "Min Length"}</Label>
                          <Input
                            type="number"
                            placeholder={field.type === "Number" ? "Min value" : "Min length"}
                            value={field.min}
                            onChange={(e) => updateField(index, "min", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">{field.type === "Number" ? "Max Value" : "Max Length"}</Label>
                          <Input
                            type="number"
                            placeholder={field.type === "Number" ? "Max value" : "Max length"}
                            value={field.max}
                            onChange={(e) => updateField(index, "max", e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    {/* Enum Options */}
                    {field.isEnum && (
                      <div className="space-y-2">
                        <Label className="text-xs">Enum Options</Label>
                        <div className="space-y-2">
                          {field.enumOptions.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex gap-2 items-center">
                              <Input value={option} readOnly className="flex-1" />
                              <Button onClick={() => removeEnumOption(index, optionIndex)} size="sm" variant="outline">
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add enum option"
                              onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                  addEnumOption(index, e.currentTarget.value)
                                  e.currentTarget.value = ""
                                }
                              }}
                            />
                            <Button
                              onClick={(e) => {
                                const input = e.currentTarget.previousElementSibling
                                addEnumOption(index, input.value)
                                input.value = ""
                              }}
                              size="sm"
                              variant="outline"
                            >
                              Add
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Reference Model */}
                    {field.type === "ObjectId" && (
                      <div className="space-y-2">
                        <Label className="text-xs">Reference Model</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Model name (e.g., User, Category)"
                            value={field.referenceModel}
                            onChange={(e) => updateField(index, "referenceModel", e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            onClick={() => {
                              if (field.referenceModel && !availableModels.includes(field.referenceModel)) {
                                setAvailableModels([...availableModels, field.referenceModel])
                                toast.success(`Model "${field.referenceModel}" added to list!`)
                              }
                            }}
                            size="sm"
                            variant="outline"
                          >
                            Add to Models
                          </Button>
                        </div>
                        {availableModels.length > 0 && (
                          <Select
                            value={field.referenceModel}
                            onValueChange={(value) => updateField(index, "referenceModel", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select existing model" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableModels.map((model) => (
                                <SelectItem key={model} value={model}>
                                  {model}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Button onClick={handleGenerate} className="w-full" size="lg">
                Generate MVC Files
              </Button>
            </CardContent>
          </Card>

          {/* Relationship Guide */}
          <div className="lg:col-span-1">
            <RelationshipGuide />
          </div>

          {/* Generated Code */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Generated Code</CardTitle>
              <CardDescription>Your generated MVC files will appear here</CardDescription>
            </CardHeader>
            <CardContent>
              {generatedCode ? (
                <Tabs defaultValue="model" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="model">Model</TabsTrigger>
                    <TabsTrigger value="controller">Controller</TabsTrigger>
                    <TabsTrigger value="route">Routes</TabsTrigger>
                  </TabsList>

                  <div className="mt-4">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="utils">Utils</TabsTrigger>
                      <TabsTrigger value="all">All Files</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="model" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">
                        {modelName.charAt(0).toUpperCase() + modelName.slice(1)}.js
                      </Label>
                      <Button onClick={() => copyToClipboard(generatedCode.model, "Model")} size="sm" variant="outline">
                        Copy
                      </Button>
                    </div>
                    <Textarea value={generatedCode.model} readOnly className="font-mono text-sm h-96" />
                  </TabsContent>

                  <TabsContent value="controller" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">{modelName.toLowerCase()}Controller.js</Label>
                      <Button
                        onClick={() => copyToClipboard(generatedCode.controller, "Controller")}
                        size="sm"
                        variant="outline"
                      >
                        Copy
                      </Button>
                    </div>
                    <Textarea value={generatedCode.controller} readOnly className="font-mono text-sm h-96" />
                  </TabsContent>

                  <TabsContent value="route" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">{modelName.toLowerCase()}Routes.js</Label>
                      <Button
                        onClick={() => copyToClipboard(generatedCode.route, "Routes")}
                        size="sm"
                        variant="outline"
                      >
                        Copy
                      </Button>
                    </div>
                    <Textarea value={generatedCode.route} readOnly className="font-mono text-sm h-96" />
                  </TabsContent>

                  <TabsContent value="utils" className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">utils/tryGuard.js</Label>
                        <Button
                          onClick={() => copyToClipboard(generatedCode.tryGuard, "TryGuard")}
                          size="sm"
                          variant="outline"
                        >
                          Copy
                        </Button>
                      </div>
                      <Textarea value={generatedCode.tryGuard} readOnly className="font-mono text-sm h-40" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">utils/paginate.js</Label>
                        <Button
                          onClick={() => copyToClipboard(generatedCode.paginate, "Paginate")}
                          size="sm"
                          variant="outline"
                        >
                          Copy
                        </Button>
                      </div>
                      <Textarea value={generatedCode.paginate} readOnly className="font-mono text-sm h-40" />
                    </div>
                  </TabsContent>

                  <TabsContent value="all" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Button
                        onClick={() => copyToClipboard(generatedCode.model, "Model")}
                        variant="outline"
                        className="justify-start"
                      >
                        📄 Copy Model
                      </Button>
                      <Button
                        onClick={() => copyToClipboard(generatedCode.controller, "Controller")}
                        variant="outline"
                        className="justify-start"
                      >
                        🎮 Copy Controller
                      </Button>
                      <Button
                        onClick={() => copyToClipboard(generatedCode.route, "Routes")}
                        variant="outline"
                        className="justify-start"
                      >
                        🛣️ Copy Routes
                      </Button>
                      <Button
                        onClick={() => copyToClipboard(generatedCode.tryGuard, "TryGuard")}
                        variant="outline"
                        className="justify-start"
                      >
                        🛡️ Copy TryGuard
                      </Button>
                      <Button
                        onClick={() => copyToClipboard(generatedCode.paginate, "Paginate")}
                        variant="outline"
                        className="justify-start"
                      >
                        📄 Copy Paginate
                      </Button>
                    </div>

                    <Button
                      onClick={() => {
                        const allCode = `// ===== MODEL =====\n${generatedCode.model}\n\n// ===== CONTROLLER =====\n${generatedCode.controller}\n\n// ===== ROUTES =====\n${generatedCode.route}\n\n// ===== UTILS/TRYGUARD =====\n${generatedCode.tryGuard}\n\n// ===== UTILS/PAGINATE =====\n${generatedCode.paginate}`
                        copyToClipboard(allCode, "All Files")
                      }}
                      className="w-full"
                      size="lg"
                    >
                      📋 Copy All Files
                    </Button>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Generated code will appear here after clicking Generate</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
