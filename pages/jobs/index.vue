<template>
  <div>
    <header class="app-page-head">
      <h1 class="app-page-title">我的岗位</h1>
      <p class="app-page-desc">可去公开网站搜，或用官方公开接口自动查；也可粘贴 JD</p>
      <div class="app-toolbar-actions" style="margin-left: auto">
        <button class="app-btn" type="button" @click="openCreate">粘贴 JD</button>
      </div>
    </header>

    <div v-if="error && !createOpen" class="app-alert app-alert-error" role="alert">{{ error }}</div>

    <section class="app-panel app-panel-tight">
      <div class="app-form-stack">
        <div class="app-search" :class="{ 'is-busy': searching }">
          <input
            id="job-keyword"
            v-model="keyword"
            class="app-search-input"
            type="search"
            enterkeyhint="search"
            autocomplete="off"
            aria-label="搜索岗位"
            placeholder="搜索岗位：标题 / 公司 / 城市 / 技能"
            @input="onKeywordInput"
            @keydown.enter.prevent="flushSearch"
          />
          <button
            v-if="keyword.trim()"
            type="button"
            class="app-search-clear"
            aria-label="清空"
            title="清空"
            @click="clearSearch"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <span class="app-search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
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
      </div>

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
          <button
            type="button"
            class="app-icon-btn app-icon-btn-sm app-icon-btn-danger"
            aria-label="删除岗位"
            title="删除"
            @click="remove(item.id)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
          </button>
        </li>
      </ul>
    </section>

    <section class="app-panel app-panel-tight">
      <h2 class="app-panel-title">去公开网站搜</h2>
      <p class="app-page-desc" style="margin: 0 0 0.55rem">这些站打开就能看岗位，不用先登录。搜到后把 JD 贴回本页。</p>
      <div class="app-suggest-chips">
        <a
          v-for="site in publicSites"
          :key="site.name"
          class="app-chip"
          :href="siteHref(site)"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ site.name }}
        </a>
      </div>
    </section>

    <section class="app-panel app-panel-tight">
      <div class="app-panel-bar">
        <h2 class="app-panel-title">自动查公开岗位</h2>
        <div class="app-toolbar-actions">
          <button class="app-btn" type="button" :disabled="publicSearching" @click="runPublicSearch">
            {{ publicSearching ? '查询中…' : '开始查询' }}
          </button>
        </div>
      </div>
      <p class="app-page-desc" style="margin: 0 0 0.55rem">
        只查官方公开接口，不登录招聘账号。Greenhouse / Lever / Ashby 需要公司看板名；Remotive 可直接按关键词查远程岗。
      </p>
      <div class="app-form-stack">
        <div class="app-field-pair">
          <div class="app-field">
            <label class="app-label" for="public-source">来源</label>
            <select id="public-source" v-model="publicSource" class="app-select">
              <option value="REMOTIVE">Remotive 远程岗</option>
              <option value="GREENHOUSE">Greenhouse 看板</option>
              <option value="LEVER">Lever 看板</option>
              <option value="ASHBY">Ashby 看板</option>
            </select>
          </div>
          <div v-if="publicSource !== 'REMOTIVE'" class="app-field">
            <label class="app-label" for="public-board">公司看板</label>
            <input
              id="public-board"
              v-model="publicBoard"
              class="app-input"
              placeholder="如 gitlab，或官方看板链接"
            />
          </div>
          <div class="app-field">
            <label class="app-label" for="public-keyword">关键词</label>
            <input
              id="public-keyword"
              v-model="publicKeyword"
              class="app-input"
              placeholder="可选，如 Java"
              @keydown.enter.prevent="runPublicSearch"
            />
          </div>
        </div>
      </div>
      <p v-if="publicError" class="app-alert app-alert-error" role="alert" style="margin-top: 0.65rem">
        {{ publicError }}
      </p>
      <p v-else-if="!publicSearching && publicSearched && publicHits.length === 0" class="app-page-desc" style="margin: 0.65rem 0 0">
        没有匹配的公开岗位，换个关键词或看板试试。
      </p>
      <ul v-else-if="publicHits.length" class="app-list" style="margin-top: 0.65rem">
        <li v-for="hit in publicHits" :key="`${hit.source}-${hit.externalId || hit.title}`" class="app-list-item">
          <div>
            <a v-if="hit.sourceUrl" :href="hit.sourceUrl" target="_blank" rel="noopener noreferrer">{{ hit.title }}</a>
            <strong v-else>{{ hit.title }}</strong>
            <p class="app-meta">
              {{ hit.companyName || '未知公司' }}
              <template v-if="hit.city"> · {{ hit.city }}</template>
              <template v-if="hit.salaryText"> · {{ hit.salaryText }}</template>
            </p>
          </div>
          <button class="app-btn app-btn-ghost" type="button" :disabled="importingId === hitKey(hit)" @click="importHit(hit)">
            {{ importingId === hitKey(hit) ? '入库中…' : '入库' }}
          </button>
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

