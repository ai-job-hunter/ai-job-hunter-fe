<template>
  <div>
    <div v-if="error" class="app-alert app-alert-error" role="alert">{{ error }}</div>
    <div v-else-if="!job" class="app-page-head">
      <NuxtLink to="/jobs" class="app-back">← 返回</NuxtLink>
      <p class="app-page-desc">加载中…</p>
    </div>
    <template v-else>
      <header class="app-page-head">
        <NuxtLink to="/jobs" class="app-back">← 返回</NuxtLink>
        <h1 class="app-page-title">{{ job.title }}</h1>
        <p class="app-page-desc">
          {{ job.companyName || '未知公司' }}
          <template v-if="job.city"> · {{ job.city }}</template>
          <template v-if="job.salaryText"> · {{ job.salaryText }}</template>
          · {{ statusLabel(job.status) }}
          · {{ sourceLabel(job.source) }}
        </p>
      </header>

      <section class="app-panel app-panel-tight">
        <div class="app-toolbar">
          <button class="app-btn" type="button" :disabled="!!busy" @click="doAnalyze">
            {{ busy === 'analyze' ? '分析中…' : '分析' }}
          </button>
          <div class="app-field" style="flex: 1 1 12rem">
            <label class="app-label" for="resume-pick">匹配简历</label>
            <select id="resume-pick" v-model="resumeId" class="app-select">
              <option value="">选择简历</option>
              <option v-for="r in resumes" :key="r.id" :value="r.id">{{ r.name }}</option>
            </select>
          </div>
          <div class="app-toolbar-actions">
            <button
              class="app-btn app-btn-ghost"
              type="button"
              :disabled="!!busy || !resumeId"
              @click="doMatch"
            >
              {{ busy === 'match' ? '匹配中…' : '匹配' }}
            </button>
            <button class="app-btn app-btn-ghost" type="button" :disabled="!!busy" @click="doGreet">
              {{ busy === 'greet' ? '生成中…' : '打招呼' }}
            </button>
            <button
              class="app-btn"
              type="button"
              :disabled="!!busy || !resumeId"
              @click="doApply"
            >
              {{ busy === 'apply' ? '投递中…' : '已投递' }}
            </button>
            <span v-if="okMsg" class="app-inline-ok" role="status">{{ okMsg }}</span>
          </div>
        </div>
      </section>

      <section class="app-compare" aria-label="JD 原文与 AI 结果对照">
        <div class="app-compare-pane">
          <div class="app-compare-head">
            <h2 class="app-compare-title">JD 原文</h2>
            <a
              v-if="job.sourceUrl"
              :href="job.sourceUrl"
              target="_blank"
              rel="noopener"
              class="app-meta"
              style="color: var(--ink-accent); text-decoration: none"
            >
              原链接
            </a>
          </div>
          <div class="app-compare-body">
            <pre class="app-compare-text">{{ job.rawDescription || '（无原文）' }}</pre>
          </div>
        </div>

        <div class="app-compare-pane">
          <div class="app-compare-head">
            <div class="app-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="app-tab"
                :class="{ 'is-active': compareTab === 'analyze' }"
                :aria-selected="compareTab === 'analyze'"
                @click="compareTab = 'analyze'"
              >
                分析
              </button>
              <button
                type="button"
                role="tab"
                class="app-tab"
                :class="{ 'is-active': compareTab === 'match' }"
                :aria-selected="compareTab === 'match'"
                @click="compareTab = 'match'"
              >
                匹配
              </button>
              <button
                type="button"
                role="tab"
                class="app-tab"
                :class="{ 'is-active': compareTab === 'greet' }"
                :aria-selected="compareTab === 'greet'"
                @click="compareTab = 'greet'"
              >
                打招呼
              </button>
            </div>
            <button
              v-if="compareTab === 'greet' && job.greetingText"
              type="button"
              class="app-icon-btn app-icon-btn-sm"
              :class="{ 'is-ok': copyOk }"
              :aria-label="copyOk ? '已复制' : '复制话术'"
              :title="copyOk ? '已复制' : '复制'"
              @click="copyGreet"
            >
              <svg v-if="copyOk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
          </div>

          <div v-show="compareTab === 'analyze'" class="app-compare-body" role="tabpanel">
            <template v-if="hasAnalysis">
              <div v-if="mustHave.length || niceToHave.length || skills.length" class="app-compare-block">
                <h3 class="app-compare-sub">技能</h3>
                <div v-if="mustHave.length" class="app-chip-row">
                  <span v-for="s in mustHave" :key="`m-${s}`" class="app-badge">必会 {{ s }}</span>
                </div>
                <div v-if="niceToHave.length" class="app-chip-row">
                  <span v-for="s in niceToHave" :key="`n-${s}`" class="app-badge app-badge-soft">
                    加分 {{ s }}
                  </span>
                </div>
                <div v-if="skills.length" class="app-chip-row">
                  <span v-for="s in skills" :key="`s-${s}`" class="app-badge">{{ s }}</span>
                </div>
              </div>
              <div v-if="responsibilities.length" class="app-compare-block">
                <h3 class="app-compare-sub">职责提炼</h3>
                <ul class="app-compare-list">
                  <li v-for="(item, i) in responsibilities" :key="`r-${i}`">{{ item }}</li>
                </ul>
              </div>
              <div v-if="requirements.length" class="app-compare-block">
                <h3 class="app-compare-sub">要求提炼</h3>
                <ul class="app-compare-list">
                  <li v-for="(item, i) in requirements" :key="`q-${i}`">{{ item }}</li>
                </ul>
              </div>
              <div v-if="highlights.length" class="app-compare-block">
                <h3 class="app-compare-sub">亮点</h3>
                <ul class="app-compare-list">
                  <li v-for="(item, i) in highlights" :key="`h-${i}`">{{ item }}</li>
                </ul>
              </div>
              <div v-if="redFlags.length" class="app-compare-block">
                <h3 class="app-compare-sub">风险点</h3>
                <ul class="app-compare-list">
                  <li v-for="(item, i) in redFlags" :key="`f-${i}`">{{ item }}</li>
                </ul>
              </div>
              <p v-if="metaLine" class="app-meta" style="margin-top: 0.65rem">{{ metaLine }}</p>
            </template>
            <p v-else class="app-compare-empty">点上方「分析」，提炼结果会出现在右侧，方便对照左侧 JD。</p>
          </div>

          <div v-show="compareTab === 'match'" class="app-compare-body" role="tabpanel">
            <template v-if="matchResult">
              <p class="app-compare-lead">
                总分 <strong>{{ matchResult.overallScore ?? '-' }}</strong>
                · 建议 {{ matchResult.recommendation || '-' }}
              </p>
              <p v-if="matchResult.reason" class="app-meta" style="white-space: pre-wrap">
                {{ matchResult.reason }}
              </p>
            </template>
            <p v-else class="app-compare-empty">选好简历后点「匹配」，结果显示在这里对照 JD。</p>
          </div>

          <div v-show="compareTab === 'greet'" class="app-compare-body" role="tabpanel">
            <template v-if="job.greetingText">
              <p class="app-compare-lead" style="margin-bottom: 0">{{ job.greetingText }}</p>
            </template>
            <p v-else class="app-compare-empty">点「打招呼」生成话术，左侧仍是 JD 原文。</p>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: 'auth' })

