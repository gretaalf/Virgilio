import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { getToken } from '@/utils/session'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    // Placeholder finché US-01 non espone una pagina di accesso dedicata.
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/profilo',
    name: 'profilo',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Rotta protetta: senza JWT di sessione si torna alla home.
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !getToken()) {
    return { name: 'home' }
  }
  return true
})

export default router
