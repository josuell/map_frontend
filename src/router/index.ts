import { createRouter, createWebHistory } from 'vue-router'
import MapView from '@/components/MapView.vue'
import { Router } from '@/types/router'

const routes: Router[] = [
  {
    path: '/',
    name: 'home',
    component: MapView,
  },
  {
    path: '/map',
    name: 'map',
    component: MapView,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
