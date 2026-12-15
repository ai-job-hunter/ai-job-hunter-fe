<template>
  <div>
    <h1 class="app-page-title">平台连接</h1>
    <p class="app-page-desc">
      选择 BOSS / 猎聘工作区后，粘贴 JD、聊天与话术，确认后再写入本系统。不会代登招聘站，也不保存密码或 Cookie。
    </p>

    <div class="app-alert app-alert-ok risk" role="note">
      <strong>说明：</strong>
      这里是本机半自动工作区。岗位与聊天内容由你从 App 复制粘贴；话术确认后复制回 App 发送。
    </div>

    <div v-if="error" class="app-alert app-alert-error" role="alert">{{ error }}</div>
    <div v-if="ok" class="app-alert app-alert-ok">{{ ok }}</div>

    <section class="app-panel block">
      <h2 class="sec-title">连接</h2>
      <div class="row inline conn-bar">
        <label class="app-label" for="platform-select">平台</label>
        <select id="platform-select" v-model="newPlatform" class="app-select grow">
          <option v-for="p in platformOptions" :key="p.value" :value="p.value">
            {{ p.label }}
          </option>
        </select>
        <button
          type="button"
          class="app-btn shrink"
          :disabled="busy === 'conn'"
          @click="createConnection"
        >
          {{ busy === 'conn' ? '连接中…' : `连接 ${platformLabel(newPlatform)}` }}
        </button>
      </div>
      <ul v-if="connections.length" class="list">
        <li v-for="c in connections" :key="c.id" class="list-item">
          <strong>{{ platformLabel(c.platform) }}</strong>
          <span class="app-badge">{{ statusConnLabel(c.status) }}</span>
        </li>
      </ul>
      <p v-else class="app-meta">还没有连接，先选一个平台创建工作区</p>
    </section>

    <section class="app-panel block">
      <h2 class="sec-title">任务</h2>
      <div class="pair">
        <div class="row inline">
          <label class="app-label" for="conn-select">连接</label>
          <select id="conn-select" v-model="selectedConn" class="app-select grow" :disabled="!connections.length">
            <option value="">请选择</option>
            <option v-for="c in connections" :key="c.id" :value="c.id">
              {{ platformLabel(c.platform) }} · {{ statusConnLabel(c.status) }}
            </option>
          </select>
        </div>
        <div class="row inline">
          <label class="app-label" for="action-select">动作</label>
          <select id="action-select" v-model="action" class="app-select grow">
            <option value="SYNC_JOBS">导入岗位（粘贴 JD）</option>
            <option value="DRAFT_GREET">复制打招呼话术</option>
            <option value="FILL_REPLY">复制回复话术</option>
            <option value="MARK_APPLIED">标记已投递（写入看板）</option>
            <option value="UPDATE_APP_STATUS">推进投递状态</option>
            <option value="IMPORT_CHAT">导入会话（粘贴聊天）</option>
            <option value="SUGGEST_REPLY">AI 推荐回复并复制</option>
          </select>
        </div>
      </div>
      <template v-if="action === 'SYNC_JOBS'">
        <div class="pair">
          <div class="row inline">
            <label class="app-label" for="job-title">岗位名</label>
            <input id="job-title" v-model="jobTitle" class="app-input grow" placeholder="可选，如 Java 后端" />
          </div>
          <div class="row inline">
            <label class="app-label" for="job-company">公司</label>
            <input id="job-company" v-model="jobCompany" class="app-input grow" placeholder="可选" />
          </div>
        </div>
        <div class="row stack">
          <label class="app-label" for="job-jd">JD 原文</label>
          <textarea
            id="job-jd"
            v-model="jobJd"
            class="app-input"
            rows="4"
            required
            placeholder="从招聘 App 复制 JD 粘贴到这里"
          />
        </div>
      </template>
      <template v-else-if="action === 'DRAFT_GREET' || action === 'FILL_REPLY'">
        <div class="row stack">
          <label class="app-label" for="draft-text">话术内容</label>
          <textarea
            id="draft-text"
            v-model="draftText"
            class="app-input"
            rows="3"
            required
            placeholder="粘贴或编写要发到招聘 App 的话术，确认后自动复制"
          />
        </div>
      </template>
      <template v-else-if="action === 'MARK_APPLIED'">
        <div class="pair">
          <div class="row inline">
            <label class="app-label" for="apply-job">岗位</label>
            <select id="apply-job" v-model="applyJobId" class="app-select grow" required>
              <option value="">请选择</option>
              <option v-for="j in jobs" :key="j.id" :value="j.id">
                {{ j.title || '未命名' }}{{ j.companyName ? ` · ${j.companyName}` : '' }}
              </option>
            </select>
          </div>
          <div class="row inline">
            <label class="app-label" for="apply-resume">简历</label>
            <select id="apply-resume" v-model="applyResumeId" class="app-select grow" required>
              <option value="">请选择</option>
              <option v-for="r in resumes" :key="r.id" :value="r.id">
                {{ r.name || r.fileName || r.id }}
              </option>
            </select>
          </div>
        </div>
        <div class="row inline">
          <label class="app-label" for="apply-note">备注</label>
          <input id="apply-note" v-model="applyNote" class="app-input grow" placeholder="可选，如：已在 App 投递" />
        </div>
        <p v-if="!jobs.length || !resumes.length" class="app-meta">
          需要先有岗位和简历，才能标记投递。
        </p>
      </template>
      <template v-else-if="action === 'UPDATE_APP_STATUS'">
        <div class="pair">
          <div class="row inline">
            <label class="app-label" for="status-app">投递</label>
            <select id="status-app" v-model="statusAppId" class="app-select grow" required>
              <option value="">请选择</option>
              <option v-for="a in applications" :key="a.id" :value="a.id">
                {{ a.job?.title || '未知岗位' }}{{ a.job?.companyName ? ` · ${a.job.companyName}` : '' }}
                （{{ statusLabel(a.status) }}）
              </option>
            </select>
          </div>
          <div class="row inline">
            <label class="app-label" for="status-target">状态</label>
            <select id="status-target" v-model="targetStatus" class="app-select grow" required>
              <option value="">请选择</option>
              <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>
        <div class="row inline">
          <label class="app-label" for="status-note">备注</label>
          <input
            id="status-note"
            v-model="statusNote"
            class="app-input grow"
            placeholder="可选，如：HR 约了周五一面"
          />
        </div>
        <p v-if="!applications.length" class="app-meta">请先标记已投递，再推进状态。</p>
      </template>
      <template v-else-if="action === 'IMPORT_CHAT'">
        <div class="pair">
          <div class="row inline">
            <label class="app-label" for="chat-hr">HR</label>
            <input id="chat-hr" v-model="chatHrName" class="app-input grow" placeholder="可选称呼" />
          </div>
          <div class="row inline">
            <label class="app-label" for="chat-job">岗位</label>
            <select id="chat-job" v-model="chatJobId" class="app-select grow">
              <option value="">不关联</option>
              <option v-for="j in jobs" :key="j.id" :value="j.id">
                {{ j.title || '未命名' }}{{ j.companyName ? ` · ${j.companyName}` : '' }}
              </option>
            </select>
          </div>
        </div>
        <div class="row stack">
          <label class="app-label" for="chat-text">聊天原文</label>
          <textarea
            id="chat-text"
            v-model="chatText"
            class="app-input"
            rows="4"
            required
            placeholder="每行一条，可写 HR: … / 我: …；无前缀默认当作 HR"
          />
        </div>
      </template>
      <template v-else-if="action === 'SUGGEST_REPLY'">
        <div class="row inline">
          <label class="app-label" for="suggest-conv">会话</label>
          <select id="suggest-conv" v-model="suggestConvId" class="app-select grow" required>
            <option value="">请选择</option>
            <option v-for="c in conversations" :key="c.id" :value="c.id">
              {{ c.hrName || 'HR' }}{{ c.job?.title ? ` · ${c.job.title}` : '' }}
            </option>
          </select>
        </div>
        <p v-if="!conversations.length" class="app-meta">请先导入或创建会话。</p>
      </template>
      <div class="actions">
        <button
          type="button"
          class="app-btn"
          :disabled="
            busy === 'task' ||
            !selectedConn ||
            (action === 'SYNC_JOBS' && !jobJd.trim()) ||
            ((action === 'DRAFT_GREET' || action === 'FILL_REPLY') && !draftText.trim()) ||
            (action === 'MARK_APPLIED' && (!applyJobId || !applyResumeId)) ||
            (action === 'UPDATE_APP_STATUS' && (!statusAppId || !targetStatus)) ||
            (action === 'IMPORT_CHAT' && !chatText.trim()) ||
            (action === 'SUGGEST_REPLY' && !suggestConvId)
          "
          @click="createTask"
        >
          {{ busy === 'task' ? '创建中…' : '创建待确认任务' }}
        </button>
      </div>

      <ul v-if="tasks.length" class="list">
        <li v-for="t in tasks" :key="t.id" class="list-item task">
          <div>
            <strong>{{ t.action }}</strong>
            <span class="app-badge">{{ t.status }}</span>
          </div>
          <p v-if="t.request?.hint" class="app-meta">{{ t.request.hint }}</p>
          <p v-if="t.request?.suggestedPreview" class="app-meta">预览：{{ t.request.suggestedPreview }}</p>
          <p v-if="t.result?.message" class="app-meta">{{ t.result.message }}</p>
          <NuxtLink
            v-if="t.result?.jobId && t.action !== 'MARK_APPLIED'"
            class="app-btn app-btn-ghost"
            :to="`/jobs/${t.result.jobId}`"
          >
            查看已导入岗位
          </NuxtLink>
          <NuxtLink
            v-if="t.result?.applicationId"
            class="app-btn app-btn-ghost"
            to="/applications"
          >
            查看投递看板
          </NuxtLink>
          <NuxtLink
            v-if="t.result?.conversationId"
            class="app-btn app-btn-ghost"
            :to="`/conversations/${t.result.conversationId}`"
          >
            查看已导入会话
          </NuxtLink>
          <button
            v-if="t.status === 'NEED_CONFIRM' || t.status === 'PENDING'"
            type="button"
            class="app-btn app-btn-ghost"
            :disabled="busy === t.id"
            @click="confirmTask(t.id)"
          >
            {{ busy === t.id ? '确认中…' : '确认执行' }}
          </button>
        </li>
      </ul>
      <p v-else class="app-meta">还没有任务</p>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: 'auth' })

