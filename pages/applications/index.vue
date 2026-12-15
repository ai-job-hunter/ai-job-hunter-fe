<template>
  <div>
    <header class="app-page-head">
      <h1 class="app-page-title">投递看板</h1>
      <p class="app-page-desc">卡片只留摘要；点「更多」看时间线与备注</p>
    </header>

    <div v-if="error" class="app-alert app-alert-error" role="alert">{{ error }}</div>
    <div v-else-if="!columns" class="app-page-desc">加载中…</div>
    <div v-else class="kanban">
      <section v-for="col in columns" :key="col.status" class="kanban-col">
        <header class="kanban-head">
          <h2>{{ col.title }}</h2>
          <span class="app-badge">{{ col.count }}</span>
        </header>
        <ul class="kanban-list">
          <li v-for="item in col.items" :key="item.id" class="kanban-card">
            <p class="kanban-title">{{ item.job?.title || '未知岗位' }}</p>
            <p class="kanban-meta">
              {{ item.job?.companyName || '未知公司' }}
              <template v-if="item.job?.city"> · {{ item.job.city }}</template>
            </p>
            <p class="kanban-meta kanban-meta-clip">
              <template v-if="item.resume">简历 {{ item.resume.name }}</template>
              <template v-if="item.matchScore != null">
                <template v-if="item.resume"> · </template>
                匹配 {{ item.matchScore }}
              </template>
              <template v-if="!item.resume && item.matchScore == null">—</template>
            </p>
            <p class="kanban-snip">{{ cardSnippet(item) }}</p>
            <div class="kanban-card-actions">
              <select
                class="app-select kanban-status"
                :value="item.status"
                :disabled="busyId === item.id"
                :aria-label="`${item.job?.title || '岗位'}状态`"
                @change="onStatus(item.id, ($event.target as HTMLSelectElement).value)"
              >
                <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <button type="button" class="app-btn app-btn-ghost kanban-more" @click="openDetail(item)">
                更多
              </button>
            </div>
          </li>
          <li v-if="!col.items?.length" class="kanban-empty">空</li>
        </ul>
      </section>
    </div>

    <Teleport to="body">
      <div
        v-if="detail"
        class="app-modal-backdrop"
        role="presentation"
        @click.self="closeDetail"
      >
        <div
          class="app-modal kanban-detail"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kanban-detail-title"
          @keydown.escape.prevent="closeDetail"
        >
          <div class="app-panel-bar">
            <h2 id="kanban-detail-title" class="app-panel-title">
              {{ detail.job?.title || '未知岗位' }}
            </h2>
            <button type="button" class="app-btn app-btn-ghost" @click="closeDetail">关闭</button>
          </div>

          <p class="app-meta" style="margin: 0">
            {{ detail.job?.companyName || '未知公司' }}
            <template v-if="detail.job?.city"> · {{ detail.job.city }}</template>
            <template v-if="detail.resume"> · 简历 {{ detail.resume.name }}</template>
            <template v-if="detail.matchScore != null"> · 匹配 {{ detail.matchScore }}</template>
          </p>

          <div class="app-field" style="margin-top: 0.65rem">
            <label class="app-label" for="kanban-detail-status">推进状态</label>
            <select
              id="kanban-detail-status"
              class="app-select"
              :value="detail.status"
              :disabled="busyId === detail.id"
              @change="onStatus(detail.id, ($event.target as HTMLSelectElement).value)"
            >
              <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <div class="detail-block">
            <h3 class="detail-sub">时间线</h3>
            <div v-if="detail.timeline?.length" class="timeline">
              <p
                v-for="ev in detail.timeline"
                :key="ev.id || `${ev.eventType}-${ev.occurredAt}`"
                class="timeline-row"
              >
                <span class="timeline-title">{{ ev.title || ev.eventType }}</span>
                <span v-if="ev.description" class="timeline-desc">{{ ev.description }}</span>
                <span v-if="ev.occurredAt" class="timeline-when">{{ formatWhen(ev.occurredAt) }}</span>
              </p>
            </div>
            <p v-else-if="detail.applyNote" class="app-meta" style="margin: 0">
              备注：{{ detail.applyNote }}
            </p>
            <p v-else class="app-meta" style="margin: 0">还没有时间线记录。</p>
          </div>

          <div class="detail-block">
            <div class="app-field-stack">
              <label class="app-label" for="kanban-detail-note">添加备注</label>
              <textarea
                id="kanban-detail-note"
                v-model="draftNotes[detail.id]"
                class="app-input note-box"
                rows="3"
                maxlength="2000"
                placeholder="例如：一面约周五下午"
                :disabled="busyId === detail.id"
              />
            </div>
            <button
              type="button"
              class="app-btn"
              style="margin-top: 0.45rem"
              :disabled="busyId === detail.id || !(draftNotes[detail.id] || '').trim()"
              @click="onAddNote(detail.id)"
            >
              保存备注
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: 'auth' })

type TimelineEvent = {
  id?: string
  eventType?: string
  title?: string
  description?: string | null
  occurredAt?: string
}

type AppItem = {
  id: string
  status?: string
  matchScore?: number | null
  applyNote?: string | null
  timeline?: TimelineEvent[]
  job?: { title?: string; companyName?: string; city?: string } | null
  resume?: { name?: string } | null
}

type Column = {
  status: string
  title: string
  count: number
  items: AppItem[]
}

const { apiFetch } = useApi()
const columns = ref<Column[] | null>(null)
const error = ref('')
const busyId = ref('')
const draftNotes = reactive<Record<string, string>>({})
const detailId = ref('')

