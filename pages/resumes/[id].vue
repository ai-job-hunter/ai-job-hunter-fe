<template>
  <div>
    <div v-if="error" class="app-alert app-alert-error" role="alert">{{ error }}</div>
    <div v-else-if="!resume" class="app-page-head">
      <NuxtLink to="/resumes" class="app-back">← 返回</NuxtLink>
      <p class="app-page-desc">加载中…</p>
    </div>
    <template v-else>
      <header class="app-page-head">
        <NuxtLink to="/resumes" class="app-back">← 返回</NuxtLink>
        <h1 class="app-page-title">{{ resume.name }}</h1>
        <p class="app-page-desc">
          {{ typeLabel(resume.type) }} · {{ statusLabel(resume.status) }}
          <span v-if="resume.isDefault" class="app-badge">默认</span>
        </p>
      </header>

      <section class="app-panel app-panel-tight">
        <div class="app-toolbar">
          <div class="app-field">
            <label class="app-label" for="target-job">目标岗位</label>
            <input
              id="target-job"
              v-model="targetJob"
              class="app-input"
              placeholder="可选，如 Java 后端"
            />
          </div>
          <div class="app-field">
            <label class="app-label" for="job-pick">对照岗位</label>
            <select id="job-pick" v-model="targetJobId" class="app-select">
              <option value="">不选</option>
              <option v-for="j in jobs" :key="j.id" :value="j.id">
                {{ j.title }}{{ j.companyName ? ` · ${j.companyName}` : '' }}
              </option>
            </select>
          </div>
          <div class="app-toolbar-actions">
            <button class="app-btn" type="button" :disabled="!!busy" @click="doAnalyze">
              {{ busy === 'analyze' ? '分析中…' : '分析' }}
            </button>
            <button class="app-btn app-btn-ghost" type="button" :disabled="!!busy" @click="doRewrite">
              {{ busy === 'rewrite' ? '生成中…' : '优化建议' }}
            </button>
            <span v-if="okMsg" class="app-inline-ok" role="status">{{ okMsg }}</span>
          </div>
        </div>
      </section>

      <section class="app-compare" aria-label="原文与 AI 结果对照">
        <div class="app-compare-pane">
          <div class="app-compare-head">
            <h2 class="app-compare-title">原文</h2>
            <span class="app-meta">{{ sourceHint }}</span>
          </div>
          <div class="app-compare-body">
            <p v-if="summary && rawText" class="app-compare-lead">{{ summary }}</p>
            <pre v-if="rawText" class="app-compare-text">{{ rawText }}</pre>
            <pre v-else-if="summary" class="app-compare-text">{{ summary }}</pre>
            <p v-else-if="note" class="app-page-desc" style="margin: 0">{{ note }}</p>
            <pre v-else class="app-compare-text">{{ JSON.stringify(resume.parsedData || {}, null, 2) }}</pre>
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
                :class="{ 'is-active': compareTab === 'rewrite' }"
                :aria-selected="compareTab === 'rewrite'"
                @click="compareTab = 'rewrite'"
              >
                优化建议
              </button>
            </div>
          </div>

          <div v-show="compareTab === 'analyze'" class="app-compare-body" role="tabpanel">
            <template v-if="hasAnalysisBody">
              <p v-if="overallAssessment" class="app-compare-lead">{{ overallAssessment }}</p>
              <p v-if="scoreOverall != null" class="app-meta" style="margin-bottom: 0.65rem">
                综合分 {{ scoreOverall }}
                <template v-if="scoreDetail">
                  · 结构 {{ scoreDetail.structure ?? '-' }}
                  · 内容 {{ scoreDetail.content ?? '-' }}
                  · 关键词 {{ scoreDetail.keywords ?? '-' }}
                </template>
              </p>

              <div v-if="techSkills.length || softSkills.length || missingSkills.length" class="app-compare-block">
                <h3 class="app-compare-sub">技能</h3>
                <div v-if="techSkills.length" class="app-chip-row">
                  <span v-for="s in techSkills" :key="`t-${s}`" class="app-badge">{{ s }}</span>
                </div>
                <div v-if="softSkills.length" class="app-chip-row">
                  <span v-for="s in softSkills" :key="`s-${s}`" class="app-badge app-badge-soft">{{ s }}</span>
                </div>
                <p v-if="missingSkills.length" class="app-meta" style="margin-top: 0.35rem">
                  可补：{{ missingSkills.join('、') }}
                </p>
              </div>

              <div v-if="strengths.length" class="app-compare-block">
                <h3 class="app-compare-sub">优势</h3>
                <ul class="app-compare-list">
                  <li v-for="(item, i) in strengths" :key="`st-${i}`">
                    <strong>{{ item.point || '—' }}</strong>
                    <span v-if="item.evidence" class="app-meta"> · {{ item.evidence }}</span>
                  </li>
                </ul>
              </div>

              <div v-if="weaknesses.length" class="app-compare-block">
                <h3 class="app-compare-sub">待改进</h3>
                <ul class="app-compare-list">
                  <li v-for="(item, i) in weaknesses" :key="`wk-${i}`">
                    <strong>{{ item.point || '—' }}</strong>
                    <span v-if="item.suggestion" class="app-meta"> → {{ item.suggestion }}</span>
                  </li>
                </ul>
              </div>

              <div v-if="suggestions.length" class="app-compare-block">
                <h3 class="app-compare-sub">建议</h3>
                <ol class="app-compare-list">
                  <li v-for="(item, i) in suggestions" :key="`sg-${i}`">
                    <strong>{{ item.action || '—' }}</strong>
                    <span v-if="item.reason" class="app-meta"> · {{ item.reason }}</span>
                  </li>
                </ol>
              </div>
            </template>
            <p v-else class="app-compare-empty">点左侧上方「分析」，结果会显示在这里，方便对照原文。</p>
          </div>

          <div v-show="compareTab === 'rewrite'" class="app-compare-body" role="tabpanel">
            <template v-if="rewriteResult">
              <p v-if="rewriteResult.summary" class="app-compare-lead whitespace-pre-wrap">
                {{ rewriteResult.summary }}
              </p>
              <div v-if="rewriteSkills.length" class="app-compare-block">
                <h3 class="app-compare-sub">建议突出技能</h3>
                <div class="app-chip-row">
                  <span v-for="s in rewriteSkills" :key="`rs-${s}`" class="app-badge">{{ s }}</span>
                </div>
              </div>
              <div v-if="rewriteExperiences.length" class="app-compare-block">
                <h3 class="app-compare-sub">经历改写要点</h3>
                <article
                  v-for="(exp, i) in rewriteExperiences"
                  :key="`ex-${i}`"
                  class="app-compare-card"
                >
                  <p class="app-compare-card-title">
                    {{ exp.position || '职位' }}
                    <span v-if="exp.company"> · {{ exp.company }}</span>
                    <span v-if="exp.duration" class="app-meta"> · {{ exp.duration }}</span>
                  </p>
                  <ul v-if="exp.highlights?.length" class="app-compare-list">
                    <li v-for="(h, hi) in exp.highlights" :key="`h-${i}-${hi}`">{{ h }}</li>
                  </ul>
                </article>
              </div>
              <div v-if="optNotes" class="app-compare-block">
                <h3 class="app-compare-sub">改动说明</h3>
                <p v-if="optNotes.added?.length" class="app-meta">新增：{{ optNotes.added.join('；') }}</p>
                <p v-if="optNotes.removed?.length" class="app-meta">弱化：{{ optNotes.removed.join('；') }}</p>
                <p v-if="optNotes.rewritten?.length" class="app-meta">重写：{{ optNotes.rewritten.join('；') }}</p>
              </div>
            </template>
            <p v-else class="app-compare-empty">点「优化建议」，改写要点会出现在右侧，左侧仍是原文。</p>
          </div>
        </div>
      </section>

      <details class="app-meta-fold">
        <summary>文件信息</summary>
        <dl class="app-meta-grid" style="margin-top: 0.5rem">
          <div class="app-field">
            <dt class="app-label">文件名</dt>
            <dd class="app-meta-value">{{ fileInfo.originalName || '-' }}</dd>
          </div>
          <div class="app-field">
            <dt class="app-label">类型</dt>
            <dd class="app-meta-value">{{ fileInfo.mimeType || '-' }}</dd>
          </div>
          <div class="app-field">
            <dt class="app-label">大小</dt>
            <dd class="app-meta-value">{{ formatSize(fileInfo.size) }}</dd>
          </div>
        </dl>
      </details>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: 'auth' })

