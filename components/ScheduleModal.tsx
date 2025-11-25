'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'

interface Schedule {
  id: number
  title: string
  description: string | null
  startTime: string
  endTime: string
  color: string
}

interface ScheduleModalProps {
  date: Date | null
  schedule: Schedule | null
  onClose: () => void
  onSaved: () => void
}

const COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#22c55e', // green
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
]

export function ScheduleModal({ date, schedule, onClose, onSaved }: ScheduleModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (schedule) {
      setTitle(schedule.title)
      setDescription(schedule.description || '')
      setStartTime(format(new Date(schedule.startTime), "yyyy-MM-dd'T'HH:mm"))
      setEndTime(format(new Date(schedule.endTime), "yyyy-MM-dd'T'HH:mm"))
      setColor(schedule.color)
    } else if (date) {
      const defaultStart = new Date(date)
      if (defaultStart.getHours() === 0 && defaultStart.getMinutes() === 0) {
        defaultStart.setHours(9, 0, 0, 0)
      }
      const defaultEnd = new Date(defaultStart)
      defaultEnd.setHours(defaultEnd.getHours() + 1)

      setStartTime(format(defaultStart, "yyyy-MM-dd'T'HH:mm"))
      setEndTime(format(defaultEnd, "yyyy-MM-dd'T'HH:mm"))
    }
  }, [schedule, date])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('タイトルを入力してください')
      return
    }

    if (new Date(startTime) >= new Date(endTime)) {
      setError('終了時間は開始時間より後に設定してください')
      return
    }

    setLoading(true)

    try {
      const url = schedule ? `/api/schedules/${schedule.id}` : '/api/schedules'
      const method = schedule ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description: description || null,
          startTime,
          endTime,
          color,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || 'エラーが発生しました')
        return
      }

      onSaved()
    } catch {
      setError('保存に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!schedule) return

    if (!window.confirm('このスケジュールを削除してもよろしいですか？')) {
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/schedules/${schedule.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || '削除に失敗しました')
        return
      }

      onSaved()
    } catch {
      setError('削除に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {schedule ? 'スケジュール編集' : '新規スケジュール'}
          </h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="title">
                タイトル
              </label>
              <input
                id="title"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="会議、打ち合わせなど"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">
                詳細（任意）
              </label>
              <textarea
                id="description"
                className="form-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="詳細な説明を入力..."
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="startTime">
                開始日時
              </label>
              <input
                id="startTime"
                type="datetime-local"
                className="form-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="endTime">
                終了日時
              </label>
              <input
                id="endTime"
                type="datetime-local"
                className="form-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">カラー</label>
              <div className="color-options">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-option ${color === c ? 'selected' : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            {schedule && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={loading}
              >
                削除
              </button>
            )}
            <div style={{ flex: 1 }} />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              キャンセル
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}


