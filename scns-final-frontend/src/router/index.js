// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Feedback from '../pages/Feedback.vue'
import AdminDashboard from '../pages/AdminDashboard.vue'
import Profile from '../pages/Profile.vue'
import Login from '../pages/Login.vue'
import Signup from '../pages/Signup.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/feedback', component: Feedback },
  { path: '/admin', component: AdminDashboard, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/login', component: Login },
  { path: '/signup', component: Signup }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const session = JSON.parse(localStorage.getItem('session') || 'null')
  const isLoggedIn = !!session
  // 🔥 FIX THIS LINE - check roleId instead of role
  const isAdmin = session?.roleId === 2
  
  console.log('🟡 Router guard - to:', to.path)
  console.log('🟡 Router guard - session:', session)
  console.log('🟡 Router guard - roleId:', session?.roleId)
  console.log('🟡 Router guard - isAdmin:', isAdmin)

  // If already logged in, don't show login/signup pages
  if ((to.path === '/login' || to.path === '/signup') && isLoggedIn) {
    console.log('🔴 Already logged in, redirecting to home')
    return next('/')
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isLoggedIn) {
    console.log('🔴 Requires auth but not logged in, redirecting to login')
    return next('/login')
  }

  // Check if route requires admin
  if (to.meta.requiresAdmin && !isAdmin) {
    console.log('🔴 Requires admin but not admin, redirecting to home')
    return next('/')
  }

  console.log('🟢 Router guard - allowing access to', to.path)
  next()
})

export default router