type ResumeDetail = {
  id: string
  name: string
  type?: string
  status?: string
  isDefault?: boolean
  fileInfo?: Record<string, unknown>
  parsedData?: Record<string, unknown>
  analysis?: Record<string, unknown>
}

type JobItem = { id: string; title: string; companyName?: string }
type StrengthItem = { point?: string; evidence?: string; impact?: string }
type WeaknessItem = { point?: string; severity?: string; suggestion?: string }
type SuggestionItem = { priority?: number; action?: string; reason?: string }
type RewriteExp = {
  company?: string
  position?: string
  duration?: string
  highlights?: string[]
}

const route = useRoute()
const { apiFetch } = useApi()
const resume = ref<ResumeDetail | null>(null)
const jobs = ref<JobItem[]>([])
const targetJob = ref('')
const targetJobId = ref('')
const error = ref('')
const okMsg = ref('')
const busy = ref('')
const compareTab = ref<'analyze' | 'rewrite'>('analyze')

const typeLabel = (t?: string) =>
  ({ GENERAL: '通用', TECHNICAL: '技术', MANAGEMENT: '管理', CUSTOM: '自定义' } as Record<string, string>)[t || ''] || t || '-'

const statusLabel = (s?: string) =>
  ({ UPLOADED: '已上传', PARSED: '已解析', ANALYZED: '已分析', FAILED: '失败' } as Record<string, string>)[s || ''] || s || '-'

