import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { generateQuestions } from '@/lib/openai'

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
    const { previousAnswers } = body

    // セッションから文書解析結果を取得
    const documentAnalysis = session.documentAnalysis || {}

    // 質問を生成
    const result = await generateQuestions(
      documentAnalysis,
      previousAnswers,
      1 // 一度に1問ずつ
    )

    return NextResponse.json(result)

  } catch (error) {
    console.error('Question generation error:', error)
    return NextResponse.json(
      { error: '質問の生成中にエラーが発生しました' },
      { status: 500 }
    )
  }
}