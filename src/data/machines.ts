import type { AssemblerTier, Belt, BeltTier, Machine, MachineType, ModuleEffect, ModuleType } from '@/types'

// Machine, belt and module statistics. They are constants of the game rather
// than content, so they live in a typed module instead of JSON.

export const ASSEMBLERS: Record<AssemblerTier, Machine> = {
  1: { id: 'assembling-machine-1', name: 'Assembling machine 1', type: 'assembler', craftingSpeed: 0.5, powerKw: 75, moduleSlots: 0 },
  2: { id: 'assembling-machine-2', name: 'Assembling machine 2', type: 'assembler', craftingSpeed: 0.75, powerKw: 150, moduleSlots: 2 },
  3: { id: 'assembling-machine-3', name: 'Assembling machine 3', type: 'assembler', craftingSpeed: 1.25, powerKw: 375, moduleSlots: 4 },
}

// The plan estimates electricity, so smelting always uses electric furnaces.
const FURNACE: Machine = { id: 'electric-furnace', name: 'Electric furnace', type: 'furnace', craftingSpeed: 2, powerKw: 180, moduleSlots: 2 }
const CHEMICAL_PLANT: Machine = { id: 'chemical-plant', name: 'Chemical plant', type: 'chemical-plant', craftingSpeed: 1, powerKw: 210, moduleSlots: 3 }
const OIL_REFINERY: Machine = { id: 'oil-refinery', name: 'Oil refinery', type: 'oil-refinery', craftingSpeed: 1, powerKw: 420, moduleSlots: 3 }

export const BELTS: Record<BeltTier, Belt> = {
  yellow: { tier: 'yellow', itemId: 'transport-belt', itemsPerMinute: 900 },
  red: { tier: 'red', itemId: 'fast-transport-belt', itemsPerMinute: 1800 },
  blue: { tier: 'blue', itemId: 'express-transport-belt', itemsPerMinute: 2700 },
}

// Tier 3 modules; every free slot of a machine holds the same module.
export const MODULES: Record<ModuleType, ModuleEffect> = {
  none: { speed: 0, productivity: 0, energy: 0 },
  speed: { speed: 0.5, productivity: 0, energy: 0.7 },
  productivity: { speed: -0.15, productivity: 0.1, energy: 0.8 },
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
export const BELT_TIERS: BeltTier[] = ['yellow', 'red', 'blue']
export const MODULE_TYPES: ModuleType[] = ['none', 'speed', 'productivity']

/** Picks the machine that crafts a recipe of the given type. */
export function machineFor(type: MachineType, assemblerTier: AssemblerTier): Machine {
  switch (type) {
    case 'assembler':
      return ASSEMBLERS[assemblerTier]
    case 'furnace':
      return FURNACE
    case 'chemical-plant':
      return CHEMICAL_PLANT
    case 'oil-refinery':
      return OIL_REFINERY
  }
}

export const ALL_MACHINES: Machine[] = [...Object.values(ASSEMBLERS), FURNACE, CHEMICAL_PLANT, OIL_REFINERY]
