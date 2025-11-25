import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
    }

    const schedule = await prisma.schedule.findFirst({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    })

    if (!schedule) {
      return NextResponse.json(
        { error: 'スケジュールが見つかりません' },
        { status: 404 }
      )
    }

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('Get schedule error:', error)
    return NextResponse.json(
      { error: 'スケジュールの取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
    }

    const existingSchedule = await prisma.schedule.findFirst({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    })

    if (!existingSchedule) {
      return NextResponse.json(
        { error: 'スケジュールが見つかりません' },
        { status: 404 }
      )
    }

    const { title, description, startTime, endTime, color } = await request.json()

    const schedule = await prisma.schedule.update({
      where: { id: parseInt(params.id) },
      data: {
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        color,
      },
    })

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('Update schedule error:', error)
    return NextResponse.json(
      { error: 'スケジュールの更新に失敗しました' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
    }

    const existingSchedule = await prisma.schedule.findFirst({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    })

    if (!existingSchedule) {
      return NextResponse.json(
        { error: 'スケジュールが見つかりません' },
        { status: 404 }
      )
    }

    await prisma.schedule.delete({
      where: { id: parseInt(params.id) },
    })

    return NextResponse.json({ message: 'スケジュールが削除されました' })
  } catch (error) {
    console.error('Delete schedule error:', error)
    return NextResponse.json(
      { error: 'スケジュールの削除に失敗しました' },
      { status: 500 }
    )
  }
}


