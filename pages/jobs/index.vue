<template>
  <div>
    <header class="app-page-head">
      <h1 class="app-page-title">我的岗位</h1>
      <p class="app-page-desc">粘贴 JD 入库；列表为主，新建走弹窗</p>
      <div class="app-toolbar-actions" style="margin-left: auto">
        <button class="app-btn" type="button" @click="openCreate">粘贴 JD</button>
      </div>
    </header>

    <div v-if="error && !createOpen" class="app-alert app-alert-error" role="alert">{{ error }}</div>

    <section class="app-panel app-panel-tight">
      <form class="app-form-stack" @submit.prevent="search">
        <div class="app-field">
          <label class="app-label" for="job-keyword">搜索岗位</label>
          <input
            id="job-keyword"
            v-model="keyword"
            class="app-input"
            placeholder="标题 / 公司 / 城市 / JD / 技能"
          />
          <button class="app-btn" type="submit" :disabled="searching">
            {{ searching ? '搜索中…' : '搜索' }}
          </button>
          <button
            v-if="keyword.trim()"
            type="button"
            class="app-link-danger"
            @click="clearSearch"
          >
            清空
          </button>
        </div>
        <div v-if="suggestions.length" class="app-suggest">
          <span class="app-suggest-label">建议</span>
          <div class="app-suggest-chips">
            <button
              v-for="chip in visibleSuggestions"
              :key="chip"
              type="button"
              class="app-chip"
              :class="{ 'is-active': keyword.trim() === chip }"
              @click="applySuggestion(chip)"
            >
              {{ chip }}
            </button>
            <button
              v-if="suggestions.length > suggestLimit && !suggestExpanded"
              type="button"
              class="app-chip app-chip-more"
              @click="suggestExpanded = true"
            >
              +{{ suggestions.length - suggestLimit }}
            </button>
            <button
              v-else-if="suggestExpanded && suggestions.length > suggestLimit"
              type="button"
              class="app-chip app-chip-more"
              @click="suggestExpanded = false"
            >
              收起
            </button>
          </div>
        </div>
      </form>

      <p v-if="items.length === 0" class="app-page-desc" style="margin: 0.65rem 0 0">
        {{
          keyword.trim()
            ? '没有匹配的岗位，换个词试试。'
            : '还没有岗位，点右上角「粘贴 JD」开始。'
        }}
      </p>
      <ul v-else class="app-list" style="margin-top: 0.65rem">
        <li v-for="item in items" :key="item.id" class="app-list-item">
          <div>
            <NuxtLink :to="`/jobs/${item.id}`">{{ item.title }}</NuxtLink>
            <p class="app-meta">
              {{ item.companyName || '未知公司' }}
              <template v-if="item.city"> · {{ item.city }}</template>
              <template v-if="item.salaryText"> · {{ item.salaryText }}</template>
              · {{ statusLabel(item.status) }}
              <span class="app-badge">{{ sourceLabel(item.source) }}</span>
              <span v-if="item.matchScore != null" class="app-badge">匹配 {{ item.matchScore }}</span>
            </p>
          </div>
          <button type="button" class="app-link-danger" @click="remove(item.id)">删除</button>
        </li>
      </ul>
    </section>

    <Teleport to="body">
      <div
        v-if="createOpen"
        class="app-modal-backdrop"
        role="presentation"
        @click.self="closeCreate"
      >
        <div
          class="app-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-create-title"
          @keydown.escape.prevent="closeCreate"
        >
          <form class="app-form-stack" @submit.prevent="create">
            <div class="app-panel-bar">
              <h2 id="job-create-title" class="app-panel-title">粘贴 JD</h2>
              <div class="app-toolbar-actions">
                <label class="app-check">
                  <input v-model="form.analyze" type="checkbox" />
                  保存后分析
                </label>
                <button class="app-btn" type="submit" :disabled="loading">
                  {{ loading ? '保存中…' : '保存岗位' }}
                </button>
                <button class="app-btn app-btn-ghost" type="button" @click="closeCreate">取消</button>
              </div>
            </div>
            <div v-if="error && createOpen" class="app-alert app-alert-error" role="alert">
              {{ error }}
            </div>
            <div class="app-field-pair">
              <div class="app-field">
                <label class="app-label" for="job-title">岗位名称</label>
                <input
                  id="job-title"
                  ref="titleInput"
                  v-model="form.title"
                  class="app-input"
                  placeholder="可选，默认同 JD 首行"
                />
              </div>
              <div class="app-field">
                <label class="app-label" for="job-company">公司</label>
                <input
                  id="job-company"
                  v-model="form.companyName"
                  class="app-input"
                  placeholder="可选"
                />
              </div>
              <div class="app-field">
                <label class="app-label" for="job-city">城市</label>
                <input id="job-city" v-model="form.city" class="app-input" placeholder="可选" />
              </div>
              <div class="app-field">
                <label class="app-label" for="job-salary">薪资</label>
                <input
                  id="job-salary"
                  v-model="form.salaryText"
                  class="app-input"
                  placeholder="如 25k-40k"
                />
              </div>
              <div class="app-field">
                <label class="app-label" for="job-url">岗位链接</label>
                <input
                  id="job-url"
                  v-model="form.sourceUrl"
                  class="app-input"
                  placeholder="可选，仅存档"
                />
              </div>
            </div>
            <div class="app-field-stack">
              <label class="app-label" for="job-jd">JD 原文</label>
              <textarea
                id="job-jd"
                v-model="form.rawDescription"
                class="app-input app-input-jd"
                rows="6"
                required
                placeholder="从 BOSS / 猎聘等复制岗位描述粘贴到这里…"
              />
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: 'auth' })

