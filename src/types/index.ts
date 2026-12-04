// Shared domain types. Everything the stores, the calculator and the
// components exchange is described here, so the data model lives in one place.

/** The classic game, or the game with the Space Age expansion and its recipes. */
export type GameMode = 'base' | 'space-age'
export type MachineType =
  | 'assembler'
  | 'furnace'
  | 'chemical-plant'
  | 'oil-refinery'
  | 'centrifuge'
  | 'rocket-silo'
  // Space Age machines
  | 'foundry'
  | 'electromagnetic-plant'
  | 'biochamber'
  | 'cryogenic-plant'
  | 'crusher'
  | 'captive-biter-spawner'
  | 'recycler'
export type ItemCategory =
  | 'raw'
  | 'fluid'
  | 'intermediate'
  | 'science'
  | 'logistics'
  | 'production'
  | 'combat'
  | 'space'
export type AssemblerTier = 1 | 2 | 3
export type FurnaceTier = 'stone' | 'steel' | 'electric'
/**
 * Burner machines use fuel (coal) instead of electricity. Biological machines
 * are fed nutrients; the calculator counts neither power nor coal for them.
 */
export type EnergySource = 'electric' | 'burner' | 'nutrients'
/** Optional columns of the production table the user can hide. */
export type TableColumn = 'power' | 'belts' | 'pollution'
/** How the production steps are shown: merged in a table, or as a recipe tree. */
export type StepsView = 'table' | 'tree'
/** The turbo belt exists only in Space Age. */
export type BeltTier = 'yellow' | 'red' | 'blue' | 'turbo'
export type ModuleType = 'none' | 'speed' | 'productivity'
export type ThemeName = 'light' | 'dark'
export type LocaleCode = 'sk' | 'en'

export interface ItemAmount {
  id: string
  amount: number
}

export interface Item {
  id: string
  /** English name, used as a fallback; the UI shows the translated name. */
  name: string
  category: ItemCategory
  /** Raw resources are the leaves of the recipe tree. */
  isRaw: boolean
  /** Fluids travel in pipes, so they need no belts. */
  isFluid: boolean
}

export interface Recipe {
  id: string
  name: string
  category: ItemCategory
  /** Crafting time in seconds at crafting speed 1. */
  time: number
  ingredients: ItemAmount[]
  products: ItemAmount[]
  machineType: MachineType
  /** Whether the game accepts productivity modules for this recipe. */
  allowProductivity: boolean
}

export interface Machine {
  /** Same id as the item used to build the machine. */
  id: string
  name: string
  type: MachineType
  craftingSpeed: number
  /** Energy use in kW: electricity, or fuel for burner machines. */
  powerKw: number
  energySource: EnergySource
  moduleSlots: number
  /** Productivity built into the machine: 0.5 = +50 % output. */
  baseProductivity: number
  /** Pollution per minute of one working machine. */
  pollutionPerMinute: number
}

export interface Belt {
  tier: BeltTier
  /** Id of the belt item, used for the build cost. */
  itemId: string
  itemsPerMinute: number
}

/** Effect of a single module, as fractions (0.5 = +50 %). */
export interface ModuleEffect {
  speed: number
  productivity: number
  energy: number
  pollution: number
}

export interface PlanSettings {
  assemblerTier: AssemblerTier
  furnaceTier: FurnaceTier
  beltTier: BeltTier
  moduleType: ModuleType
  /** Items the line gets ready-made instead of crafting them. */
  importedItems: string[]
}

export interface PlanStep {
  itemId: string
  recipeId: string
  ratePerMinute: number
  machineId: string
  /** Exact value such as 2.4; the UI rounds it up to whole machines. */
  machineCount: number
  /** Electricity only; burner machines have 0 here. */
  powerKw: number
  /** Fuel energy burned by burner machines, in kW. */
  fuelKw: number
  pollutionPerMinute: number
  beltCount: number
}

/** Why a tree node has no children of its own. */
export type PlanTreeNodeKind = 'craft' | 'raw' | 'imported' | 'cycle'

/**
 * One node of the recipe tree. Unlike the steps of a plan, tree nodes are not
 * merged: an item needed in two places appears twice, each with its own rate.
 */
export interface PlanTreeNode {
  itemId: string
  ratePerMinute: number
  kind: PlanTreeNodeKind
  /** Machine that crafts the item; null for nodes that are not crafted. */
  machineId: string | null
  machineCount: number
  children: PlanTreeNode[]
}

export interface ItemRate {
  itemId: string
  ratePerMinute: number
}

export type PlanWarningCode = 'cycle' | 'unknown-item'

export interface PlanWarning {
  code: PlanWarningCode
  itemId: string
}

export interface PlanResult {
  /** One step per crafted item; shared intermediates are merged. */
  steps: PlanStep[]
  rawInputs: ItemRate[]
  totalPowerKw: number
  totalPollution: number
  /** Coal per minute burned as fuel; already included in rawInputs. */
  fuelCoalPerMinute: number
  totalMachines: number
  /** Belts needed to carry the raw inputs into the factory. */
  totalBelts: number
  /** Machines and belts to build, as items. */
  buildItems: ItemAmount[]
  /** The same build list broken down to raw resources. */
  buildCost: ItemAmount[]
  warnings: PlanWarning[]
}

export interface SavedPlan {
  id: string
  name: string
  targetItemId: string
  ratePerMinute: number
  settings: PlanSettings
  /** The game the plan was made for; its recipes are used to calculate it. */
  gameMode: GameMode
  /** ISO date string. */
  createdAt: string
}

export type PlanDiffKey = 'machines' | 'power' | 'pollution' | 'belts' | 'buildCost' | 'rawTotal'

export interface PlanDiffRow {
  key: PlanDiffKey
  /** Set for per-resource rows. */
  itemId?: string
  a: number
  b: number
  delta: number
}

/** Data the calculator needs; passed in so the function stays pure. */
export interface CalculatorData {
  items: Item[]
  recipes: Recipe[]
}
