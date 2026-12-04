import type { ItemAmount, PlanDiffRow, PlanResult } from '@/types'

function total(amounts: ItemAmount[]): number {
  return amounts.reduce((sum, item) => sum + item.amount, 0)
}

function row(key: PlanDiffRow['key'], a: number, b: number, itemId?: string): PlanDiffRow {
  return { key, itemId, a, b, delta: b - a }
}

/**
 * Lines two results up side by side. `delta` is always "B minus A", so a
 * negative number means plan B needs less.
 */
export function comparePlans(a: PlanResult, b: PlanResult): PlanDiffRow[] {
  const rows: PlanDiffRow[] = [
    row('machines', a.totalMachines, b.totalMachines),
    row('power', a.totalPowerKw, b.totalPowerKw),
    row('pollution', a.totalPollution, b.totalPollution),
    row('belts', a.totalBelts, b.totalBelts),
    row('buildCost', total(a.buildCost), total(b.buildCost)),
  ]

  // A resource may appear in only one of the plans, so take the union.
  const rawIds = new Set([...a.rawInputs, ...b.rawInputs].map((input) => input.itemId))
  for (const itemId of rawIds) {
    const rateA = a.rawInputs.find((input) => input.itemId === itemId)?.ratePerMinute ?? 0
    const rateB = b.rawInputs.find((input) => input.itemId === itemId)?.ratePerMinute ?? 0
    rows.push(row('rawTotal', rateA, rateB, itemId))
  }
  return rows
}
