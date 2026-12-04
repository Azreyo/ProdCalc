import { createRouter, createWebHashHistory } from 'vue-router'

// `titleKey` is a translation key; App.vue turns it into the document title.
declare module 'vue-router' {
  interface RouteMeta {
    titleKey: string
  }
}

// Hash history works on GitHub Pages without any server-side rewrite rules.
// Every page is loaded lazily with a dynamic import, so the first visit only
// downloads the code of the page that is actually opened.
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { titleKey: 'nav.home' },
    },
    {
      path: '/calculator',
      name: 'calculator',
      component: () => import('@/views/CalculatorView.vue'),
      meta: { titleKey: 'nav.calculator' },
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => import('@/views/CatalogView.vue'),
      meta: { titleKey: 'nav.catalog' },
    },
    {
      path: '/item/:id',
      name: 'item',
      component: () => import('@/views/ItemDetailView.vue'),
      // Passes the `:id` URL parameter to the page as a prop.
      props: true,
      meta: { titleKey: 'pages.item.title' },
    },
    {
      path: '/plans',
      name: 'plans',
      component: () => import('@/views/SavedPlansView.vue'),
      meta: { titleKey: 'nav.plans' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { titleKey: 'nav.settings' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { titleKey: 'pages.notFound.title' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
