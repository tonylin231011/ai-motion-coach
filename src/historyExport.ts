import type { Session } from './history'
import { normalizeHistory, mergeHistory, saveSession } from './history'

export function importHistoryExport(text: string) {
  const data = JSON.parse(text)
  if (data?.format !== 'ai-motion-coach-history' || data.schemaVersion !== 1 || !Array.isArray(data.sessions))
    throw Error('请选择动作教练导出的 JSON 记录文件')
  const sessions = normalizeHistory(data.sessions)
  if (sessions.length !== data.sessions.length) throw Error('文件中有无效记录，导入已取消')
  const merged = mergeHistory(sessions)
  // Notify the existing sync worker once, using the original stable record ID.
  if (merged.length) saveSession(merged[0])
  return merged
}

function localDate(timestamp: number) {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function buildHistoryExport(sessions: Session[], exportedAt = new Date()) {
  return {
    format: 'ai-motion-coach-history' as const,
    schemaVersion: 1 as const,
    exportedAt: exportedAt.toISOString(),
    sessions: sessions.map(session => ({ ...session, localDate: localDate(session.endedAt) }))
  }
}

export function downloadHistoryExport(sessions: Session[]) {
  const payload = buildHistoryExport(sessions)
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `ai-motion-coach-${localDate(Date.now())}.json`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
