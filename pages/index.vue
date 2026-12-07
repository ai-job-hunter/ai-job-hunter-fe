<template>
  <div class="site-home">
    <section class="site-hero" aria-labelledby="site-brand">
      <img class="site-hero-mark" src="/logo.svg" alt="" width="96" height="96" />
      <h1 id="site-brand" class="site-hero-brand">AI Job Hunter</h1>
      <p class="site-hero-lead">
        粘贴 JD 与聊天，用 AI 帮你分析、写话术、跟投递——半自动，不代登招聘站。
      </p>
      <div class="site-hero-cta">
        <NuxtLink v-if="loggedIn" to="/dashboard" class="site-cta-primary">进入工作台</NuxtLink>
        <NuxtLink v-else to="/login" class="site-cta-primary">开始使用</NuxtLink>
        <NuxtLink v-if="!loggedIn" to="/register" class="site-cta-ghost">注册账号</NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { getToken } = useAuth()
const loggedIn = ref(false)

onMounted(() => {
  loggedIn.value = Boolean(getToken())
})
</script>
