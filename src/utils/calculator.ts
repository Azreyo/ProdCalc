import { BELTS, BELT_TILES_PER_LANE, FUEL_ITEM_ID, FUEL_VALUE_KJ, MODULES, machineFor } from '@/data/machines'
import type {
  CalculatorData,
  ItemAmount,
  ItemRate,
  Machine,
  ModuleEffect,
  PlanResult,
  PlanSettings,
  PlanStep,
  PlanTreeNode,
  PlanWarning,
  Recipe,
} from '@/types'

// The whole calculation is a pure function: same input, same output, no access
// to stores or components. That keeps it easy to test and to reason about.

interface Expansion {
  /** Items per minute to craft, keyed by item id. Shared items add up here. */
  demand: Map<string, number>
  /** Items per minute of raw resources. */
  raw: Map<string, number>
  warnings: PlanWarning[]
}

interface Lookup {
  rawIds: Set<string>
  recipeByProduct: Map<string, Recipe>
  fluidIds: Set<string>
}

function buildLookup(data: CalculatorData): Lookup {
  const recipeByProduct = new Map<string, Recipe>()
  for (const recipe of data.recipes) {
    for (const product of recipe.products) {
      // The first recipe that makes an item is its main recipe.
      if (!recipeByProduct.has(product.id)) {
        recipeByProduct.set(product.id, recipe)
      }
    }
  }
  return {
    rawIds: new Set(data.items.filter((item) => item.isRaw).map((item) => item.id)),
    fluidIds: new Set(data.items.filter((item) => item.isFluid).map((item) => item.id)),
    recipeByProduct,
  }
}

function add(map: Map<string, number>, key: string, value: number): void {
  map.set(key, (map.get(key) ?? 0) + value)
}

function addWarning(warnings: PlanWarning[], warning: PlanWarning): void {
  const exists = warnings.some((w) => w.code === warning.code && w.itemId === warning.itemId)
  if (!exists) {
    warnings.push(warning)
  }
}

/**
 * The machine that crafts a recipe. Assembling machine 1 has no pipe
 * connections, so recipes with a fluid need at least assembling machine 2.
 */
function machineOf(recipe: Recipe, settings: PlanSettings, lookup: Lookup): Machine {
  const usesFluid = [...recipe.ingredients, ...recipe.products].some((part) => lookup.fluidIds.has(part.id))
  if (recipe.machineType === 'assembler' && settings.assemblerTier === 1 && usesFluid) {
    return machineFor('assembler', { ...settings, assemblerTier: 2 })
  }
  return machineFor(recipe.machineType, settings)
}

/**
 * The module the machines of a recipe hold. The game accepts productivity
 * modules only in recipes of intermediate products; elsewhere the slots stay
 * empty.
 */
function moduleFor(recipe: Recipe, settings: PlanSettings): ModuleEffect {
  if (settings.moduleType === 'productivity' && !recipe.allowProductivity) {
    return MODULES.none
  }
  return MODULES[settings.moduleType]
}

/**
 * Productivity multiplier: 1.4 means 40 % extra output for free. Some
 * machines (foundry, electromagnetic plant) have a bonus built in.
 */
function productivityOf(machine: Machine, module: ModuleEffect): number {
  return 1 + machine.baseProductivity + machine.moduleSlots * module.productivity
}

/** How many times per minute the recipe has to run to make `rate` items. */
function craftsPerMinute(recipe: Recipe, itemId: string, rate: number, productivity: number): number {
  const amount = recipe.products.find((product) => product.id === itemId)?.amount ?? 1
  return rate / (amount * productivity)
}

/**
 * Walks the recipe tree from `itemId` down to raw resources.
 * `path` holds the items currently being expanded; meeting one of them again
 * means the recipes form a cycle, so we stop there instead of looping forever.
 */
function expand(
  itemId: string,
  rate: number,
  settings: PlanSettings,
  lookup: Lookup,
  out: Expansion,
  path: Set<string>,
): void {
  // Imported items are supplied ready-made, so the tree stops at them just
  // like at raw resources. The target itself (empty path) is always crafted.
  const isImported = path.size > 0 && settings.importedItems.includes(itemId)
  if (lookup.rawIds.has(itemId) || isImported) {
    add(out.raw, itemId, rate)
    return
  }

  const recipe = lookup.recipeByProduct.get(itemId)
  if (!recipe) {
    addWarning(out.warnings, { code: 'unknown-item', itemId })
    add(out.raw, itemId, rate)
    return
  }

  if (path.has(itemId)) {
    addWarning(out.warnings, { code: 'cycle', itemId })
    add(out.raw, itemId, rate)
    return
  }

  add(out.demand, itemId, rate)

  const machine = machineOf(recipe, settings, lookup)
  const crafts = craftsPerMinute(recipe, itemId, rate, productivityOf(machine, moduleFor(recipe, settings)))

  path.add(itemId)
  for (const ingredient of recipe.ingredients) {
    expand(ingredient.id, crafts * ingredient.amount, settings, lookup, out, path)
  }
  path.delete(itemId)
}