type JobDetail = {
  id: string
  title: string
  companyName?: string
  city?: string
  salaryText?: string
  status?: string
  source?: string
  rawDescription?: string
  sourceUrl?: string
  greetingText?: string
  analysis?: Record<string, unknown>
  keywords?: string[]
}

type ResumeItem = { id: string; name: string }

const route = useRoute()
const { apiFetch } = useApi()
const job = ref<JobDetail | null>(null)
const resumes = ref<ResumeItem[]>([])
const resumeId = ref('')
const error = ref('')
const okMsg = ref('')
const busy = ref('')
const copyOk = ref(false)
let copyOkTimer: ReturnType<typeof setTimeout> | null = null
const compareTab = ref<'analyze' | 'match' | 'greet'>('analyze')
const matchResult = ref<{ overallScore?: number; recommendation?: string; reason?: string } | null>(
  null,
)

const statusLabel = (s?: string) =>
  ({
    NEW: '新建',
    ANALYZED: '已分析',
    GREETED: '已生成话术',
    APPLIED: '已投递',
  } as Record<string, string>)[s || ''] || s || '-'

const sourceLabel = (s?: string) =>
  ({
    MANUAL: '手动粘贴',
    IMPORT: '平台导入',
    PLATFORM: '平台同步',
  } as Record<string, string>)[s || ''] || s || '手动粘贴'

const analysis = computed(() => (job.value?.analysis || {}) as Record<string, any>)

const asStringList = (v: unknown) => (Array.isArray(v) ? v.map(String) : [])