type Conn = { id: string; platform?: string; status?: string }
type Task = {
  id: string
  action?: string
  status?: string
  request?: { hint?: string; suggestedPreview?: string }
  result?: {
    message?: string
    jobId?: string
    clipboardText?: string
    applicationId?: string
    conversationId?: string
  }
}
type JobOpt = { id: string; title?: string; companyName?: string }
type ResumeOpt = { id: string; name?: string; fileName?: string }
type ConvOpt = { id: string; hrName?: string; job?: { title?: string } }
type AppOpt = {
  id: string
  status?: string
  job?: { title?: string; companyName?: string } | null
}

const { apiFetch } = useApi()
const connections = ref<Conn[]>([])
const tasks = ref<Task[]>([])
const jobs = ref<JobOpt[]>([])
const resumes = ref<ResumeOpt[]>([])
const conversations = ref<ConvOpt[]>([])
const applications = ref<AppOpt[]>([])
const selectedConn = ref('')
const newPlatform = ref('BOSS')
const action = ref('SYNC_JOBS')

const platformOptions = [
  { value: 'BOSS', label: 'BOSS直聘' },
  { value: 'LIEPIN', label: '猎聘' },
]

const platformLabel = (code?: string) => {
  const c = (code || '').toUpperCase()
  return platformOptions.find((p) => p.value === c)?.label || code || '未知平台'
}