function toStep(itemId: string, rate: number, settings: PlanSettings, lookup: Lookup): PlanStep | null {
  const recipe = lookup.recipeByProduct.get(itemId)
  if (!recipe) {
    return null
  }
  const machine = machineOf(recipe, settings, lookup)
  const module = moduleFor(recipe, settings)

  // Modules can slow a machine down, but never below 20 % of its speed.
  const speed = machine.craftingSpeed * Math.max(0.2, 1 + machine.moduleSlots * module.speed)
  const energy = Math.max(0.2, 1 + machine.moduleSlots * module.energy)

  // machines = needed crafts per minute / crafts one machine does per minute
  const crafts = craftsPerMinute(recipe, itemId, rate, productivityOf(machine, module))
  const craftsPerMachine = (60 / recipe.time) * speed
  const machineCount = crafts / craftsPerMachine

  // You cannot build a fraction of a machine, so energy uses whole machines.
  const energyKw = wholeMachines(machineCount) * machine.powerKw * energy
  // Pollution follows energy use; productivity modules add some on top.
  const pollution = machine.pollutionPerMinute * energy * (1 + machine.moduleSlots * module.pollution)

  return {
    itemId,
    recipeId: recipe.id,
    ratePerMinute: rate,
    machineId: machine.id,
    machineCount,
    powerKw: machine.energySource === 'electric' ? energyKw : 0,
    fuelKw: machine.energySource === 'burner' ? energyKw : 0,
    pollutionPerMinute: wholeMachines(machineCount) * pollution,
    beltCount: lookup.fluidIds.has(itemId) ? 0 : rate / BELTS[settings.beltTier].itemsPerMinute,
  }
}

/**
 * Builds the recipe tree of one item. It follows the same rules as `expand`,
 * but keeps every branch separate instead of adding the rates together.
 */
function toTreeNode(
  itemId: string,
  rate: number,
  settings: PlanSettings,
  lookup: Lookup,
  path: Set<string>,
): PlanTreeNode {
  const leaf = (kind: PlanTreeNode['kind']): PlanTreeNode => ({
    itemId,
    ratePerMinute: rate,
    kind,
    machineId: null,
    machineCount: 0,
    children: [],
  })

  if (lookup.rawIds.has(itemId)) {
    return leaf('raw')
  }
  if (path.size > 0 && settings.importedItems.includes(itemId)) {
    return leaf('imported')
  }
  const recipe = lookup.recipeByProduct.get(itemId)
  if (!recipe) {
    return leaf('raw')
  }
  if (path.has(itemId)) {
    return leaf('cycle')
  }

  const machine = machineOf(recipe, settings, lookup)
  const module = moduleFor(recipe, settings)
  const crafts = craftsPerMinute(recipe, itemId, rate, productivityOf(machine, module))
  const speed = machine.craftingSpeed * Math.max(0.2, 1 + machine.moduleSlots * module.speed)

  path.add(itemId)
  const children = recipe.ingredients.map((ingredient) =>
    toTreeNode(ingredient.id, crafts * ingredient.amount, settings, lookup, path),
  )
  path.delete(itemId)

  return {
    itemId,
    ratePerMinute: rate,
    kind: 'craft',
    machineId: machine.id,
    machineCount: crafts / ((60 / recipe.time) * speed),
    children,
  }
}

/**
 * The recipe tree for `ratePerMinute` of `targetItemId`, or null for invalid
 * input. The numbers of a node match the plan when the item is used once.
 */
export function buildPlanTree(
  targetItemId: string,
  ratePerMinute: number,
  settings: PlanSettings,
  data: CalculatorData,
): PlanTreeNode | null {
  if (!Number.isFinite(ratePerMinute) || ratePerMinute <= 0) {
    return null
  }
  if (!data.items.some((item) => item.id === targetItemId)) {
    return null
  }
  return toTreeNode(targetItemId, ratePerMinute, settings, buildLookup(data), new Set())
}

