<template>
  <div class="site-home" :class="{ 'is-auth': Boolean(authMode) }">
    <section class="site-hero" aria-labelledby="site-brand">
      <img class="site-hero-mark" src="/logo.svg" alt="" width="96" height="96" />
      <h1 id="site-brand" class="site-hero-brand">AI Job Hunter</h1>
      <p class="site-hero-lead">
        粘贴 JD 与聊天，用 AI 帮你分析、写话术、跟投递——半自动，不代登招聘站。
      </p>
      <div v-if="!authMode" class="site-hero-cta">
        <NuxtLink v-if="loggedIn" to="/dashboard" class="site-cta-primary">进入工作台</NuxtLink>
        <button v-else class="site-cta-primary" type="button" @click="openAuth('login')">
          开始使用
        </button>
        <button
          v-if="!loggedIn"
          class="site-cta-ghost"
          type="button"
          @click="openAuth('register')"
        >
          注册账号
        </button>
      </div>
    </section>

    <aside v-if="authMode" class="site-auth-pane" :aria-label="authMode === 'login' ? '登录' : '注册'">
      <div class="auth-panel">
        <div class="site-auth-head">
          <h2>{{ authMode === 'login' ? '登录' : '注册账号' }}</h2>
          <button class="site-auth-close" type="button" @click="closeAuth">返回</button>
        </div>
        <AuthLoginForm
          v-if="authMode === 'login'"
          embedded
          @switch-register="openAuth('register')"
        />
        <AuthRegisterForm
          v-else
          embedded
          @switch-login="openAuth('login')"
          @need-login="onNeedLogin"
        />
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const route = useRoute()
const router = useRouter()
const { getToken } = useAuth()
const loggedIn = ref(false)

const authMode = computed(() => {
  if (loggedIn.value) return ''
  const mode = route.query.auth
  return mode === 'login' || mode === 'register' ? mode : ''
})

const refreshAuth = () => {
  loggedIn.value = Boolean(getToken())
}

const openAuth = (mode: 'login' | 'register') => {
  router.replace({ path: '/', query: { auth: mode } })
}

const closeAuth = () => {
  router.replace({ path: '/' })
}

const onNeedLogin = ({ email }: { email: string }) => {
  router.replace({
    path: '/',
    query: { auth: 'login', email, registered: '1', tip: '账号已创建，请登录' },
  })
}

onMounted(() => {
  refreshAuth()
  if (loggedIn.value && route.query.auth) {
    router.replace({ path: '/' })
  }
})

watch(
  () => route.fullPath,
  () => {
    refreshAuth()
    if (loggedIn.value && route.query.auth) {
      router.replace({ path: '/' })
    }
  },
)
</script>
