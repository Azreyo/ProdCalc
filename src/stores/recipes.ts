import { computed } from 'vue'
import { defineStore } from 'pinia'
import baseItems from '@/data/base/items.json'
import baseRecipes from '@/data/base/recipes.json'
import spaceAgeItems from '@/data/space-age/items.json'
import spaceAgeRecipes from '@/data/space-age/recipes.json'
import { i18n } from '@/plugins/i18n'
import { useSettingsStore } from '@/stores/settings'
import type { CalculatorData, GameMode, Item, ItemCategory, Recipe } from '@/types'

// Static game data, one set per game: Space Age changes and adds recipes, so
// the two are kept apart instead of being merged.
const DATA: Record<GameMode, CalculatorData> = {
  base: { items: baseItems as Item[], recipes: baseRecipes as Recipe[] },
  'space-age': { items: spaceAgeItems as Item[], recipes: spaceAgeRecipes as Recipe[] },
}

export const GAME_MODES: GameMode[] = ['base', 'space-age']

// Nothing here changes at runtime except which set is active, so the store is
// not persisted; it only offers lookups the views and the calculator share.
export const useRecipesStore = defineStore('recipes', () => {
  const settingsStore = useSettingsStore()

  /** Data of the game chosen in the settings. */
  const data = computed(() => DATA[settingsStore.gameMode])
  const items = computed(() => data.value.items)
  const recipes = computed(() => data.value.recipes)

  // Maps give O(1) lookups instead of searching the arrays every time.
  const itemMap = computed(() => new Map(items.value.map((item) => [item.id, item])))
  const recipeByProduct = computed(() => {
    const map = new Map<string, Recipe>()
    for (const recipe of recipes.value) {
      for (const product of recipe.products) {
        // The first recipe that makes an item is its main recipe.
        if (!map.has(product.id)) {
          map.set(product.id, recipe)
        }
      }
    }
    return map
  })

  const craftableItems = computed(() => items.value.filter((item) => !item.isRaw))
  const categories = computed<ItemCategory[]>(() => [...new Set(items.value.map((item) => item.category))])

  /** Data of a given game, for plans saved in the other game mode. */
  function dataFor(gameMode: GameMode): CalculatorData {
    return DATA[gameMode]
  }

  function itemById(id: string): Item | undefined {
    return itemMap.value.get(id)
  }

  /** The recipe that produces the item, if it is craftable. */
  function recipeFor(itemId: string): Recipe | undefined {
    return recipeByProduct.value.get(itemId)
  }

  /** Recipes that take the item as an ingredient ("where is it used"). */
  function usedIn(itemId: string): Recipe[] {
    return recipes.value.filter((recipe) => recipe.ingredients.some((ingredient) => ingredient.id === itemId))
  }

  /** Other recipes that make the item, besides its main one. */
  function alternativesFor(itemId: string): Recipe[] {
    const main = recipeFor(itemId)
    return recipes.value.filter(
      (recipe) => recipe !== main && recipe.products.some((product) => product.id === itemId),
    )
  }

  /** Translated item name; reactive, because `t` follows the current locale. */
  function itemName(id: string): string {
    const key = `items.${id}`
    return i18n.global.te(key) ? i18n.global.t(key) : (itemMap.value.get(id)?.name ?? id)
  }

  function recipeName(recipe: Recipe): string {
    const key = `recipes.${recipe.id}`
    return i18n.global.te(key) ? i18n.global.t(key) : itemName(recipe.products[0]?.id ?? recipe.id)
  }

  /** Filters items by translated name and, optionally, by category. */
  function searchItems(query: string, category: ItemCategory | null = null): Item[] {
    const needle = query.trim().toLocaleLowerCase()
    return items.value.filter((item) => {
      const matchesCategory = category === null || item.category === category
      const matchesQuery = needle === '' || itemName(item.id).toLocaleLowerCase().includes(needle)
      return matchesCategory && matchesQuery
    })
  }

  return {
    items,
    recipes,
    data,
    craftableItems,
    categories,
    dataFor,
    itemById,
    recipeFor,
    usedIn,
    alternativesFor,
    itemName,
    recipeName,
    searchItems,
  }
})
