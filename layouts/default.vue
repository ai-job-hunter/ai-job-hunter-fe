<template>
  <div class="app-shell" :class="{ 'app-shell-home': isHome }">
    <header class="app-header">
      <div class="app-header-inner">
        <div class="flex items-center gap-4">
          <NuxtLink to="/" class="app-brand">
            <img src="/logo.svg" alt="" width="32" height="32" />
            <span>AI Job Hunter</span>
          </NuxtLink>
          <nav v-if="loggedIn && !isHome" class="app-nav" aria-label="工作台导航">
            <NuxtLink to="/dashboard">仪表盘</NuxtLink>
            <NuxtLink to="/resumes">简历</NuxtLink>
            <NuxtLink to="/jobs">岗位</NuxtLink>
            <NuxtLink to="/conversations">沟通</NuxtLink>
            <NuxtLink to="/applications">投递</NuxtLink>
            <NuxtLink to="/stats">统计</NuxtLink>
            <NuxtLink to="/settings">设置</NuxtLink>
            <NuxtLink to="/platforms">平台</NuxtLink>
            <NuxtLink to="/profile">我的</NuxtLink>
          </nav>
        </div>
        <div class="app-user">
          <span v-if="loggedIn && username" class="app-user-name">{{ username }}</span>
          <NuxtLink
            v-if="!loggedIn"
            to="/login"
            class="app-icon-btn"
            aria-label="登录"
            title="登录"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5.5 19.25c1.6-3.1 3.9-4.5 6.5-4.5s4.9 1.4 6.5 4.5" stroke-linecap="round" />
            </svg>
          </NuxtLink>
          <button
            v-else
            type="button"
            class="app-icon-btn"
            aria-label="退出"
            title="退出"
            @click="handleLogout"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75">
              <path d="M10 5.5H7.5A2.5 2.5 0 0 0 5 8v8a2.5 2.5 0 0 0 2.5 2.5H10" stroke-linecap="round" />
              <path d="M14 8.5 17.5 12 14 15.5M9.5 12H17.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </header>
    <main class="app-main" :class="{ 'app-main-home': isHome }">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { logout, getToken } = useAuth()
const username = ref('')
const loggedIn = ref(false)

const isHome = computed(() => route.path === '/')

const refreshAuth = () => {
  if (!import.meta.client) return
  loggedIn.value = Boolean(getToken())
  username.value = localStorage.getItem('username') || ''
}

onMounted(refreshAuth)
watch(() => route.fullPath, refreshAuth)

const handleLogout = () => {
  logout()
  refreshAuth()
}
</script>