const statusConnLabel = (status?: string) => {
  if (status === 'CONNECTED') return '已连接'
  if (status === 'DISCONNECTED') return '已断开'
  return status || '未知'
}
const jobTitle = ref('')
const jobCompany = ref('')
const jobJd = ref('')
const draftText = ref('')
const applyJobId = ref('')
const applyResumeId = ref('')
const applyNote = ref('')
const statusAppId = ref('')
const targetStatus = ref('')
const statusNote = ref('')
const chatHrName = ref('')
const chatJobId = ref('')
const chatText = ref('')
const suggestConvId = ref('')
const busy = ref('')
const error = ref('')
const ok = ref('')

const statusOptions = [
  { value: 'SUBMITTED', label: '已投递' },
  { value: 'VIEWED', label: '已查看' },
  { value: 'REPLIED', label: '有回复' },
  { value: 'INTERVIEWING', label: '面试中' },
  { value: 'OFFERED', label: 'Offer' },
  { value: 'REJECTED', label: '已拒绝' },
  { value: 'WITHDRAWN', label: '已撤回' },
]

const statusLabel = (status?: string) =>
  statusOptions.find((o) => o.value === status)?.label || status || '未知'

const load = async () => {
  const [c, t, j, r, conv, apps] = await Promise.all([
    apiFetch<{ items?: Conn[] }>('/api/v1/platforms/connections'),
    apiFetch<{ items?: Task[] }>('/api/v1/platforms/tasks'),
    apiFetch<{ items?: JobOpt[] }>('/api/v1/jobs'),
    apiFetch<{ items?: ResumeOpt[] }>('/api/v1/resumes'),
    apiFetch<{ items?: ConvOpt[] }>('/api/v1/conversations'),
    apiFetch<{ items?: AppOpt[] }>('/api/v1/applications'),
  ])
  connections.value = c?.items || []
  tasks.value = t?.items || []
  jobs.value = j?.items || []
  resumes.value = r?.items || []
  conversations.value = conv?.items || []
  applications.value = apps?.items || []
  if (!selectedConn.value && connections.value[0]) {
    selectedConn.value = connections.value[0].id
  }
  if (!applyJobId.value && jobs.value[0]) applyJobId.value = jobs.value[0].id
  if (!applyResumeId.value && resumes.value[0]) applyResumeId.value = resumes.value[0].id
  if (!suggestConvId.value && conversations.value[0]) suggestConvId.value = conversations.value[0].id
  if (!statusAppId.value && applications.value[0]) statusAppId.value = applications.value[0].id
}

