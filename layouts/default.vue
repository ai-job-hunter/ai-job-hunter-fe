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
            <NuxtLink to="/platforms">平台</NuxtLink>
          </nav>
        </div>
        <div class="app-user">
          <NuxtLink
            v-if="!loggedIn"
            :to="isHome ? { path: '/', query: { auth: 'login' } } : '/login'"
            class="app-icon-btn"
            aria-label="登录"
            title="登录"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5.5 19.25c1.6-3.1 3.9-4.5 6.5-4.5s4.9 1.4 6.5 4.5" stroke-linecap="round" />
            </svg>
          </NuxtLink>
          <div v-else class="app-user-menu" ref="menuRoot">
            <button
              type="button"
              class="app-user-trigger"
              aria-label="账户菜单"
              :aria-expanded="menuOpen"
              aria-haspopup="menu"
              @click="menuOpen = !menuOpen"
            >
              <span class="app-user-avatar" aria-hidden="true">{{ avatarLetter }}</span>
              <span v-if="username" class="app-user-name">{{ username }}</span>
              <svg
                class="app-user-caret"
                :class="{ open: menuOpen }"
                viewBox="0 0 16 16"
                width="14"
                height="14"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
              >
                <path d="M4 6.5 8 10.5 12 6.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <div
              v-if="menuOpen"
              class="app-user-dropdown"
              role="menu"
              aria-label="账户"
            >
              <NuxtLink
                to="/profile"
                role="menuitem"
                class="app-user-dropdown-item"
                @click="menuOpen = false"
              >
                我的资料
              </NuxtLink>
              <NuxtLink
                to="/settings"
                role="menuitem"
                class="app-user-dropdown-item"
                @click="menuOpen = false"
              >
                策略设置
              </NuxtLink>
              <button
                type="button"
                role="menuitem"
                class="app-user-dropdown-item danger"
                @click="handleLogout"
              >
                退出
              </button>
            </div>
          </div>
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
const menuOpen = ref(false)
const menuRoot = ref<HTMLElement | null>(null)

const isHome = computed(() => route.path === '/')
const avatarLetter = computed(() => {
  const n = username.value.trim()
  return n ? n.charAt(0).toUpperCase() : '?'
})

const refreshAuth = () => {
  if (!import.meta.client) return
  loggedIn.value = Boolean(getToken())
  username.value = localStorage.getItem('username') || ''
}

const onDocClick = (e: MouseEvent) => {
  if (!menuOpen.value || !menuRoot.value) return
  if (!menuRoot.value.contains(e.target as Node)) {
    menuOpen.value = false
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') menuOpen.value = false
}

onMounted(() => {
  refreshAuth()
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})

watch(() => route.fullPath, () => {
  refreshAuth()
  menuOpen.value = false
})

const handleLogout = () => {
  menuOpen.value = false
  logout()
  refreshAuth()
}
</script>
