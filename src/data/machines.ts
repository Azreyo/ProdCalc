import type {
  AssemblerTier,
  Belt,
  BeltTier,
  FurnaceTier,
  GameMode,
  Machine,
  MachineType,
  ModuleEffect,
  ModuleType,
  PlanSettings,
} from '@/types'

// Machine, belt and module statistics. They are constants of the game rather
// than content, so they live in a typed module instead of JSON.

export const ASSEMBLERS: Record<AssemblerTier, Machine> = {
  1: { id: 'assembling-machine-1', name: 'Assembling machine 1', type: 'assembler', craftingSpeed: 0.5, powerKw: 75, energySource: 'electric', moduleSlots: 0, baseProductivity: 0, pollutionPerMinute: 4 },
  2: { id: 'assembling-machine-2', name: 'Assembling machine 2', type: 'assembler', craftingSpeed: 0.75, powerKw: 150, energySource: 'electric', moduleSlots: 2, baseProductivity: 0, pollutionPerMinute: 3 },
  3: { id: 'assembling-machine-3', name: 'Assembling machine 3', type: 'assembler', craftingSpeed: 1.25, powerKw: 375, energySource: 'electric', moduleSlots: 4, baseProductivity: 0, pollutionPerMinute: 2 },
}

// The three furnaces differ in speed, pollution and energy source: stone and
// steel furnaces burn fuel, the electric one needs power and takes modules.
export const FURNACES: Record<FurnaceTier, Machine> = {
  stone: { id: 'stone-furnace', name: 'Stone furnace', type: 'furnace', craftingSpeed: 1, powerKw: 90, energySource: 'burner', moduleSlots: 0, baseProductivity: 0, pollutionPerMinute: 2 },
  steel: { id: 'steel-furnace', name: 'Steel furnace', type: 'furnace', craftingSpeed: 2, powerKw: 90, energySource: 'burner', moduleSlots: 0, baseProductivity: 0, pollutionPerMinute: 4 },
  electric: { id: 'electric-furnace', name: 'Electric furnace', type: 'furnace', craftingSpeed: 2, powerKw: 180, energySource: 'electric', moduleSlots: 2, baseProductivity: 0, pollutionPerMinute: 1 },
}

/** Machines the player cannot swap: each of these recipe types has one. */
type FixedMachineType = Exclude<MachineType, 'assembler' | 'furnace'>

const FIXED_MACHINES: Record<FixedMachineType, Machine> = {
  'chemical-plant': { id: 'chemical-plant', name: 'Chemical plant', type: 'chemical-plant', craftingSpeed: 1, powerKw: 210, energySource: 'electric', moduleSlots: 3, baseProductivity: 0, pollutionPerMinute: 4 },
  'oil-refinery': { id: 'oil-refinery', name: 'Oil refinery', type: 'oil-refinery', craftingSpeed: 1, powerKw: 420, energySource: 'electric', moduleSlots: 3, baseProductivity: 0, pollutionPerMinute: 6 },
  centrifuge: { id: 'centrifuge', name: 'Centrifuge', type: 'centrifuge', craftingSpeed: 1, powerKw: 350, energySource: 'electric', moduleSlots: 2, baseProductivity: 0, pollutionPerMinute: 4 },
  // 250 kW idle plus 3990 kW while it builds rocket parts.
  'rocket-silo': { id: 'rocket-silo', name: 'Rocket silo', type: 'rocket-silo', craftingSpeed: 1, powerKw: 4240, energySource: 'electric', moduleSlots: 4, baseProductivity: 0, pollutionPerMinute: 0 },
  // Space Age. The foundry, the electromagnetic plant and the biochamber give 50 % extra output.
  foundry: { id: 'foundry', name: 'Foundry', type: 'foundry', craftingSpeed: 4, powerKw: 2500, energySource: 'electric', moduleSlots: 4, baseProductivity: 0.5, pollutionPerMinute: 6 },
  'electromagnetic-plant': { id: 'electromagnetic-plant', name: 'Electromagnetic plant', type: 'electromagnetic-plant', craftingSpeed: 2, powerKw: 2000, energySource: 'electric', moduleSlots: 5, baseProductivity: 0.5, pollutionPerMinute: 4 },
  biochamber: { id: 'biochamber', name: 'Biochamber', type: 'biochamber', craftingSpeed: 2, powerKw: 500, energySource: 'nutrients', moduleSlots: 4, baseProductivity: 0.5, pollutionPerMinute: -1 },
  'cryogenic-plant': { id: 'cryogenic-plant', name: 'Cryogenic plant', type: 'cryogenic-plant', craftingSpeed: 2, powerKw: 1500, energySource: 'electric', moduleSlots: 8, baseProductivity: 0, pollutionPerMinute: 6 },
  crusher: { id: 'crusher', name: 'Crusher', type: 'crusher', craftingSpeed: 1, powerKw: 540, energySource: 'electric', moduleSlots: 2, baseProductivity: 0, pollutionPerMinute: 0 },
  'captive-biter-spawner': { id: 'captive-biter-spawner', name: 'Captive biter spawner', type: 'captive-biter-spawner', craftingSpeed: 1, powerKw: 100, energySource: 'nutrients', moduleSlots: 0, baseProductivity: 0, pollutionPerMinute: -1 },
  recycler: { id: 'recycler', name: 'Recycler', type: 'recycler', craftingSpeed: 0.5, powerKw: 180, energySource: 'electric', moduleSlots: 4, baseProductivity: 0, pollutionPerMinute: 2 },
}

/** Burner machines are fuelled with coal: one piece holds 4 MJ. */
export const FUEL_ITEM_ID = 'coal'
export const FUEL_VALUE_KJ = 4000

export const BELTS: Record<BeltTier, Belt> = {
  yellow: { tier: 'yellow', itemId: 'transport-belt', itemsPerMinute: 900 },
  red: { tier: 'red', itemId: 'fast-transport-belt', itemsPerMinute: 1800 },
  blue: { tier: 'blue', itemId: 'express-transport-belt', itemsPerMinute: 2700 },
  turbo: { tier: 'turbo', itemId: 'turbo-transport-belt', itemsPerMinute: 3600 },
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
/** Belts of the chosen game: the turbo belt comes with Space Age. */
export function beltTiersFor(gameMode: GameMode): BeltTier[] {
  return gameMode === 'space-age' ? ['yellow', 'red', 'blue', 'turbo'] : ['yellow', 'red', 'blue']
}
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
    default:
      return FIXED_MACHINES[type]
  }
}

