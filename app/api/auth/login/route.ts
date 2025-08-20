import { NextRequest, NextResponse } from 'next/server'
import { login } from '@/lib/session'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, password } = body

    if (!userId || !password) {
      return NextResponse.json(
        { success: false, error: 'IDとパスワードを入力してください' },
        { status: 400 }
      )
    }

    const success = await login(userId, password)

    if (success) {
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json(
        { success: false, error: 'IDまたはパスワードが正しくありません' },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { success: false, error: 'ログイン処理中にエラーが発生しました' },
      { status: 500 }
    )
  }
}