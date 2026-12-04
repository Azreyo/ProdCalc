import { computed } from 'vue'
import { defineStore } from 'pinia'
import itemsJson from '@/data/items.json'
import recipesJson from '@/data/recipes.json'
import { i18n } from '@/plugins/i18n'
import type { CalculatorData, Item, ItemCategory, Recipe } from '@/types'

// Static game data. Nothing here changes at runtime, so the store is not
// persisted; it only offers lookups the views and the calculator share.
export const useRecipesStore = defineStore('recipes', () => {
  const items = itemsJson as Item[]
  const recipes = recipesJson as Recipe[]

  // Maps give O(1) lookups instead of searching the arrays every time.
  const itemMap = new Map(items.map((item) => [item.id, item]))
  const recipeByProduct = new Map<string, Recipe>()
  for (const recipe of recipes) {
    for (const product of recipe.products) {
      if (!recipeByProduct.has(product.id)) {
        recipeByProduct.set(product.id, recipe)
      }
    }
  }

  const data: CalculatorData = { items, recipes }
  const craftableItems = computed(() => items.filter((item) => !item.isRaw))
  const categories = computed<ItemCategory[]>(() => [...new Set(items.map((item) => item.category))])

  function itemById(id: string): Item | undefined {
    return itemMap.get(id)
  }

  /** The recipe that produces the item, if it is craftable. */
  function recipeFor(itemId: string): Recipe | undefined {
    return recipeByProduct.get(itemId)
  }

  /** Recipes that take the item as an ingredient ("where is it used"). */
  function usedIn(itemId: string): Recipe[] {
    return recipes.filter((recipe) => recipe.ingredients.some((ingredient) => ingredient.id === itemId))
  }

  /** Translated item name; reactive, because `t` follows the current locale. */
  function itemName(id: string): string {
    const key = `items.${id}`
    return i18n.global.te(key) ? i18n.global.t(key) : (itemMap.get(id)?.name ?? id)
  }

  function recipeName(recipe: Recipe): string {
    const key = `recipes.${recipe.id}`
    return i18n.global.te(key) ? i18n.global.t(key) : itemName(recipe.products[0]?.id ?? recipe.id)
  }

  /** Filters items by translated name and, optionally, by category. */
  function searchItems(query: string, category: ItemCategory | null = null): Item[] {
    const needle = query.trim().toLocaleLowerCase()
    return items.filter((item) => {
      const matchesCategory = category === null || item.category === category
      const matchesQuery = needle === '' || itemName(item.id).toLocaleLowerCase().includes(needle)
      return matchesCategory && matchesQuery
    })
  }

  return { items, recipes, data, craftableItems, categories, itemById, recipeFor, usedIn, itemName, recipeName, searchItems }
})
