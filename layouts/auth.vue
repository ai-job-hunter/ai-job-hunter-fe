<template>
  <div class="auth-split">
    <section class="site-hero" aria-labelledby="auth-brand">
      <img class="site-hero-mark" src="/logo.svg" alt="" width="96" height="96" />
      <h1 id="auth-brand" class="site-hero-brand">AI Job Hunter</h1>
      <p class="site-hero-lead">
        粘贴 JD 与聊天，用 AI 帮你分析、写话术、跟投递——半自动，不代登招聘站。
      </p>
    </section>
    <aside class="site-auth-pane" :aria-label="paneTitle">
      <div class="auth-panel">
        <div class="site-auth-head">
          <h2>{{ paneTitle }}</h2>
          <NuxtLink class="site-auth-close" to="/">返回</NuxtLink>
        </div>
        <NuxtPage />
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const paneTitle = computed(() => (route.path === '/register' ? '注册账号' : '登录'))
</script>
