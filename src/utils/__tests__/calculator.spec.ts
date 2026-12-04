import { describe, expect, it } from 'vitest'
import items from '@/data/base/items.json'
import recipes from '@/data/base/recipes.json'
import spaceAgeItems from '@/data/space-age/items.json'
import spaceAgeRecipes from '@/data/space-age/recipes.json'
import { buildPlanTree, calculatePlan } from '@/utils/calculator'
import type { CalculatorData, Item, PlanResult, PlanSettings, Recipe } from '@/types'

const data: CalculatorData = { items: items as Item[], recipes: recipes as Recipe[] }
const spaceAge: CalculatorData = { items: spaceAgeItems as Item[], recipes: spaceAgeRecipes as Recipe[] }
const base: PlanSettings = {
  assemblerTier: 1,
  furnaceTier: 'electric',
  beltTier: 'yellow',
  moduleType: 'none',
  importedItems: [],
}

function step(result: PlanResult, itemId: string) {
  const found = result.steps.find((s) => s.itemId === itemId)
  if (!found) {
    throw new Error(`missing step ${itemId}`)
  }
  return found
}

function raw(result: PlanResult, itemId: string): number {
  return result.rawInputs.find((r) => r.itemId === itemId)?.ratePerMinute ?? 0
}

describe('calculatePlan', () => {
  it('handles a single smelting recipe', () => {
    // One electric furnace (speed 2) makes 60 / 3.2 * 2 = 37.5 plates per minute.
    const result = calculatePlan('iron-plate', 75, base, data)
    expect(result.steps).toHaveLength(1)
    expect(step(result, 'iron-plate').machineCount).toBeCloseTo(2)
    expect(raw(result, 'iron-ore')).toBeCloseTo(75)
    expect(result.totalPowerKw).toBeCloseTo(360)
  })

  it('calculates 60 automation science packs per minute', () => {
    const result = calculatePlan('automation-science-pack', 60, base, data)
    // Assembler 1 (speed 0.5): 60 / 5 * 0.5 = 6 packs per minute each.
    expect(step(result, 'automation-science-pack').machineCount).toBeCloseTo(10)
    expect(step(result, 'iron-gear-wheel').machineCount).toBeCloseTo(1)
    expect(raw(result, 'iron-ore')).toBeCloseTo(120)
    expect(raw(result, 'copper-ore')).toBeCloseTo(60)
    expect(result.totalMachines).toBe(10 + 1 + 4 + 2)
  })

  it('merges an intermediate used by several recipes', () => {
    // Inserters need iron plates directly, through gears and through circuits.
    const result = calculatePlan('inserter', 60, base, data)
    const ironSteps = result.steps.filter((s) => s.itemId === 'iron-plate')
    expect(ironSteps).toHaveLength(1)
    // 60 direct + 120 for gears + 60 for circuits
    expect(step(result, 'iron-plate').ratePerMinute).toBeCloseTo(240)
    expect(step(result, 'copper-cable').ratePerMinute).toBeCloseTo(180)
  })

  it('needs fewer machines with a faster assembler', () => {
    const slow = calculatePlan('electronic-circuit', 60, base, data)
    const fast = calculatePlan('electronic-circuit', 60, { ...base, assemblerTier: 3 }, data)
    // A circuit takes 0.5 s: assembler 1 (speed 0.5) makes 60 per minute.
    expect(step(slow, 'electronic-circuit').machineCount).toBeCloseTo(1)
    expect(step(fast, 'electronic-circuit').machineCount).toBeCloseTo(0.4)
  })

  it('reduces raw input with productivity modules', () => {
    const settings: PlanSettings = { ...base, assemblerTier: 3 }
    const plain = calculatePlan('electronic-circuit', 60, settings, data)
    const productive = calculatePlan('electronic-circuit', 60, { ...settings, moduleType: 'productivity' }, data)
    expect(raw(productive, 'iron-ore')).toBeLessThan(raw(plain, 'iron-ore'))
    expect(productive.totalPowerKw).toBeGreaterThan(plain.totalPowerKw)
  })

  it('ignores productivity modules where the game does not allow them', () => {
    const settings: PlanSettings = { ...base, assemblerTier: 3 }
    const plain = calculatePlan('inserter', 60, settings, data)
    const productive = calculatePlan('inserter', 60, { ...settings, moduleType: 'productivity' }, data)
    // Inserters are not an intermediate product, so their machines stay as they were...
    expect(step(productive, 'inserter').machineCount).toBeCloseTo(step(plain, 'inserter').machineCount)
    expect(step(productive, 'iron-gear-wheel').ratePerMinute).toBeCloseTo(60)
    // ...while the gears that go into them do get the bonus.
    expect(raw(productive, 'iron-ore')).toBeLessThan(raw(plain, 'iron-ore'))
  })

  it('uses Space Age recipes and machines in Space Age data', () => {
    // Tungsten plates exist only in Space Age.
    expect(calculatePlan('tungsten-plate', 60, base, data).warnings[0]?.code).toBe('unknown-item')
    const result = calculatePlan('tungsten-plate', 60, base, spaceAge)
    const plate = step(result, 'tungsten-plate')
    expect(plate.machineId).toBe('foundry')
    // The foundry has 50 % productivity built in: 60 plates need 40 crafts.
    // One foundry (speed 4) does 60 / 10 * 4 = 24 crafts per minute.
    expect(plate.machineCount).toBeCloseTo(40 / 24)
    expect(raw(result, 'tungsten-ore')).toBeCloseTo(160)
  })

  it('moves recipes with fluids from assembler 1 to assembler 2', () => {
    // Assembling machine 1 has no pipe connections.
    const result = calculatePlan('electric-engine-unit', 60, base, data)
    expect(step(result, 'electric-engine-unit').machineId).toBe('assembling-machine-2')
    expect(step(result, 'engine-unit').machineId).toBe('assembling-machine-1')
  })

  it('counts belts for solid items only', () => {
    const result = calculatePlan('plastic-bar', 900, base, data)
    expect(step(result, 'plastic-bar').beltCount).toBeCloseTo(1)
    expect(step(result, 'petroleum-gas').beltCount).toBe(0)
    expect(raw(result, 'crude-oil')).toBeGreaterThan(0)
  })

  it('uses the chosen furnace with its own speed, fuel and pollution', () => {
    const electric = calculatePlan('iron-plate', 75, base, data)
    const stone = calculatePlan('iron-plate', 75, { ...base, furnaceTier: 'stone' }, data)
    // A stone furnace has half the speed of an electric one.
    expect(step(stone, 'iron-plate').machineCount).toBeCloseTo(4)
    expect(step(stone, 'iron-plate').machineId).toBe('stone-furnace')
    // It burns coal instead of using electricity: 4 x 90 kW = 5.4 coal per minute.
    expect(stone.totalPowerKw).toBe(0)
    expect(raw(stone, 'coal')).toBeCloseTo(5.4)
    // 4 stone furnaces x 2 pollution against 2 electric furnaces x 1.
    expect(stone.totalPollution).toBeCloseTo(8)
    expect(electric.totalPollution).toBeCloseTo(2)
  })

  it('treats imported items as inputs instead of crafting them', () => {
    const result = calculatePlan('electronic-circuit', 60, { ...base, importedItems: ['copper-cable'] }, data)
    expect(result.steps.some((s) => s.itemId === 'copper-cable')).toBe(false)
    expect(raw(result, 'copper-cable')).toBeCloseTo(180)
    expect(raw(result, 'copper-ore')).toBe(0)
    // Importing the target itself makes no sense, so it is ignored.
    const self = calculatePlan('copper-cable', 60, { ...base, importedItems: ['copper-cable'] }, data)
    expect(self.steps.some((s) => s.itemId === 'copper-cable')).toBe(true)
  })

  it('stops on cyclic recipes instead of recursing forever', () => {
    const cyclic: CalculatorData = {
      items: [
        { id: 'a', name: 'A', category: 'intermediate', isRaw: false, isFluid: false },
        { id: 'b', name: 'B', category: 'intermediate', isRaw: false, isFluid: false },
      ],
      recipes: [
        { id: 'a', name: 'A', category: 'intermediate', time: 1, ingredients: [{ id: 'b', amount: 1 }], products: [{ id: 'a', amount: 1 }], machineType: 'assembler', allowProductivity: false },
        { id: 'b', name: 'B', category: 'intermediate', time: 1, ingredients: [{ id: 'a', amount: 1 }], products: [{ id: 'b', amount: 1 }], machineType: 'assembler', allowProductivity: false },
      ],
    }
    const result = calculatePlan('a', 10, base, cyclic)
    expect(result.steps).toHaveLength(2)
    expect(result.warnings).toEqual([{ code: 'cycle', itemId: 'a' }])
  })

  it('builds a recipe tree with one node per use of an item', () => {
    const tree = buildPlanTree('automation-science-pack', 60, base, data)
    expect(tree?.kind).toBe('craft')
    expect(tree?.machineCount).toBeCloseTo(10)
    expect(tree?.children.map((child) => child.itemId)).toEqual(['copper-plate', 'iron-gear-wheel'])
    // gear wheel -> iron plate -> iron ore
    const ore = tree?.children[1]?.children[0]?.children[0]
    expect(ore?.itemId).toBe('iron-ore')
    expect(ore?.kind).toBe('raw')
    expect(ore?.ratePerMinute).toBeCloseTo(120)
    // Imported items end their branch.
    const imported = buildPlanTree('automation-science-pack', 60, { ...base, importedItems: ['iron-gear-wheel'] }, data)
    expect(imported?.children[1]?.kind).toBe('imported')
    expect(imported?.children[1]?.children).toHaveLength(0)
    expect(buildPlanTree('does-not-exist', 60, base, data)).toBeNull()
  })

  it('returns an empty result for invalid input', () => {
    expect(calculatePlan('iron-plate', 0, base, data).steps).toHaveLength(0)
    expect(calculatePlan('iron-plate', Number.NaN, base, data).steps).toHaveLength(0)
    const unknown = calculatePlan('does-not-exist', 10, base, data)
    expect(unknown.steps).toHaveLength(0)
    expect(unknown.warnings[0]?.code).toBe('unknown-item')
  })

  it('estimates the build cost in raw resources', () => {
    const result = calculatePlan('iron-gear-wheel', 60, base, data)
    expect(result.buildItems.some((item) => item.id === 'assembling-machine-1')).toBe(true)
    expect(result.buildCost.some((item) => item.id === 'iron-ore')).toBe(true)
  })
})