type PublicHit = {
  source: string
  board?: string
  externalId?: string
  title: string
  companyName?: string
  city?: string
  salaryText?: string
  sourceUrl?: string
  rawDescription?: string
}

type PublicSite = {
  name: string
  href: string
  queryKey?: string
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
const publicSource = ref('REMOTIVE')
const publicBoard = ref('')
const publicKeyword = ref('')
const publicHits = ref<PublicHit[]>([])
const publicSearching = ref(false)
const publicSearched = ref(false)
const publicError = ref('')
const importingId = ref('')
const publicSites: PublicSite[] = [
  { name: 'BOSS直聘', href: 'https://www.zhipin.com/web/geek/job', queryKey: 'query' },
  { name: '猎聘', href: 'https://www.liepin.com/zhaopin/', queryKey: 'key' },
  { name: '智联招聘', href: 'https://sou.zhaopin.com/', queryKey: 'kw' },
  { name: '前程无忧', href: 'https://we.51job.com/pc/search', queryKey: 'keyword' },
  { name: '国聘', href: 'https://www.iguopin.com/job' },
  { name: '大学生就业平台', href: 'https://www.ncss.cn/' },
  { name: '腾讯招聘', href: 'https://careers.tencent.com/search.html', queryKey: 'keyword' },
  { name: '阿里巴巴招聘', href: 'https://talent.alibaba.com/off-campus/position-list' },
]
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
    IMPORT: '导入',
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

let searchTimer: ReturnType<typeof setTimeout> | null = null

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

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    searchTimer = null
    void search()
  }, 350)
}

const flushSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = null
  void search()
}

const onKeywordInput = () => {
  scheduleSearch()
}

const clearSearch = async () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = null
  keyword.value = ''
  await search()
}

const applySuggestion = async (chip: string) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = null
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

const siteHref = (site: PublicSite) => {
  const q = (publicKeyword.value || keyword.value).trim()
  if (!q || !site.queryKey) return site.href
  const join = site.href.includes('?') ? '&' : '?'
  return `${site.href}${join}${site.queryKey}=${encodeURIComponent(q)}`
}

const hitKey = (hit: PublicHit) => `${hit.source}-${hit.externalId || hit.title}`

const runPublicSearch = async () => {
  publicSearching.value = true
  publicError.value = ''
  publicSearched.value = true
  try {
    const params = new URLSearchParams()
    params.set('source', publicSource.value)
    if (publicSource.value !== 'REMOTIVE' && publicBoard.value.trim()) {
      params.set('board', publicBoard.value.trim())
    }
    const kw = publicKeyword.value.trim()
    if (kw) params.set('keyword', kw)
    const data = await apiFetch<{ items?: PublicHit[] }>(`/api/v1/jobs/public-search?${params.toString()}`)
    publicHits.value = data?.items || []
  } catch (e: any) {
    publicHits.value = []
    publicError.value = e.message || '公开查询失败'
  } finally {
    publicSearching.value = false
  }
}

const importHit = async (hit: PublicHit) => {
  importingId.value = hitKey(hit)
  publicError.value = ''
  error.value = ''
  try {
    await apiFetch('/api/v1/jobs/public-import', {
      method: 'POST',
      body: {
        title: hit.title,
        companyName: hit.companyName,
        city: hit.city,
        salaryText: hit.salaryText,
        sourceUrl: hit.sourceUrl,
        rawDescription: hit.rawDescription || hit.title,
      },
    })
    await Promise.all([load(), loadSuggestions()])
  } catch (e: any) {
    publicError.value = e.message || '入库失败'
  } finally {
    importingId.value = ''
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