onMounted(async () => {
  try {
    await load()
  } catch (e: any) {
    error.value = e.message || '加载失败'
  }
})

const createConnection = async () => {
  busy.value = 'conn'
  error.value = ''
  ok.value = ''
  try {
    const data = await apiFetch<Conn>('/api/v1/platforms/connections', {
      method: 'POST',
      body: { platform: newPlatform.value },
    })
    ok.value = `${platformLabel(newPlatform.value)} 工作区已就绪`
    await load()
    if (data?.id) selectedConn.value = data.id
  } catch (e: any) {
    error.value = e.message || '连接失败'
  } finally {
    busy.value = ''
  }
}

const createTask = async () => {
  if (!selectedConn.value) return
  busy.value = 'task'
  error.value = ''
  ok.value = ''
  try {
    const body: Record<string, string> = {
      connectionId: selectedConn.value,
      action: action.value,
      mode: 'SEMI_AUTO',
    }
    if (action.value === 'SYNC_JOBS') {
      body.rawDescription = jobJd.value.trim()
      if (jobTitle.value.trim()) body.title = jobTitle.value.trim()
      if (jobCompany.value.trim()) body.companyName = jobCompany.value.trim()
    }
    if (action.value === 'DRAFT_GREET' || action.value === 'FILL_REPLY') {
      body.draftText = draftText.value.trim()
    }
    if (action.value === 'MARK_APPLIED') {
      body.jobId = applyJobId.value
      body.resumeId = applyResumeId.value
      if (applyNote.value.trim()) body.applyNote = applyNote.value.trim()
    }
    if (action.value === 'UPDATE_APP_STATUS') {
      body.applicationId = statusAppId.value
      body.targetStatus = targetStatus.value
      if (statusNote.value.trim()) body.applyNote = statusNote.value.trim()
    }
    if (action.value === 'IMPORT_CHAT') {
      body.chatText = chatText.value.trim()
      if (chatHrName.value.trim()) body.hrName = chatHrName.value.trim()
      if (chatJobId.value) body.jobId = chatJobId.value
    }
    if (action.value === 'SUGGEST_REPLY') {
      body.conversationId = suggestConvId.value
    }
    await apiFetch('/api/v1/platforms/tasks', {
      method: 'POST',
      body,
    })
    ok.value =
      action.value === 'SUGGEST_REPLY' ? '已生成推荐，确认后会记入会话并复制' : '任务已创建，请确认'
    if (action.value === 'SYNC_JOBS') jobJd.value = ''
    if (action.value === 'DRAFT_GREET' || action.value === 'FILL_REPLY') draftText.value = ''
    if (action.value === 'MARK_APPLIED') applyNote.value = ''
    if (action.value === 'UPDATE_APP_STATUS') {
      targetStatus.value = ''
      statusNote.value = ''
    }
    if (action.value === 'IMPORT_CHAT') chatText.value = ''
    await load()
  } catch (e: any) {
    error.value = e.message || '创建任务失败'
  } finally {
    busy.value = ''
  }
}