const fileInfo = computed(() => (resume.value?.fileInfo || {}) as Record<string, any>)
const parsed = computed(() => (resume.value?.parsedData || {}) as Record<string, any>)
const summary = computed(() => (typeof parsed.value.summary === 'string' ? parsed.value.summary : ''))
const rawText = computed(() => (typeof parsed.value.rawText === 'string' ? parsed.value.rawText : ''))
const note = computed(() => (typeof parsed.value.note === 'string' ? parsed.value.note : ''))

const sourceHint = computed(() => {
  if (rawText.value) return '解析全文'
  if (summary.value) return '摘要'
  return '原始数据'
})

const analysis = computed(() => (resume.value?.analysis || {}) as Record<string, any>)

const hasAnalysisBody = computed(() => {
  const a = analysis.value
  return !!(
    a.overallAssessment ||
    a.score ||
    (Array.isArray(a.strengths) && a.strengths.length) ||
    (Array.isArray(a.weaknesses) && a.weaknesses.length) ||
    (Array.isArray(a.suggestions) && a.suggestions.length) ||
    a.skillAnalysis
  )
})

const overallAssessment = computed(() =>
  typeof analysis.value.overallAssessment === 'string' ? analysis.value.overallAssessment : '',
)

const scoreDetail = computed(() => {
  const score = analysis.value.score
  return score && typeof score === 'object' ? (score as Record<string, number | undefined>) : null
})

const scoreOverall = computed(() => scoreDetail.value?.overall ?? null)

const skillAnalysis = computed(() => {
  const sa = analysis.value.skillAnalysis
  return sa && typeof sa === 'object' ? (sa as Record<string, unknown>) : null
})

const asStringList = (v: unknown) => (Array.isArray(v) ? v.map(String) : [])

const techSkills = computed(() => asStringList(skillAnalysis.value?.technicalSkills))
const softSkills = computed(() => asStringList(skillAnalysis.value?.softSkills))
const missingSkills = computed(() => asStringList(skillAnalysis.value?.missingSkills))

const strengths = computed(() =>
  Array.isArray(analysis.value.strengths) ? (analysis.value.strengths as StrengthItem[]) : [],
)
const weaknesses = computed(() =>
  Array.isArray(analysis.value.weaknesses) ? (analysis.value.weaknesses as WeaknessItem[]) : [],
)
const suggestions = computed(() =>
  Array.isArray(analysis.value.suggestions) ? (analysis.value.suggestions as SuggestionItem[]) : [],
)

const rewriteResult = computed(() => {
  const r = analysis.value.rewrite
  return r && typeof r === 'object' ? (r as Record<string, any>) : null
})

const rewriteSkills = computed(() => asStringList(rewriteResult.value?.skills))

const rewriteExperiences = computed(() =>
  Array.isArray(rewriteResult.value?.experience)
    ? (rewriteResult.value!.experience as RewriteExp[])
    : [],
)

const optNotes = computed(() => {
  const n = rewriteResult.value?.optimizationNotes
  return n && typeof n === 'object' ? (n as Record<string, string[] | undefined>) : null
})

const formatSize = (n: unknown) => {
  const num = typeof n === 'number' ? n : Number(n)
  if (!Number.isFinite(num)) return '-'
  if (num < 1024) return `${num} B`
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`
  return `${(num / 1024 / 1024).toFixed(2)} MB`
}

const syncDefaultTab = () => {
  if (rewriteResult.value && !hasAnalysisBody.value) compareTab.value = 'rewrite'
  else if (hasAnalysisBody.value) compareTab.value = 'analyze'
}

const load = async () => {
  resume.value = await apiFetch<ResumeDetail>(`/api/v1/resumes/${route.params.id}`)
  syncDefaultTab()
}

onMounted(async () => {
  try {
    await load()
    const data = await apiFetch<{ items?: JobItem[] }>('/api/v1/jobs')
    jobs.value = data?.items || []
  } catch (e: any) {
    error.value = e.message || '加载失败'
  }
})

const doAnalyze = async () => {
  busy.value = 'analyze'
  error.value = ''
  okMsg.value = ''
  try {
    resume.value = await apiFetch<ResumeDetail>(`/api/v1/resumes/${route.params.id}/analyze`, {
      method: 'POST',
      body: {
        targetJobId: targetJobId.value || undefined,
        targetJob: targetJob.value || undefined,
      },
    })
    compareTab.value = 'analyze'
    okMsg.value = '分析完成'
  } catch (e: any) {
    error.value = e.message || '分析失败'
  } finally {
    busy.value = ''
  }
}

const doRewrite = async () => {
  busy.value = 'rewrite'
  error.value = ''
  okMsg.value = ''
  try {
    resume.value = await apiFetch<ResumeDetail>(`/api/v1/resumes/${route.params.id}/rewrite`, {
      method: 'POST',
      body: {
        targetJobId: targetJobId.value || undefined,
        specialRequirements: targetJob.value ? `目标岗位：${targetJob.value}` : undefined,
        tone: 'professional',
      },
    })
    compareTab.value = 'rewrite'
    okMsg.value = '优化建议已生成'
  } catch (e: any) {
    error.value = e.message || '重写失败'
  } finally {
    busy.value = ''
  }
}
</script>
