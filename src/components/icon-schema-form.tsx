"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Copy, Palette, ExternalLink } from "lucide-react"
import { SketchPicker, ColorResult } from "react-color"
import { RappiIconInput } from "@/app/models/icon-schema-model"

// Type definitions from the model
type Texture = "soft_polymer" | "matte_silicone" | "fabric_knit" | "kraft_paper" | "white_paper" | "glossy_food" | "simulated_metal" | "simulated_glass"
type Preset = "Rappi Characters" | "Rappi Objects"

interface IconObject {
  object: string
  colors?: string[]
  texture?: Texture
  pose?: string | null
  props?: string[]
  brand_elements?: string[]
}

// Color picker component with preset Rappi colors
const ColorPicker = ({ 
  colors = [], 
  onChange, 
  label 
}: { 
  colors: string[], 
  onChange: (colors: string[]) => void,
  label: string
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [currentColor, setCurrentColor] = useState("")
  
  // Preset Rappi colors
  const presetColors = ['#16625E', '#ff441f', '#000000', '#FFFFFF', '#808080', '#FFD700', '#FF69B4', '#00CED1', '#FF6347', '#32CD32']

  const handleAddColor = () => {
    if (currentColor.trim() && !colors.includes(currentColor.trim())) {
      onChange([...colors, currentColor.trim()])
      setCurrentColor("")
    }
  }

  const handleRemoveColor = (indexToRemove: number) => {
    onChange(colors.filter((_, i) => i !== indexToRemove))
  }
  
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-2 mb-2">
        {colors.map((c, i) => (
          <Badge key={i} variant="secondary" className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: c }} />
            {c}
            <button
              type="button"
              onClick={() => handleRemoveColor(i)}
              className="ml-1 hover:text-red-600"
            >
              ×
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <div 
          className="w-10 h-10 shrink-0 rounded border-2 border-gray-300 cursor-pointer flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
          style={{ backgroundColor: currentColor || '#ffffff' }}
          onClick={() => setShowColorPicker(!showColorPicker)}
        >
          {!currentColor && <Palette className="w-4 h-4 text-gray-500" />}
        </div>
        <Input
          placeholder="e.g., #ff441f, red..."
          value={currentColor}
          onChange={(e) => setCurrentColor(e.target.value)}
          className="flex-1"
          onClick={() => setShowColorPicker(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAddColor()
              setShowColorPicker(false)
            }
          }}
        />
        <Button 
          type="button" 
          onClick={() => {
            handleAddColor()
            setShowColorPicker(false)
          }}
        >
          Add
        </Button>
      </div>
      {showColorPicker && (
        <div className="relative">
          <div className="absolute z-50 mt-2">
            <div onClick={(e) => e.stopPropagation()}>
              <SketchPicker
                color={currentColor || '#ff441f'}
                presetColors={presetColors}
                onChange={(colorResult: ColorResult) => {
                  setCurrentColor(colorResult.hex)
                }}
                disableAlpha={true}
              />
            </div>
          </div>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowColorPicker(false)}
          />
        </div>
      )}
    </div>
  )
}

