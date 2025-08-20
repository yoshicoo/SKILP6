import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { generateCareerAdvice } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { cvData } = body

    // キャリアアドバイス生成
    const careerAdvice = await generateCareerAdvice(cvData)

    return NextResponse.json(careerAdvice)

  } catch (error) {
    console.error('Career advice generation error:', error)
    return NextResponse.json(
      { error: 'キャリアアドバイスの生成中にエラーが発生しました' },
      { status: 500 }
    )
  }
}