const confirmTask = async (id: string) => {
  busy.value = id
  error.value = ''
  ok.value = ''
  try {
    const data = await apiFetch<{
      result?: { message?: string; clipboardText?: string; jobId?: string }
    }>(`/api/v1/platforms/tasks/${id}/confirm`, { method: 'POST' })
    const clip = data?.result?.clipboardText?.trim()
    if (clip && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(clip)
        ok.value = '已复制到剪贴板，可粘贴到招聘 App'
      } catch {
        ok.value = data?.result?.message || '任务已完成（复制失败，请手动复制）'
      }
    } else {
      ok.value = data?.result?.message || '任务已完成'
    }
    await load()
  } catch (e: any) {
    error.value = e.message || '确认失败'
  } finally {
    busy.value = ''
  }
}
</script>

<style scoped>
.risk {
  margin-bottom: 0.65rem;
}
.block {
  margin-bottom: 0.65rem;
}
.sec-title {
  margin: 0 0 0.45rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ink-dai);
}
.row {
  margin: 0;
}
.row.inline {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}
.row.inline .app-label {
  margin: 0;
  flex: 0 0 2.75rem;
  text-align: right;
  white-space: nowrap;
}
.row.stack {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.45rem;
}
.row.stack .app-label {
  margin: 0;
}
.grow {
  flex: 1 1 auto;
  min-width: 0;
  width: auto;
  margin: 0;
}
.shrink {
  flex: 0 0 auto;
  white-space: nowrap;
}
.conn-bar {
  margin-bottom: 0.35rem;
}
.pair {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.45rem;
  margin-bottom: 0.45rem;
}
@media (min-width: 720px) {
  .pair {
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem 0.75rem;
  }
}
.actions {
  margin-top: 0.55rem;
}
.list {
  list-style: none;
  margin: 0.5rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.list-item {
  padding: 0.4rem 0.6rem;
  border-radius: 0.4rem;
  border: 1px solid color-mix(in srgb, var(--ink-dai) 12%, transparent);
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
  font-size: 0.8125rem;
}
.list-item.task {
  flex-direction: column;
  align-items: flex-start;
}
</style>