type JobItem = {
  id: string
  title: string
  companyName?: string
  city?: string
  salaryText?: string
  status?: string
  source?: string
  matchScore?: number | null
}

const { apiFetch } = useApi()
const items = ref<JobItem[]>([])
const suggestions = ref<string[]>([])
const keyword = ref('')
const loading = ref(false)
const searching = ref(false)
const error = ref('')
const createOpen = ref(false)
const titleInput = ref<HTMLInputElement | null>(null)
const suggestLimit = 8
const suggestExpanded = ref(false)
const visibleSuggestions = computed(() =>
  suggestExpanded.value ? suggestions.value : suggestions.value.slice(0, suggestLimit),
)
const form = reactive({
  title: '',
  companyName: '',
  city: '',
  salaryText: '',
  sourceUrl: '',
  rawDescription: '',
  analyze: true,
})

const statusLabel = (s?: string) =>
  ({
    NEW: '新建',
    ANALYZED: '已分析',
    GREETED: '已生成话术',
    APPLIED: '已投递',
    BLACKLISTED: '黑名单',
  } as Record<string, string>)[s || ''] || s || '-'

const sourceLabel = (s?: string) =>
  ({
    MANUAL: '手动粘贴',
    IMPORT: '平台导入',
    PLATFORM: '平台同步',
  } as Record<string, string>)[s || ''] || s || '手动粘贴'

const resetForm = () => {
  form.title = ''
  form.companyName = ''
  form.city = ''
  form.salaryText = ''
  form.sourceUrl = ''
  form.rawDescription = ''
  form.analyze = true
}

const openCreate = async () => {
  error.value = ''
  createOpen.value = true
  await nextTick()
  titleInput.value?.focus()
}

const closeCreate = () => {
  createOpen.value = false
  error.value = ''
}

const load = async (kw?: string) => {
  const q = (kw ?? keyword.value).trim()
  const path = q ? `/api/v1/jobs?keyword=${encodeURIComponent(q)}` : '/api/v1/jobs'
  const data = await apiFetch<{ items?: JobItem[] }>(path)
  items.value = data?.items || []
}

const loadSuggestions = async () => {
  const data = await apiFetch<{ items?: string[] }>('/api/v1/jobs/search-suggestions')
  suggestions.value = data?.items || []
}

const search = async () => {
  searching.value = true
  error.value = ''
  try {
    await load()
  } catch (e: any) {
    error.value = e.message || '搜索失败'
  } finally {
    searching.value = false
  }
}

const clearSearch = async () => {
  keyword.value = ''
  await search()
}

const applySuggestion = async (chip: string) => {
  keyword.value = chip
  await search()
}

const create = async () => {
  loading.value = true
  error.value = ''
  try {
    await apiFetch('/api/v1/jobs', {
      method: 'POST',
      body: {
        title: form.title || undefined,
        companyName: form.companyName || undefined,
        city: form.city || undefined,
        salaryText: form.salaryText || undefined,
        sourceUrl: form.sourceUrl || undefined,
        rawDescription: form.rawDescription,
        analyze: form.analyze,
      },
    })
    resetForm()
    createOpen.value = false
    await Promise.all([load(), loadSuggestions()])
  } catch (e: any) {
    error.value = e.message || '创建失败'
  } finally {
    loading.value = false
  }
}

const remove = async (id: string) => {
  if (!confirm('确定删除这个岗位？')) return
  try {
    await apiFetch(`/api/v1/jobs/${id}`, { method: 'DELETE' })
    await Promise.all([load(), loadSuggestions()])
  } catch (e: any) {
    error.value = e.message || '删除失败'
  }
}

onMounted(async () => {
  try {
    await Promise.all([load(), loadSuggestions()])
  } catch (e: any) {
    error.value = e.message || '加载失败'
  }
})
</script>
