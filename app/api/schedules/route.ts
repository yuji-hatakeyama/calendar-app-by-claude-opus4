import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const schedules = await prisma.schedule.findMany({
      where: {
        userId: parseInt(session.user.id),
        ...(startDate && endDate
          ? {
              startTime: {
                gte: new Date(startDate),
                lte: new Date(endDate),
              },
            }
          : {}),
      },
      orderBy: { startTime: 'asc' },
    })

    return NextResponse.json(schedules)
  } catch (error) {
    console.error('Get schedules error:', error)
    return NextResponse.json(
      { error: 'スケジュールの取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
    }

    const { title, description, startTime, endTime, color } = await request.json()

    if (!title || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'タイトル、開始時間、終了時間は必須です' },
        { status: 400 }
      )
    }

    const schedule = await prisma.schedule.create({
      data: {
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        color: color || '#3b82f6',
        userId: parseInt(session.user.id),
      },
    })

    return NextResponse.json(schedule, { status: 201 })
  } catch (error) {
    console.error('Create schedule error:', error)
    return NextResponse.json(
      { error: 'スケジュールの作成に失敗しました' },
      { status: 500 }
    )
  }
}