function toSortedRates(map: Map<string, number>): ItemRate[] {
  return [...map.entries()]
    .map(([itemId, ratePerMinute]) => ({ itemId, ratePerMinute }))
    .sort((a, b) => b.ratePerMinute - a.ratePerMinute)
}

/** Whole machines needed; the tiny epsilon hides floating point noise. */
export function wholeMachines(count: number): number {
  return Math.ceil(count - 1e-9)
}

/**
 * Breaks a list of items (machines, belts) down to the raw resources needed
 * to craft them once. It reuses `expand` with amounts instead of rates.
 */
function rawCostOf(itemsToBuild: ItemAmount[], lookup: Lookup): ItemAmount[] {
  const out: Expansion = { demand: new Map(), raw: new Map(), warnings: [] }
  const noModules: PlanSettings = {
    assemblerTier: 1,
    furnaceTier: 'electric',
    beltTier: 'yellow',
    moduleType: 'none',
    importedItems: [],
  }
  for (const item of itemsToBuild) {
    expand(item.id, item.amount, noModules, lookup, out, new Set())
  }
  return [...out.raw.entries()]
    .map(([id, amount]) => ({ id, amount }))
    .sort((a, b) => b.amount - a.amount)
}

export function emptyResult(): PlanResult {
  return {
    steps: [],
    rawInputs: [],
    totalPowerKw: 0,
    totalPollution: 0,
    fuelCoalPerMinute: 0,
    totalMachines: 0,
    totalBelts: 0,
    buildItems: [],
    buildCost: [],
    warnings: [],
  }
}

/**
 * Calculates everything needed to make `ratePerMinute` of `targetItemId`.
 * Returns an empty result for invalid input, so callers never have to catch.
 */
export function calculatePlan(
  targetItemId: string,
  ratePerMinute: number,
  settings: PlanSettings,
  data: CalculatorData,
): PlanResult {
  if (!Number.isFinite(ratePerMinute) || ratePerMinute <= 0) {
    return emptyResult()
  }
  const lookup = buildLookup(data)
  if (!data.items.some((item) => item.id === targetItemId)) {
    return { ...emptyResult(), warnings: [{ code: 'unknown-item', itemId: targetItemId }] }
  }

  const out: Expansion = { demand: new Map(), raw: new Map(), warnings: [] }
  expand(targetItemId, ratePerMinute, settings, lookup, out, new Set())

  const steps: PlanStep[] = []
  for (const [itemId, rate] of out.demand) {
    const step = toStep(itemId, rate, settings, lookup)
    if (step) {
      steps.push(step)
    }
  }

  // Burner furnaces eat coal: kW * 60 s = kJ per minute, divided by the fuel value.
  const fuelKw = steps.reduce((sum, step) => sum + step.fuelKw, 0)
  const fuelCoalPerMinute = (fuelKw * 60) / FUEL_VALUE_KJ
  if (fuelCoalPerMinute > 0) {
    add(out.raw, FUEL_ITEM_ID, fuelCoalPerMinute)
  }

  const rawInputs = toSortedRates(out.raw)
  const belt = BELTS[settings.beltTier]
  const totalBelts = rawInputs
    .filter((input) => !lookup.fluidIds.has(input.itemId))
    .reduce((sum, input) => sum + input.ratePerMinute / belt.itemsPerMinute, 0)

  // Build list: whole machines per type plus an estimate of belt tiles.
  const machineCounts = new Map<string, number>()
  for (const step of steps) {
    add(machineCounts, step.machineId, wholeMachines(step.machineCount))
  }
  const buildItems: ItemAmount[] = [...machineCounts.entries()].map(([id, amount]) => ({ id, amount }))
  const beltLanes = steps.reduce((sum, step) => sum + wholeMachines(step.beltCount), 0)
  if (beltLanes > 0) {
    buildItems.push({ id: belt.itemId, amount: beltLanes * BELT_TILES_PER_LANE })
  }

  return {
    steps,
    rawInputs,
    totalPowerKw: steps.reduce((sum, step) => sum + step.powerKw, 0),
    totalPollution: steps.reduce((sum, step) => sum + step.pollutionPerMinute, 0),
    fuelCoalPerMinute,
    totalMachines: steps.reduce((sum, step) => sum + wholeMachines(step.machineCount), 0),
    totalBelts,
    buildItems,
    buildCost: rawCostOf(buildItems, lookup),
    warnings: out.warnings,
  }
}
