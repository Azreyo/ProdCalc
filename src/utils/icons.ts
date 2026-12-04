// Icons are static files in `public/`, named after the item id. BASE_URL keeps
// the path right both locally and under /ProdCalc/ on GitHub Pages.

export function itemIconUrl(itemId: string): string {
  return `${import.meta.env.BASE_URL}icons/${itemId}.png`
}

/** The app's own mark, two belt lanes forming an equals sign; the same file is the favicon. */
export const LOGO_URL = `${import.meta.env.BASE_URL}favicon.svg`

export const TIME_ICON_URL = `${import.meta.env.BASE_URL}ui/time.png`
