// Possible material textures defined by the schema
type Texture = "soft_polymer" | "matte_silicone" | "fabric_knit" | "kraft_paper" | "white_paper" | "glossy_food" | "simulated_metal" | "simulated_glass";

// Main icon presets
type Preset = "Rappi Characters" | "Rappi Objects";

// Possible lighting options
type Lighting = "natural_light" | "studio_light" | "soft_light" | "hard_light" | "soft_shadow" | "hard_shadow";
type LightingDirection = "front" | "back" | "left" | "right" | "top" | "bottom" | "front_left" | "front_right" | "back_left" | "back_right" | "top_left" | "top_right" | "bottom_left" | "bottom_right";

// Brand elements like logos or colors
type BrandElement = string;

// Example prop values (extend as needed)
type Prop = string

// Core object structure
interface IconObject {
  object: string;
  colors?: string[];
  texture?: Texture;
  pose?: string | null;
  props?: Prop[];
  brand_elements?: BrandElement[];
}

// Main schema structure
interface RappiIconInput {
  preset: Preset;
  description?: string;
  objects: IconObject[];
  lighting?: Lighting;
  lighting_direction?: LightingDirection;
}

export type { RappiIconInput };
