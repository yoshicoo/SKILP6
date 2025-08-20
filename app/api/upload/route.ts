import { NextRequest, NextResponse } from 'next/server'
import { parseDocument } from '@/lib/file-parser'
import { analyzeDocument } from '@/lib/openai'
import { getSession } from '@/lib/session'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // セッションチェック
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'ファイルがアップロードされていません' },
        { status: 400 }
      )
    }

    const parsedDocuments = []
    
    for (const file of files) {
      // ファイルサイズチェック（10MB以下）
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: `${file.name} のサイズが大きすぎます。10MB以下のファイルを選択してください。` },
          { status: 400 }
        )
      }

      // ファイル形式チェック
      if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx')) {
        return NextResponse.json(
          { error: `${file.name} はサポートされていない形式です。` },
          { status: 400 }
        )
      }

      // ファイルをBufferに変換
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      
      // ドキュメントをテキストに変換
      const text = await parseDocument(buffer, file.type)
      
      parsedDocuments.push({
        fileName: file.name,
        content: text,
        type: file.type
      })
    }

    // 全てのドキュメントを結合
    const combinedContent = parsedDocuments
      .map(doc => `--- ${doc.fileName} ---\n${doc.content}`)
      .join('\n\n')

    // OpenAI APIで解析
    const analysisResult = await analyzeDocument(combinedContent)

    // セッションに保存
    session.documentAnalysis = analysisResult
    await session.save()

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      filesProcessed: files.length
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'ファイルの処理中にエラーが発生しました' },
      { status: 500 }
    )
  }
}