'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Upload, FileText, X, ArrowLeft, Loader2 } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface UploadedFile {
  name: string
  size: number
  type: string
  file: File
}

export default function UploadPage() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { toast } = useToast()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (!selectedFiles) return

    const newFiles: UploadedFile[] = []
    
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i]
      
      // ファイル形式チェック
      if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx')) {
        toast({
          title: 'ファイル形式エラー',
          description: `${file.name} はサポートされていない形式です。PDFまたはWord形式のファイルを選択してください。`,
          variant: 'destructive',
        })
        continue
      }

      // ファイルサイズチェック（10MB以下）
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'ファイルサイズエラー',
          description: `${file.name} のサイズが大きすぎます。10MB以下のファイルを選択してください。`,
          variant: 'destructive',
        })
        continue
      }

      newFiles.push({
        name: file.name,
        size: file.size,
        type: file.type,
        file: file,
      })
    }

    setFiles(prev => [...prev, ...newFiles])
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      toast({
        title: 'ファイル未選択',
        description: '履歴書・職務経歴書をアップロードしてください',
        variant: 'destructive',
      })
      return
    }

    setUploading(true)
    setAnalyzing(true)
    setProgress(0)

    try {
      const formData = new FormData()
      files.forEach(file => {
        formData.append('files', file.file)
      })

      // プログレスバーのシミュレーション
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 500)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        throw new Error('アップロードに失敗しました')
      }

      const data = await response.json()

      toast({
        title: '解析完了',
        description: 'ファイルの解析が完了しました。質問セッションを開始します。',
      })

      // セッションストレージに解析結果を保存
      sessionStorage.setItem('fileAnalysis', JSON.stringify(data))
      
      // 質問ページへ遷移
      setTimeout(() => {
        router.push('/interview')
      }, 1000)

    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: 'エラー',
        description: 'ファイルのアップロード中にエラーが発生しました',
        variant: 'destructive',
      })
      setUploading(false)
      setAnalyzing(false)
      setProgress(0)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => router.push('/dashboard')}
              disabled={uploading}
            >
              <ArrowLeft className="mr-2" size={20} />
              戻る
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">S</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">SKILP</h1>
            </div>
          </div>
        </div>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>履歴書・職務経歴書のアップロード</CardTitle>
            <CardDescription>
              PDF形式またはWord形式のファイルをアップロードしてください
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!analyzing ? (
              <>
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600 mb-2">
                    ファイルをドラッグ＆ドロップまたはクリックして選択
                  </p>
                  <p className="text-sm text-gray-500">
                    対応形式: PDF (.pdf), Word (.docx) | 最大サイズ: 10MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={uploading}
                  />
                </div>

                {files.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">選択されたファイル</h3>
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <FileText className="text-blue-500" size={20} />
                          <div>
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-gray-500">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          disabled={uploading}
                        >
                          <X size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-center">
                  <Button
                    size="lg"
                    onClick={handleUpload}
                    disabled={files.length === 0 || uploading}
                    className="px-8"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="mr-2 animate-spin" size={20} />
                        アップロード中...
                      </>
                    ) : (
                      'ファイルを解析する'
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-6 py-8">
                <div className="text-center space-y-4">
                  <Loader2 className="mx-auto animate-spin text-blue-500" size={48} />
                  <h3 className="text-xl font-semibold">ファイルを解析中...</h3>
                  <p className="text-gray-600">
                    アップロードされたファイルをAIが解析しています。<br />
                    しばらくお待ちください。
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>進行状況</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                <p className="text-center text-sm text-orange-600">
                  ※ブラウザを閉じたり更新したりしないでください
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}