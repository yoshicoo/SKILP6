'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, CheckCircle2, FileText, Clock, AlertTriangle } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

export default function DashboardPage() {
  const [agreed, setAgreed] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleStart = () => {
    if (!agreed) {
      toast({
        title: '確認が必要です',
        description: '注意事項をご確認の上、チェックボックスにチェックを入れてください',
        variant: 'destructive',
      })
      return
    }
    router.push('/upload')
  }

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })
      
      if (response.ok) {
        router.push('/login')
      }
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-800">SKILP</h1>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            ログアウト
          </Button>
        </div>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">スキル可視化プロセスを開始する前に</CardTitle>
            <CardDescription>
              以下の注意事項をよくお読みください
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="text-blue-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h3 className="font-semibold mb-1">プロセス全体の流れ</h3>
                  <p className="text-sm text-gray-600">
                    1. 履歴書・職務経歴書のアップロード<br />
                    2. AIによるファイル解析<br />
                    3. AIによる詳細ヒアリング（一問一答形式）<br />
                    4. 統合CV（包括的履歴書）の生成<br />
                    5. キャリアアドバイスの生成
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="text-orange-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h3 className="font-semibold mb-1">所要時間について</h3>
                  <p className="text-sm text-gray-600">
                    全体のプロセスには約30〜60分程度かかります。<br />
                    質問数は個人差があり、AIが十分な情報を収集するまで続きます。
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <AlertTriangle className="text-red-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h3 className="font-semibold mb-1 text-red-600">重要な注意事項</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 途中保存機能はありません</li>
                    <li>• ブラウザを閉じると最初からやり直しになります</li>
                    <li>• ページを更新すると最初からやり直しになります</li>
                    <li>• 十分な時間を確保してから開始してください</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <FileText className="text-green-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h3 className="font-semibold mb-1">必要な書類</h3>
                  <p className="text-sm text-gray-600">
                    履歴書・職務経歴書（Word形式またはPDF形式）<br />
                    ※デジタルで作成されたファイルのみ対応<br />
                    ※手書きをスキャンしたファイルは対応していません
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1"
                  />
                  <span className="text-sm">
                    上記の注意事項を理解し、途中でブラウザを閉じたり更新したりすると
                    最初からやり直しになることを承知しました。
                  </span>
                </label>
              </div>

              <div className="flex justify-center mt-6">
                <Button
                  size="lg"
                  onClick={handleStart}
                  disabled={!agreed}
                  className="px-8"
                >
                  {agreed ? (
                    <>
                      <CheckCircle2 className="mr-2" size={20} />
                      スキル可視化を開始する
                    </>
                  ) : (
                    '注意事項を確認してください'
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}