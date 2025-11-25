'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns'
import { ja } from 'date-fns/locale'
import { ScheduleModal } from './ScheduleModal'

interface Schedule {
  id: number
  title: string
  description: string | null
  startTime: string
  endTime: string
  color: string
}

type ViewMode = 'month' | 'week'

export function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null)

  const fetchSchedules = useCallback(async () => {
    try {
      let startDate: Date
      let endDate: Date

      if (viewMode === 'month') {
        const monthStart = startOfMonth(currentDate)
        const monthEnd = endOfMonth(currentDate)
        startDate = startOfWeek(monthStart, { weekStartsOn: 0 })
        endDate = endOfWeek(monthEnd, { weekStartsOn: 0 })
      } else {
        startDate = startOfWeek(currentDate, { weekStartsOn: 0 })
        endDate = endOfWeek(currentDate, { weekStartsOn: 0 })
      }

      const response = await fetch(
        `/api/schedules?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      )

      if (response.ok) {
        const data = await response.json()
        setSchedules(data)
      }
    } catch (error) {
      console.error('Failed to fetch schedules:', error)
    } finally {
      setLoading(false)
    }
  }, [currentDate, viewMode])

  useEffect(() => {
    fetchSchedules()
  }, [fetchSchedules])

  const navigatePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(subMonths(currentDate, 1))
    } else {
      setCurrentDate(subWeeks(currentDate, 1))
    }
  }

  const navigateNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, 1))
    } else {
      setCurrentDate(addWeeks(currentDate, 1))
    }
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const handleDayClick = (date: Date) => {
    setSelectedDate(date)
    setSelectedSchedule(null)
    setModalOpen(true)
  }

  const handleScheduleClick = (e: React.MouseEvent, schedule: Schedule) => {
    e.stopPropagation()
    setSelectedSchedule(schedule)
    setSelectedDate(parseISO(schedule.startTime))
    setModalOpen(true)
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setSelectedSchedule(null)
    setSelectedDate(null)
  }

  const handleScheduleSaved = () => {
    fetchSchedules()
    handleModalClose()
  }

  const getSchedulesForDay = (date: Date) => {
    return schedules.filter((schedule) =>
      isSameDay(parseISO(schedule.startTime), date)
    )
  }

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 })
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 })

    const days = []
    let day = startDate

    while (day <= endDate) {
      days.push(day)
      day = addDays(day, 1)
    }

    return (
      <div className="calendar-grid">
        <div className="calendar-weekdays">
          {['日', '月', '火', '水', '木', '金', '土'].map((weekday) => (
            <div key={weekday} className="weekday">
              {weekday}
            </div>
          ))}
        </div>
        <div className="calendar-days">
          {days.map((dayItem, index) => {
            const daySchedules = getSchedulesForDay(dayItem)
            const isToday = isSameDay(dayItem, new Date())
            const isCurrentMonth = isSameMonth(dayItem, currentDate)

            return (
              <div
                key={index}
                className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${
                  isToday ? 'today' : ''
                }`}
                onClick={() => handleDayClick(dayItem)}
              >
                <div className="day-number">{format(dayItem, 'd')}</div>
                {daySchedules.slice(0, 3).map((schedule) => (
                  <div
                    key={schedule.id}
                    className="schedule-item"
                    style={{ backgroundColor: schedule.color }}
                    onClick={(e) => handleScheduleClick(e, schedule)}
                    title={schedule.title}
                  >
                    {schedule.title}
                  </div>
                ))}
                {daySchedules.length > 3 && (
                  <div className="schedule-item" style={{ backgroundColor: '#64748b' }}>
                    +{daySchedules.length - 3} 件
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 })
    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
    const hours = Array.from({ length: 24 }, (_, i) => i)

    const getSchedulePosition = (schedule: Schedule) => {
      const start = parseISO(schedule.startTime)
      const end = parseISO(schedule.endTime)
      const startHour = start.getHours() + start.getMinutes() / 60
      const endHour = end.getHours() + end.getMinutes() / 60
      const duration = endHour - startHour

      return {
        top: `${startHour * 60}px`,
        height: `${Math.max(duration * 60, 20)}px`,
      }
    }

    return (
      <div className="week-grid">
        <div className="week-header">
          <div className="week-header-cell"></div>
          {days.map((day, index) => {
            const isToday = isSameDay(day, new Date())
            return (
              <div key={index} className={`week-header-cell ${isToday ? 'today' : ''}`}>
                <div className="week-day-name">{format(day, 'EEE', { locale: ja })}</div>
                <div className="week-day-number">{format(day, 'd')}</div>
              </div>
            )
          })}
        </div>

        <div className="time-column">
          {hours.map((hour) => (
            <div key={hour} className="time-slot">
              {hour.toString().padStart(2, '0')}:00
            </div>
          ))}
        </div>

        {days.map((day, dayIndex) => {
          const daySchedules = getSchedulesForDay(day)
          return (
            <div key={dayIndex} className="day-column">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="hour-slot"
                  onClick={() => {
                    const clickedDate = new Date(day)
                    clickedDate.setHours(hour, 0, 0, 0)
                    handleDayClick(clickedDate)
                  }}
                />
              ))}
              {daySchedules.map((schedule) => {
                const position = getSchedulePosition(schedule)
                return (
                  <div
                    key={schedule.id}
                    className="week-schedule-item"
                    style={{
                      ...position,
                      backgroundColor: schedule.color,
                    }}
                    onClick={(e) => handleScheduleClick(e, schedule)}
                    title={`${schedule.title}\n${format(
                      parseISO(schedule.startTime),
                      'HH:mm'
                    )} - ${format(parseISO(schedule.endTime), 'HH:mm')}`}
                  >
                    <div style={{ fontWeight: 500 }}>{schedule.title}</div>
                    <div style={{ opacity: 0.8 }}>
                      {format(parseISO(schedule.startTime), 'HH:mm')}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    )
  }

  const getTitle = () => {
    if (viewMode === 'month') {
      return format(currentDate, 'yyyy年 M月', { locale: ja })
    } else {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 })
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 })
      return `${format(weekStart, 'M月d日', { locale: ja })} - ${format(
        weekEnd,
        'M月d日',
        { locale: ja }
      )}`
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <div className="calendar-nav">
          <button className="btn btn-secondary btn-sm" onClick={navigatePrev}>
            ◀
          </button>
          <button className="btn btn-secondary btn-sm" onClick={goToToday}>
            今日
          </button>
          <button className="btn btn-secondary btn-sm" onClick={navigateNext}>
            ▶
          </button>
        </div>

        <h2 className="calendar-title">{getTitle()}</h2>

        <div className="view-toggle">
          <button
            className={viewMode === 'month' ? 'active' : ''}
            onClick={() => setViewMode('month')}
          >
            月
          </button>
          <button
            className={viewMode === 'week' ? 'active' : ''}
            onClick={() => setViewMode('week')}
          >
            週
          </button>
        </div>
      </div>

      {viewMode === 'month' ? renderMonthView() : renderWeekView()}

      {modalOpen && (
        <ScheduleModal
          date={selectedDate}
          schedule={selectedSchedule}
          onClose={handleModalClose}
          onSaved={handleScheduleSaved}
        />
      )}
    </div>
  )
}


