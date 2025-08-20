import React from 'react'
import { Loader2 } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface StatusBarProps {
  isLoading: boolean
  progress?: number
  message: string
  subMessage?: string
}

export function StatusBar({ isLoading, progress = 0, message, subMessage }: StatusBarProps) {
  if (!isLoading) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 space-y-4">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="animate-spin text-blue-500" size={48} />
          <h3 className="text-xl font-semibold text-center">{message}</h3>
          {subMessage && (
            <p className="text-gray-600 text-center text-sm">{subMessage}</p>
          )}
        </div>
        {progress > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>進行状況</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}
        <p className="text-center text-sm text-orange-600">
          ※ブラウザを閉じたり更新したりしないでください
        </p>
      </div>
    </div>
  )
}