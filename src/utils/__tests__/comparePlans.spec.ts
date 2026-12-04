import { describe, expect, it } from 'vitest'
import { comparePlans } from '@/utils/comparePlans'
import { emptyResult } from '@/utils/calculator'

describe('comparePlans', () => {
  it('reports the difference as B minus A', () => {
    const a = { ...emptyResult(), totalMachines: 10, rawInputs: [{ itemId: 'iron-ore', ratePerMinute: 100 }] }
    const b = { ...emptyResult(), totalMachines: 6, rawInputs: [{ itemId: 'coal', ratePerMinute: 20 }] }
    const rows = comparePlans(a, b)

    expect(rows.find((r) => r.key === 'machines')?.delta).toBe(-4)
    // Resources missing in one plan count as zero there.
    expect(rows.find((r) => r.itemId === 'iron-ore')?.delta).toBe(-100)
    expect(rows.find((r) => r.itemId === 'coal')?.delta).toBe(20)
  })
})
