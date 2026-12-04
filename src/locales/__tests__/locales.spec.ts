import { describe, expect, it } from 'vitest'
import en from '@/locales/en.json'
import sk from '@/locales/sk.json'
import items from '@/data/items.json'

type Messages = { [key: string]: string | Messages }

/** Flattens nested messages to "a.b.c" keys. */
function keys(messages: Messages, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string' ? [prefix + key] : keys(value, `${prefix}${key}.`),
  )
}

describe('locales', () => {
  it('have the same keys in Slovak and English', () => {
    expect(keys(sk).sort()).toEqual(keys(en).sort())
  })

  it('translate every item', () => {
    const translated = new Set(Object.keys(sk.items))
    const missing = items.filter((item) => !translated.has(item.id)).map((item) => item.id)
    expect(missing).toEqual([])
  })
})