export default function IconSchemaForm() {
  const [formData, setFormData] = useState<RappiIconInput>({
    preset: "Rappi Characters",
    description: "",
    objects: [
      {
        object: "",
        colors: [],
        texture: undefined,
        pose: "",
        props: [],
        brand_elements: []
      }
    ],
    lighting: undefined,
    lighting_direction: undefined
  })

  const [copiedToClipboard, setCopiedToClipboard] = useState(false)

  const addObject = () => {
    setFormData(prev => ({
      ...prev,
      objects: [
        ...prev.objects,
        {
          object: "",
          colors: [],
          texture: undefined,
          pose: "",
          props: [],
          brand_elements: []
        }
      ]
    }))
  }

  const removeObject = (index: number) => {
    setFormData(prev => ({
      ...prev,
      objects: prev.objects.filter((_, i) => i !== index)
    }))
  }

  const updateObject = (index: number, field: keyof IconObject, value: string | string[] | undefined) => {
    setFormData(prev => ({
      ...prev,
      objects: prev.objects.map((obj, i) => 
        i === index ? { ...obj, [field]: value } : obj
      )
    }))
  }

  const addArrayItem = (objectIndex: number, field: 'props' | 'brand_elements', value: string) => {
    if (!value.trim()) return
    
    setFormData(prev => ({
      ...prev,
      objects: prev.objects.map((obj, i) => 
        i === objectIndex 
          ? { 
              ...obj, 
              [field]: [...(obj[field] || []), value.trim()]
            } 
          : obj
      )
    }))
  }

  const removeArrayItem = (objectIndex: number, field: 'props' | 'brand_elements', itemIndex: number) => {
    setFormData(prev => ({
      ...prev,
      objects: prev.objects.map((obj, i) => 
        i === objectIndex 
          ? { 
              ...obj, 
              [field]: (obj[field] || []).filter((_, idx) => idx !== itemIndex)
            } 
          : obj
      )
    }))
  }

  const generateJSON = (): string => {
    // Clean up the data by removing empty optional fields
    const cleanedData: RappiIconInput = {
      preset: formData.preset,
      ...(formData.description && { description: formData.description }),
      objects: formData.objects.map(obj => {
        const cleanedObj: IconObject = {
          object: obj.object
        }
        if (obj.colors && obj.colors.length > 0) cleanedObj.colors = obj.colors
        if (obj.texture) cleanedObj.texture = obj.texture
        if (obj.pose) cleanedObj.pose = obj.pose
        if (obj.props && obj.props.length > 0) cleanedObj.props = obj.props
        if (obj.brand_elements && obj.brand_elements.length > 0) cleanedObj.brand_elements = obj.brand_elements
        return cleanedObj
      }),
      ...(formData.lighting && { lighting: formData.lighting }),
      ...(formData.lighting_direction && { lighting_direction: formData.lighting_direction })
    }

    return JSON.stringify(cleanedData, null, 2)
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generateJSON())
      setCopiedToClipboard(true)
      setTimeout(() => setCopiedToClipboard(false), 2000)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Rappi Icon Schema Generator</CardTitle>
              <CardDescription>
                Configure your icon parameters to generate the JSON schema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Preset Selection */}
              <div className="space-y-2">
                <Label htmlFor="preset">Preset *</Label>
                <Select 
                  value={formData.preset} 
                  onValueChange={(value: Preset) => setFormData(prev => ({ ...prev, preset: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a preset" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Rappi Characters">Rappi Characters</SelectItem>
                    <SelectItem value="Rappi Objects">Rappi Objects</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Optional description for your icon..."
                  value={formData.description || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              {/* Lighting Options */}
              {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lighting">Lighting</Label>
                  <Select 
                    value={formData.lighting || "none"} 
                    onValueChange={(value: string) => setFormData(prev => ({ ...prev, lighting: value === "none" ? undefined : value as Lighting }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select lighting" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="natural_light">Natural Light</SelectItem>
                      <SelectItem value="studio_light">Studio Light</SelectItem>
                      <SelectItem value="soft_light">Soft Light</SelectItem>
                      <SelectItem value="hard_light">Hard Light</SelectItem>
                      <SelectItem value="soft_shadow">Soft Shadow</SelectItem>
                      <SelectItem value="hard_shadow">Hard Shadow</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lighting_direction">Lighting Direction</Label>
                  <Select 
                    value={formData.lighting_direction || "none"} 
                    onValueChange={(value: string) => setFormData(prev => ({ ...prev, lighting_direction: value === "none" ? undefined : value as LightingDirection }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select direction" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="front">Front</SelectItem>
                      <SelectItem value="back">Back</SelectItem>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                      <SelectItem value="top">Top</SelectItem>
                      <SelectItem value="bottom">Bottom</SelectItem>
                      <SelectItem value="front_left">Front Left</SelectItem>
                      <SelectItem value="front_right">Front Right</SelectItem>
                      <SelectItem value="back_left">Back Left</SelectItem>
                      <SelectItem value="back_right">Back Right</SelectItem>
                      <SelectItem value="top_left">Top Left</SelectItem>
                      <SelectItem value="top_right">Top Right</SelectItem>
                      <SelectItem value="bottom_left">Bottom Left</SelectItem>
                      <SelectItem value="bottom_right">Bottom Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div> */}
            </CardContent>
          </Card>

          {/* Objects Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Objects</CardTitle>
                <CardDescription>Define the objects in your icon</CardDescription>
              </div>
              <Button onClick={addObject} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Object
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.objects.map((obj, index) => (
                <Card key={index} className="p-4">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-medium">Object {index + 1}</h4>
                    {formData.objects.length > 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeObject(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Object Name */}
                    <div className="space-y-2">
                      <Label>Object Name *</Label>
                      <Input
                        placeholder="e.g., hamburger, character..."
                        value={obj.object}
                        onChange={(e) => updateObject(index, 'object', e.target.value)}
                      />
                    </div>

                    {/* Color */}
                    <ColorPicker
                      colors={obj.colors || []}
                      onChange={(colors) => updateObject(index, 'colors', colors)}
                      label="Colors"
                    />

                    {/* Texture */}
                    <div className="space-y-2">
                      <Label>Texture</Label>
                      <Select 
                        value={obj.texture || "none"} 
                        onValueChange={(value: string) => updateObject(index, 'texture', value === "none" ? undefined : value as Texture)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select texture" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="soft_polymer">Soft Polymer</SelectItem>
                          <SelectItem value="matte_silicone">Matte Silicone</SelectItem>
                          <SelectItem value="fabric_knit">Fabric Knit</SelectItem>
                          <SelectItem value="kraft_paper">Kraft Paper</SelectItem>
                          <SelectItem value="white_paper">White Paper</SelectItem>
                          <SelectItem value="glossy_food">Glossy Food</SelectItem>
                          <SelectItem value="simulated_metal">Simulated Metal</SelectItem>
                          <SelectItem value="simulated_glass">Simulated Glass</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Pose */}
                    {formData.preset === "Rappi Characters" && (
                    <div className="space-y-2">
                      <Label>Pose</Label>
                      <Input
                        placeholder="e.g., standing, sitting..."
                        value={obj.pose || ""}
                          onChange={(e) => updateObject(index, 'pose', e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Props Array */}
                  <div className="mt-4 space-y-2">
                    <Label>Props</Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {(obj.props || []).map((prop, propIndex) => (
                        <Badge key={propIndex} variant="secondary" className="flex items-center gap-1">
                          {prop}
                          <button
                            onClick={() => removeArrayItem(index, 'props', propIndex)}
                            className="ml-1 hover:text-red-600"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a prop..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addArrayItem(index, 'props', e.currentTarget.value)
                            e.currentTarget.value = ''
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement
                          addArrayItem(index, 'props', input.value)
                          input.value = ''
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  {/* Brand Elements Array */}
                  <div className="mt-4 space-y-2">
                    <Label>Brand Elements</Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {(obj.brand_elements || []).map((element, elementIndex) => (
                        <Badge key={elementIndex} variant="secondary" className="flex items-center gap-1">
                          {element}
                          <button
                            onClick={() => removeArrayItem(index, 'brand_elements', elementIndex)}
                            className="ml-1 hover:text-red-600"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a brand element..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addArrayItem(index, 'brand_elements', e.currentTarget.value)
                            e.currentTarget.value = ''
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement
                          addArrayItem(index, 'brand_elements', input.value)
                          input.value = ''
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* JSON Output Section */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Generated JSON</CardTitle>
                <CardDescription>Copy this JSON for your application</CardDescription>
              </div>
              <Button onClick={copyToClipboard} size="sm">
                <Copy className="w-4 h-4 mr-2" />
                {copiedToClipboard ? 'Copied!' : 'Copy'}
              </Button>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg text-sm overflow-auto max-h-96 whitespace-pre-wrap">
                {generateJSON()}
              </pre>
            </CardContent>
            <CardFooter>

            <Button 
                asChild
                className="w-full"
                variant="outline"
              >
                <a 
                  href="https://chatgpt.com/g/g-68caa978b0688191af6904ccf3cdbedf-rappi-icon-studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  Generate Icons with Rappi Icon Studio
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </CardFooter>
          </Card>

        </div>
      </div>
    </div>
  )
}