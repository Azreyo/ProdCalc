import { createRouter, createWebHashHistory } from 'vue-router'

// Hash history works on GitHub Pages without any server-side rewrite rules.
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
  ],
})

export default router
