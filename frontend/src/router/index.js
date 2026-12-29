import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', redirect: '/preferenze' },
  {
    path: '/preferenze',
    name: 'preferenze',
    component: () => import('../views/PreferencesView.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
