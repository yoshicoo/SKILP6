import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { generateCV } from '@/lib/openai'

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
    const { interviewAnswers } = body

    // セッションから文書解析結果を取得
    const documentAnalysis = session.documentAnalysis || {}

    // CV生成
    const cvData = await generateCV(documentAnalysis, interviewAnswers)

    // セッションに保存
    session.cvData = cvData
    await session.save()

    return NextResponse.json(cvData)

  } catch (error) {
    console.error('CV generation error:', error)
    return NextResponse.json(
      { error: 'CVの生成中にエラーが発生しました' },
      { status: 500 }
    )
  }
}