const statusOptions = [
  { value: 'SUBMITTED', label: '已投递' },
  { value: 'VIEWED', label: '已查看' },
  { value: 'REPLIED', label: '有回复' },
  { value: 'INTERVIEWING', label: '面试中' },
  { value: 'OFFERED', label: 'Offer' },
  { value: 'REJECTED', label: '已拒绝' },
  { value: 'WITHDRAWN', label: '已撤回' },
]

const detail = computed(() => {
  if (!detailId.value || !columns.value) return null
  for (const col of columns.value) {
    const found = col.items?.find((i) => i.id === detailId.value)
    if (found) return found
  }
  return null
})

const cardSnippet = (item: AppItem) => {
  const last = item.timeline?.length ? item.timeline[item.timeline.length - 1] : null
  if (last) {
    const t = last.title || last.eventType || '动态'
    const d = last.description ? ` · ${last.description}` : ''
    return `${t}${d}`
  }
  if (item.applyNote) return item.applyNote
  return '暂无动态'
}

const formatWhen = (iso?: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const openDetail = (item: AppItem) => {
  detailId.value = item.id
}

const closeDetail = () => {
  detailId.value = ''
}

const load = async () => {
  const data = await apiFetch<{ columns?: Column[] }>('/api/v1/applications/kanban')
  columns.value = data?.columns || []
}

onMounted(async () => {
  try {
    await load()
  } catch (e: any) {
    error.value = e.message || '加载失败'
  }
})

const onStatus = async (id: string, status: string) => {
  busyId.value = id
  error.value = ''
  try {
    const note = (draftNotes[id] || '').trim()
    await apiFetch(`/api/v1/applications/${id}/status`, {
      method: 'PUT',
      body: note ? { status, note } : { status },
    })
    if (note) draftNotes[id] = ''
    await load()
  } catch (e: any) {
    error.value = e.message || '更新失败'
  } finally {
    busyId.value = ''
  }
}

const onAddNote = async (id: string) => {
  const note = (draftNotes[id] || '').trim()
  if (!note) return
  busyId.value = id
  error.value = ''
  try {
    await apiFetch(`/api/v1/applications/${id}/notes`, {
      method: 'POST',
      body: { note },
    })
    draftNotes[id] = ''
    await load()
  } catch (e: any) {
    error.value = e.message || '备注失败'
  } finally {
    busyId.value = ''
  }
}
</script>

<style scoped>
.kanban {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(15.5rem, 1fr);
  gap: 0.65rem;
  align-items: stretch;
  overflow-x: auto;
  padding-bottom: 0.25rem;
}

@media (min-width: 1100px) {
  .kanban {
    grid-auto-flow: dense;
    grid-template-columns: repeat(auto-fill, minmax(15.5rem, 1fr));
  }
}

.kanban-col {
  display: flex;
  flex-direction: column;
  min-height: 14rem;
  max-height: min(70vh, 36rem);
  background: color-mix(in srgb, var(--ink-paper) 92%, var(--ink-dai));
  border-radius: 0.55rem;
  padding: 0.55rem 0.6rem;
  border: 1px solid color-mix(in srgb, var(--ink-dai) 8%, transparent);
}

.kanban-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
  flex: 0 0 auto;
}

.kanban-head h2 {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ink-dai);
}

.kanban-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  overflow: auto;
  min-height: 0;
  flex: 1 1 auto;
}

.kanban-card {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-height: 7.25rem;
  background: var(--ink-paper, #fff);
  border-radius: 0.4rem;
  padding: 0.5rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--ink-dai) 10%, transparent);
}

.kanban-title {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ink-dai);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.kanban-meta {
  margin: 0;
  font-size: 0.72rem;
  color: var(--ink-mist);
  line-height: 1.35;
}

.kanban-meta-clip {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kanban-snip {
  margin: 0.1rem 0 0;
  font-size: 0.72rem;
  line-height: 1.35;
  color: var(--ink-dai);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 1.9rem;
  flex: 1 1 auto;
}

.kanban-card-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.25rem;
}

.kanban-status {
  flex: 1 1 auto;
  min-width: 0;
  width: auto;
  margin: 0;
  font-size: 0.75rem;
  padding: 0.28rem 0.4rem;
}

.kanban-more {
  flex: 0 0 auto;
  padding: 0.28rem 0.55rem;
}

.kanban-empty {
  font-size: 0.75rem;
  color: var(--ink-mist);
  padding: 0.75rem 0.25rem;
  text-align: center;
}

.kanban-detail {
  width: min(28rem, 100%);
}

.detail-block {
  margin-top: 0.75rem;
}

.detail-sub {
  margin: 0 0 0.35rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ink-mist);
}

.timeline {
  margin: 0;
  padding: 0.4rem 0.5rem;
  border-radius: 0.4rem;
  background: color-mix(in srgb, var(--ink-dai) 6%, transparent);
  max-height: 14rem;
  overflow: auto;
}

.timeline-row {
  margin: 0 0 0.4rem;
  font-size: 0.78rem;
  color: var(--ink-dai);
  line-height: 1.4;
}

.timeline-row:last-child {
  margin-bottom: 0;
}

.timeline-title {
  font-weight: 600;
}

.timeline-desc {
  display: block;
  color: var(--ink-mist);
  margin-top: 0.1rem;
}

.timeline-when {
  display: block;
  margin-top: 0.1rem;
  font-size: 0.7rem;
  color: var(--ink-mist);
}

.note-box {
  resize: vertical;
  min-height: 4rem;
  font-family: inherit;
}
</style>
