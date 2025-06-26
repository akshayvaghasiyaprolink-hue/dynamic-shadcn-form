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
import { RelationshipGuide } from "./relationship-guide"
import { Checkbox } from "@/components/ui/checkbox"


const mongooseTypes = ["String", "Number", "Date", "Boolean", "Array", "ObjectId", "Mixed"]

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
  }

  const removeField = (index) => {
    if (fields.length > 1) {
      setFields(fields.filter((_, i) => i !== index))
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
    }
  }

  const removeEnumOption = (fieldIndex, optionIndex) => {
    const updatedFields = fields.map((field, i) =>
      i === fieldIndex ? { ...field, enumOptions: field.enumOptions.filter((_, j) => j !== optionIndex) } : field,
    )
    setFields(updatedFields)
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
            fieldDef += `,\n      required: true`
          }
          if (field.unique) {
            fieldDef += `,\n      unique: true`
          }
          fieldDef += `\n    }`
          if (field.isArray) {
            fieldDef += `]`
          }
        } else {
          if (field.isArray) {
            fieldDef += `[${field.type}]`
          } else {
            fieldDef += `{\n      type: ${field.type}`

            if (field.required) {
              fieldDef += `,\n      required: true`
            }

            if (field.unique) {
              fieldDef += `,\n      unique: true`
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

            // Add min/max for numbers
            if (field.type === "Number") {
              if (field.min) {
                fieldDef += `,\n      min: ${field.min}`
              }
              if (field.max) {
                fieldDef += `,\n      max: ${field.max}`
              }
            }

            // Add min/max length for strings
            if (field.type === "String") {
              if (field.min) {
                fieldDef += `,\n      minlength: ${field.min}`
              }
              if (field.max) {
                fieldDef += `,\n      maxlength: ${field.max}`
              }
            }

            // Add enum options
            if (field.isEnum && field.enumOptions.length > 0) {
              fieldDef += `,\n      enum: [${field.enumOptions.map((opt) => `'${opt}'`).join(", ")}]`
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

module.exports = mongoose.model('${modelName}', ${modelName.toLowerCase()}Schema);`
  }

  const generateController = () => {
    const modelNameLower = modelName.toLowerCase()
    const ModelName = modelName.charAt(0).toUpperCase() + modelName.slice(1)

    // Get reference fields for population
    const referenceFields = fields
      .filter((field) => field.type === "ObjectId" && field.name.trim() !== "")
      .map((field) => field.name)

    const populateString = referenceFields.length > 0 ? `.populate('${referenceFields.join("').populate('")}')` : ""

    return `const ${ModelName} = require('../models/${ModelName}');

// Get all ${modelNameLower}s
exports.getAll${ModelName}s = async (req, res) => {
  try {
    const ${modelNameLower}s = await ${ModelName}.find()${populateString};
    res.status(200).json({
      success: true,
      data: ${modelNameLower}s
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get single ${modelNameLower}
exports.get${ModelName} = async (req, res) => {
  try {
    const ${modelNameLower} = await ${ModelName}.findById(req.params.id)${populateString};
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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create ${modelNameLower}
exports.create${ModelName} = async (req, res) => {
  try {
    const ${modelNameLower} = await ${ModelName}.create(req.body);
    ${referenceFields.length > 0 ? `await ${modelNameLower}.populate('${referenceFields.join("').populate('")}');` : ""}
    res.status(201).json({
      success: true,
      data: ${modelNameLower}
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update ${modelNameLower}
exports.update${ModelName} = async (req, res) => {
  try {
    const ${modelNameLower} = await ${ModelName}.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )${populateString};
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
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete ${modelNameLower}
exports.delete${ModelName} = async (req, res) => {
  try {
    const ${modelNameLower} = await ${ModelName}.findByIdAndDelete(req.params.id);
    if (!${modelNameLower}) {
      return res.status(404).json({
        success: false,
        message: '${ModelName} deleted successfully'
      });
    }
    res.status(200).json({
      success: true,
      message: '${ModelName} deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};`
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

// DELETE /api/${modelNameLower}s/:id - Delete ${modelNameLower}
router.delete('/:id', delete${ModelName});

module.exports = router;`
  }

  const handleGenerate = () => {
    if (!modelName.trim()) {
      alert("Please enter model name")
      return
    }

    if (fields.every((field) => !field.name.trim())) {
      alert("Please add at least one field")
      return
    }

    const code = {
      model: generateModel(),
      controller: generateController(),
      route: generateRoute(),
    }

    setGeneratedCode(code)
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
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

                  <TabsContent value="model" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">
                        {modelName.charAt(0).toUpperCase() + modelName.slice(1)}.js
                      </Label>
                      <Button onClick={() => copyToClipboard(generatedCode.model)} size="sm" variant="outline">
                        Copy
                      </Button>
                    </div>
                    <Textarea value={generatedCode.model} readOnly className="font-mono text-sm h-96" />
                  </TabsContent>

                  <TabsContent value="controller" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">{modelName.toLowerCase()}Controller.js</Label>
                      <Button onClick={() => copyToClipboard(generatedCode.controller)} size="sm" variant="outline">
                        Copy
                      </Button>
                    </div>
                    <Textarea value={generatedCode.controller} readOnly className="font-mono text-sm h-96" />
                  </TabsContent>

                  <TabsContent value="route" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">{modelName.toLowerCase()}Routes.js</Label>
                      <Button onClick={() => copyToClipboard(generatedCode.route)} size="sm" variant="outline">
                        Copy
                      </Button>
                    </div>
                    <Textarea value={generatedCode.route} readOnly className="font-mono text-sm h-96" />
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