const mustHave = computed(() => asStringList(analysis.value.mustHaveSkills))
const niceToHave = computed(() => asStringList(analysis.value.niceToHaveSkills))
const skills = computed(() => {
  const fromAnalysis = asStringList(analysis.value.skills)
  if (fromAnalysis.length) return fromAnalysis
  return asStringList(job.value?.keywords)
})
const responsibilities = computed(() => asStringList(analysis.value.responsibilities))
const requirements = computed(() => asStringList(analysis.value.requirements))
const highlights = computed(() => asStringList(analysis.value.highlights))
const redFlags = computed(() => asStringList(analysis.value.redFlags))

const hasAnalysis = computed(
  () =>
    mustHave.value.length +
      niceToHave.value.length +
      skills.value.length +
      responsibilities.value.length +
      requirements.value.length +
      highlights.value.length +
      redFlags.value.length >
      0 ||
    analysis.value.education ||
    analysis.value.salaryRange ||
    analysis.value.minExperienceYears != null,
)

const metaLine = computed(() => {
  const parts: string[] = []
  if (analysis.value.minExperienceYears != null) parts.push(`经验 ${analysis.value.minExperienceYears} 年`)
  if (analysis.value.education) parts.push(`学历 ${analysis.value.education}`)
  if (analysis.value.salaryRange) parts.push(`薪资 ${analysis.value.salaryRange}`)
  return parts.join(' · ')
})

const load = async () => {
  job.value = await apiFetch<JobDetail>(`/api/v1/jobs/${route.params.id}`)
}

onMounted(async () => {
  try {
    await load()
    if (hasAnalysis.value) compareTab.value = 'analyze'
    else if (job.value?.greetingText) compareTab.value = 'greet'
    const data = await apiFetch<{ items?: ResumeItem[] }>('/api/v1/resumes')
    resumes.value = data?.items || []
    const def = resumes.value[0]
    if (def) resumeId.value = def.id
  } catch (e: any) {
    error.value = e.message || '加载失败'
  }
})

const doAnalyze = async () => {
  busy.value = 'analyze'
  error.value = ''
  okMsg.value = ''
  try {
    job.value = await apiFetch<JobDetail>(`/api/v1/jobs/${route.params.id}/analyze`, {
      method: 'POST',
      body: {},
    })
    compareTab.value = 'analyze'
    okMsg.value = '分析完成'
  } catch (e: any) {
    error.value = e.message || '分析失败'
  } finally {
    busy.value = ''
  }
}

const doMatch = async () => {
  if (!resumeId.value) return
  busy.value = 'match'
  error.value = ''
  okMsg.value = ''
  try {
    matchResult.value = await apiFetch(
      `/api/v1/jobs/${route.params.id}/match?resumeId=${resumeId.value}`,
    )
    compareTab.value = 'match'
    okMsg.value = '匹配完成'
    await load()
  } catch (e: any) {
    error.value = e.message || '匹配失败'
  } finally {
    busy.value = ''
  }
}

const doGreet = async () => {
  busy.value = 'greet'
  error.value = ''
  okMsg.value = ''
  try {
    const data = await apiFetch<{ greetingText?: string }>(`/api/v1/jobs/${route.params.id}/greet`, {
      method: 'POST',
      body: { resumeId: resumeId.value || undefined, style: 'friendly' },
    })
    if (job.value) job.value.greetingText = data?.greetingText || job.value.greetingText
    await load()
    compareTab.value = 'greet'
    okMsg.value = '话术已生成'
  } catch (e: any) {
    error.value = e.message || '生成失败'
  } finally {
    busy.value = ''
  }
}

const doApply = async () => {
  if (!resumeId.value) return
  busy.value = 'apply'
  error.value = ''
  okMsg.value = ''
  try {
    await apiFetch('/api/v1/applications', {
      method: 'POST',
      body: { jobId: route.params.id, resumeId: resumeId.value },
    })
    await load()
    okMsg.value = '已记入投递看板'
  } catch (e: any) {
    error.value = e.message || '投递失败'
  } finally {
    busy.value = ''
  }
}

const copyGreet = async () => {
  if (!job.value?.greetingText) return
  try {
    await navigator.clipboard.writeText(job.value.greetingText)
    copyOk.value = true
    okMsg.value = '已复制'
    if (copyOkTimer) clearTimeout(copyOkTimer)
    copyOkTimer = setTimeout(() => {
      copyOk.value = false
    }, 1600)
  } catch {
    copyOk.value = false
    okMsg.value = '复制失败，请手动选择'
  }
}
</script>
