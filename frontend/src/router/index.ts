import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { getToken } from '@/utils/session'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { requiresAuth: true },
  },
  {
    // Pagina di accesso US-01 (spostata da '/' a '/login').
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/profilo',
    name: 'profilo',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true },
  },
  {
    // Rotta US-03 (portata dal router/index.js di feature/us-03, eliminato
    // nel merge; path rinominato in /impostazioni).
    path: '/impostazioni',
    name: 'impostazioni',
    component: () => import('@/views/PreferencesView.vue'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Rotta protetta: senza JWT di sessione si torna al login.
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !getToken()) {
    return { name: 'login' }
  }
  return true
})

export default router
