'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Loader2, Send, CheckCircle } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface Question {
  id: string
  type: 'select' | 'text' | 'multiselect'
  question: string
  options?: string[]
}

interface Answer {
  questionId: string
  question: string
  answer: string | string[]
}

export default function InterviewPage() {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [currentAnswer, setCurrentAnswer] = useState<string | string[]>('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [progress, setProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [questionNumber, setQuestionNumber] = useState(1)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    // 初回の質問を取得
    fetchNextQuestion()
  }, [])

  const fetchNextQuestion = async () => {
    setIsLoading(true)
    setCurrentAnswer('')
    setSelectedOptions([])

    try {
      const response = await fetch('/api/interview/question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          previousAnswers: answers,
        }),
      })

      if (!response.ok) {
        throw new Error('質問の取得に失敗しました')
      }

      const data = await response.json()

      if (data.isComplete) {
        setIsComplete(true)
        setProgress(100)
        // CV生成ページへ遷移
        setTimeout(() => {
          sessionStorage.setItem('interviewAnswers', JSON.stringify(answers))
          router.push('/result')
        }, 2000)
      } else {
        setCurrentQuestion(data.questions[0])
        setProgress(data.progress)
        setQuestionNumber(prev => prev + 1)
      }
    } catch (error) {
      console.error('Question fetch error:', error)
      toast({
        title: 'エラー',
        description: '質問の取得中にエラーが発生しました',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!currentQuestion) return

    let finalAnswer = currentAnswer
    if (currentQuestion.type === 'multiselect') {
      finalAnswer = selectedOptions.join(', ')
    }

    if (!finalAnswer || (Array.isArray(finalAnswer) && finalAnswer.length === 0)) {
      toast({
        title: '回答を入力してください',
        description: '質問に対する回答を選択または入力してください',
        variant: 'destructive',
      })
      return
    }

    // 回答を保存
    const newAnswer: Answer = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      answer: finalAnswer,
    }

    setAnswers(prev => [...prev, newAnswer])

    // 次の質問を取得
    await fetchNextQuestion()
  }

  const handleMultiSelectChange = (option: string, checked: boolean) => {
    if (checked) {
      setSelectedOptions(prev => [...prev, option])
    } else {
      setSelectedOptions(prev => prev.filter(o => o !== option))
    }
  }

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            <CheckCircle className="mx-auto text-green-500" size={64} />
            <h2 className="text-2xl font-bold">ヒアリング完了！</h2>
            <p className="text-gray-600">
              必要な情報の収集が完了しました。<br />
              CVとキャリアアドバイスを生成しています...
            </p>
            <Progress value={100} className="h-2" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">SKILP - ヒアリングセッション</h1>
          </div>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center mb-4">
                <CardTitle>質問 {questionNumber}</CardTitle>
                <span className="text-sm text-gray-600">進捗: {progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </CardHeader>
          </Card>

          <Card>
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <Loader2 className="mx-auto animate-spin text-blue-500 mb-4" size={48} />
                  <p className="text-gray-600">次の質問を準備中...</p>
                </div>
              ) : currentQuestion ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">{currentQuestion.question}</h3>
                    
                    {currentQuestion.type === 'select' && currentQuestion.options && (
                      <RadioGroup
                        value={currentAnswer as string}
                        onValueChange={setCurrentAnswer}
                      >
                        <div className="space-y-3">
                          {currentQuestion.options.map((option, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <RadioGroupItem value={option} id={`option-${index}`} />
                              <Label
                                htmlFor={`option-${index}`}
                                className="cursor-pointer flex-1 p-3 rounded-lg hover:bg-gray-50"
                              >
                                {option}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </RadioGroup>
                    )}

                    {currentQuestion.type === 'multiselect' && currentQuestion.options && (
                      <div className="space-y-3">
                        {currentQuestion.options.map((option, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <Checkbox
                              id={`option-${index}`}
                              checked={selectedOptions.includes(option)}
                              onCheckedChange={(checked) => 
                                handleMultiSelectChange(option, checked as boolean)
                              }
                            />
                            <Label
                              htmlFor={`option-${index}`}
                              className="cursor-pointer flex-1 p-3 rounded-lg hover:bg-gray-50"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </div>
                    )}

                    {currentQuestion.type === 'text' && (
                      <Textarea
                        value={currentAnswer as string}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        placeholder="回答を入力してください..."
                        className="min-h-[120px]"
                      />
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button
                      size="lg"
                      onClick={handleSubmitAnswer}
                      disabled={
                        (!currentAnswer && selectedOptions.length === 0) || 
                        isLoading
                      }
                    >
                      <Send className="mr-2" size={20} />
                      回答を送信
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-sm text-orange-600 text-center">
                ※ブラウザを閉じたり更新したりすると最初からやり直しになります
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}