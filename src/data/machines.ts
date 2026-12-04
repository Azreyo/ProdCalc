import type {
  AssemblerTier,
  Belt,
  BeltTier,
  FurnaceTier,
  Machine,
  MachineType,
  ModuleEffect,
  ModuleType,
  PlanSettings,
} from '@/types'

// Machine, belt and module statistics. They are constants of the game rather
// than content, so they live in a typed module instead of JSON.

export const ASSEMBLERS: Record<AssemblerTier, Machine> = {
  1: { id: 'assembling-machine-1', name: 'Assembling machine 1', type: 'assembler', craftingSpeed: 0.5, powerKw: 75, energySource: 'electric', moduleSlots: 0, pollutionPerMinute: 4 },
  2: { id: 'assembling-machine-2', name: 'Assembling machine 2', type: 'assembler', craftingSpeed: 0.75, powerKw: 150, energySource: 'electric', moduleSlots: 2, pollutionPerMinute: 3 },
  3: { id: 'assembling-machine-3', name: 'Assembling machine 3', type: 'assembler', craftingSpeed: 1.25, powerKw: 375, energySource: 'electric', moduleSlots: 4, pollutionPerMinute: 2 },
}

// The three furnaces differ in speed, pollution and energy source: stone and
// steel furnaces burn fuel, the electric one needs power and takes modules.
export const FURNACES: Record<FurnaceTier, Machine> = {
  stone: { id: 'stone-furnace', name: 'Stone furnace', type: 'furnace', craftingSpeed: 1, powerKw: 90, energySource: 'burner', moduleSlots: 0, pollutionPerMinute: 2 },
  steel: { id: 'steel-furnace', name: 'Steel furnace', type: 'furnace', craftingSpeed: 2, powerKw: 90, energySource: 'burner', moduleSlots: 0, pollutionPerMinute: 4 },
  electric: { id: 'electric-furnace', name: 'Electric furnace', type: 'furnace', craftingSpeed: 2, powerKw: 180, energySource: 'electric', moduleSlots: 2, pollutionPerMinute: 1 },
}

const CHEMICAL_PLANT: Machine = { id: 'chemical-plant', name: 'Chemical plant', type: 'chemical-plant', craftingSpeed: 1, powerKw: 210, energySource: 'electric', moduleSlots: 3, pollutionPerMinute: 4 }
const OIL_REFINERY: Machine = { id: 'oil-refinery', name: 'Oil refinery', type: 'oil-refinery', craftingSpeed: 1, powerKw: 420, energySource: 'electric', moduleSlots: 3, pollutionPerMinute: 6 }

/** Burner machines are fuelled with coal: one piece holds 4 MJ. */
export const FUEL_ITEM_ID = 'coal'
export const FUEL_VALUE_KJ = 4000

export const BELTS: Record<BeltTier, Belt> = {
  yellow: { tier: 'yellow', itemId: 'transport-belt', itemsPerMinute: 900 },
  red: { tier: 'red', itemId: 'fast-transport-belt', itemsPerMinute: 1800 },
  blue: { tier: 'blue', itemId: 'express-transport-belt', itemsPerMinute: 2700 },
}

// Tier 3 modules; every free slot of a machine holds the same module.
export const MODULES: Record<ModuleType, ModuleEffect> = {
  none: { speed: 0, productivity: 0, energy: 0, pollution: 0 },
  speed: { speed: 0.5, productivity: 0, energy: 0.7, pollution: 0 },
  productivity: { speed: -0.15, productivity: 0.1, energy: 0.8, pollution: 0.1 },
}

/** Item whose icon stands for each module choice (tier 3 modules). */
export const MODULE_ICON_IDS: Record<ModuleType, string | null> = {
  none: null,
  speed: 'speed-module-3',
  productivity: 'productivity-module-3',
}

/** Belt tiles assumed per belt lane when estimating the build cost. */
export const BELT_TILES_PER_LANE = 20

export const ASSEMBLER_TIERS: AssemblerTier[] = [1, 2, 3]
export const FURNACE_TIERS: FurnaceTier[] = ['stone', 'steel', 'electric']
export const BELT_TIERS: BeltTier[] = ['yellow', 'red', 'blue']
export const MODULE_TYPES: ModuleType[] = ['none', 'speed', 'productivity']

/** The part of the plan settings that decides which machines are used. */
export type MachineChoice = Pick<PlanSettings, 'assemblerTier' | 'furnaceTier'>

/** Picks the machine that crafts a recipe of the given type. */
export function machineFor(type: MachineType, choice: MachineChoice): Machine {
  switch (type) {
    case 'assembler':
      return ASSEMBLERS[choice.assemblerTier]
    case 'furnace':
      return FURNACES[choice.furnaceTier]
    case 'chemical-plant':
      return CHEMICAL_PLANT
    case 'oil-refinery':
      return OIL_REFINERY
  }
}

