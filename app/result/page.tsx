'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  Loader2, 
  User, 
  Briefcase, 
  Award, 
  TrendingUp,
  Star,
  Calendar,
  Users,
  Target,
  BookOpen,
  Lightbulb,
  ChevronRight,
  Home
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'

interface CVData {
  basicInfo?: any
  summary?: string
  skills?: {
    technical?: Array<{ name: string; level: number; years: number }>
    soft?: string[]
    languages?: Array<{ name: string; level: string }>
  }
  experience?: Array<{
    company: string
    period: string
    role: string
    description: string
    achievements: string[]
    technologies: string[]
  }>
  projects?: Array<{
    name: string
    period: string
    role: string
    description: string
    technologies: string[]
    teamSize: number
  }>
  education?: any[]
  certifications?: any[]
  strengths?: string[]
  recommendedRoles?: string[]
}

interface CareerAdvice {
  currentStatus?: {
    summary: string
    strengths: string[]
    weaknesses: string[]
    opportunities: string[]
  }
  skillDevelopment?: {
    immediate: string[]
    shortTerm: string[]
    longTerm: string[]
  }
  careerPaths?: Array<{
    title: string
    description: string
    requirements: string[]
    timeline: string
  }>
  recommendations?: {
    projects: string[]
    roles: string[]
    industries: string[]
    actions: string[]
  }
}

export default function ResultPage() {
  const [cvData, setCvData] = useState<CVData | null>(null)
  const [careerAdvice, setCareerAdvice] = useState<CareerAdvice | null>(null)
  const [isGenerating, setIsGenerating] = useState(true)
  const [progress, setProgress] = useState(0)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    generateResults()
  }, [])

  const generateResults = async () => {
    try {
      // プログレスバーのシミュレーション
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 1000)

      // CV生成
      const cvResponse = await fetch('/api/generate/cv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interviewAnswers: JSON.parse(sessionStorage.getItem('interviewAnswers') || '[]')
        }),
      })

      if (!cvResponse.ok) {
        throw new Error('CV生成に失敗しました')
      }

      const cvResult = await cvResponse.json()
      setCvData(cvResult)

      // キャリアアドバイス生成
      const adviceResponse = await fetch('/api/generate/advice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cvData: cvResult }),
      })

      if (!adviceResponse.ok) {
        throw new Error('キャリアアドバイス生成に失敗しました')
      }

      const adviceResult = await adviceResponse.json()
      setCareerAdvice(adviceResult)

      clearInterval(progressInterval)
      setProgress(100)
      setIsGenerating(false)

    } catch (error) {
      console.error('Generation error:', error)
      toast({
        title: 'エラー',
        description: '結果の生成中にエラーが発生しました',
        variant: 'destructive',
      })
      setIsGenerating(false)
    }
  }

  const renderSkillLevel = (level: number) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={16}
            className={i <= level ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    )
  }

  const prepareRadarData = () => {
    if (!cvData?.skills?.technical) return []
    
    return cvData.skills.technical.slice(0, 6).map(skill => ({
      skill: skill.name,
      level: skill.level * 20
    }))
  }

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            <Loader2 className="mx-auto animate-spin text-blue-500" size={64} />
            <h2 className="text-2xl font-bold">結果を生成中...</h2>
            <p className="text-gray-600">
              包括的CVとキャリアアドバイスを作成しています
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>進行状況</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-800">SKILP - 結果</h1>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            <Home className="mr-2" size={20} />
            ダッシュボードへ
          </Button>
        </div>

        <Tabs defaultValue="cv" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="cv">包括的CV</TabsTrigger>
            <TabsTrigger value="advice">キャリアアドバイス</TabsTrigger>
          </TabsList>

          <TabsContent value="cv" className="space-y-6">
            {/* プロフェッショナルサマリー */}
            {cvData?.summary && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2" size={24} />
                    プロフェッショナルサマリー
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">{cvData.summary}</p>
                </CardContent>
              </Card>
            )}

            {/* スキル */}
            {cvData?.skills && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="mr-2" size={24} />
                    スキル・技術
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* 技術スキル */}
                  {cvData.skills.technical && cvData.skills.technical.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-4">技術スキル</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {cvData.skills.technical.map((skill, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                              <p className="font-medium">{skill.name}</p>
                              <p className="text-sm text-gray-600">{skill.years}年の経験</p>
                            </div>
                            {renderSkillLevel(skill.level)}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* スキルチャート */}
                  {cvData.skills.technical && cvData.skills.technical.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-4">スキルレーダーチャート</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <RadarChart data={prepareRadarData()}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="skill" />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} />
                          <Radar name="スキルレベル" dataKey="level" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* ソフトスキル */}
                  {cvData.skills.soft && cvData.skills.soft.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-4">ソフトスキル</h3>
                      <div className="flex flex-wrap gap-2">
                        {cvData.skills.soft.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 職歴 */}
            {cvData?.experience && cvData.experience.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Briefcase className="mr-2" size={24} />
                    職歴・プロジェクト経験
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {cvData.experience.map((exp, index) => (
                      <div key={index} className="border-l-4 border-blue-500 pl-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold text-lg">{exp.role}</h3>
                            <p className="text-gray-600">{exp.company}</p>
                          </div>
                          <span className="flex items-center text-sm text-gray-500">
                            <Calendar className="mr-1" size={14} />
                            {exp.period}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-3">{exp.description}</p>
                        {exp.achievements && exp.achievements.length > 0 && (
                          <div className="mb-3">
                            <p className="font-medium mb-1">成果:</p>
                            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                              {exp.achievements.map((achievement, i) => (
                                <li key={i}>{achievement}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {exp.technologies && exp.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {exp.technologies.map((tech, i) => (
                              <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 強みと推奨役割 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cvData?.strengths && cvData.strengths.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Star className="mr-2" size={24} />
                      あなたの強み
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {cvData.strengths.map((strength, index) => (
                        <li key={index} className="flex items-start">
                          <ChevronRight className="mr-2 mt-0.5 text-green-500 flex-shrink-0" size={16} />
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {cvData?.recommendedRoles && cvData.recommendedRoles.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Target className="mr-2" size={24} />
                      推奨アサイン領域
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {cvData.recommendedRoles.map((role, index) => (
                        <li key={index} className="flex items-start">
                          <ChevronRight className="mr-2 mt-0.5 text-blue-500 flex-shrink-0" size={16} />
                          <span>{role}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="advice" className="space-y-6">
            {/* 現状分析 */}
            {careerAdvice?.currentStatus && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2" size={24} />
                    現状分析
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-700 leading-relaxed">{careerAdvice.currentStatus.summary}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-700 mb-2">強み</h4>
                      <ul className="space-y-1">
                        {careerAdvice.currentStatus.strengths.map((item, index) => (
                          <li key={index} className="text-sm text-green-600">• {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-orange-700 mb-2">改善点</h4>
                      <ul className="space-y-1">
                        {careerAdvice.currentStatus.weaknesses.map((item, index) => (
                          <li key={index} className="text-sm text-orange-600">• {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-700 mb-2">機会</h4>
                      <ul className="space-y-1">
                        {careerAdvice.currentStatus.opportunities.map((item, index) => (
                          <li key={index} className="text-sm text-blue-600">• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* スキル開発計画 */}
            {careerAdvice?.skillDevelopment && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="mr-2" size={24} />
                    スキル開発計画
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border-l-4 border-red-500 pl-4">
                      <h4 className="font-semibold mb-2">即座に学習すべきスキル</h4>
                      <div className="flex flex-wrap gap-2">
                        {careerAdvice.skillDevelopment.immediate.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="border-l-4 border-yellow-500 pl-4">
                      <h4 className="font-semibold mb-2">3-6ヶ月で習得すべきスキル</h4>
                      <div className="flex flex-wrap gap-2">
                        {careerAdvice.skillDevelopment.shortTerm.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="border-l-4 border-green-500 pl-4">
                      <h4 className="font-semibold mb-2">1年以内に習得すべきスキル</h4>
                      <div className="flex flex-wrap gap-2">
                        {careerAdvice.skillDevelopment.longTerm.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* キャリアパス提案 */}
            {careerAdvice?.careerPaths && careerAdvice.careerPaths.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Lightbulb className="mr-2" size={24} />
                    推奨キャリアパス
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {careerAdvice.careerPaths.map((path, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-lg">{path.title}</h4>
                          <span className="text-sm text-gray-500">{path.timeline}</span>
                        </div>
                        <p className="text-gray-700 mb-3">{path.description}</p>
                        <div>
                          <p className="font-medium mb-1">必要条件:</p>
                          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                            {path.requirements.map((req, i) => (
                              <li key={i}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 具体的な推奨事項 */}
            {careerAdvice?.recommendations && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="mr-2" size={24} />
                    具体的な推奨事項
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">推奨プロジェクト</h4>
                      <ul className="space-y-2">
                        {careerAdvice.recommendations.projects.map((project, index) => (
                          <li key={index} className="flex items-start">
                            <ChevronRight className="mr-2 mt-0.5 text-blue-500 flex-shrink-0" size={16} />
                            <span className="text-sm">{project}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">推奨役割</h4>
                      <ul className="space-y-2">
                        {careerAdvice.recommendations.roles.map((role, index) => (
                          <li key={index} className="flex items-start">
                            <ChevronRight className="mr-2 mt-0.5 text-green-500 flex-shrink-0" size={16} />
                            <span className="text-sm">{role}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">推奨業界</h4>
                      <ul className="space-y-2">
                        {careerAdvice.recommendations.industries.map((industry, index) => (
                          <li key={index} className="flex items-start">
                            <ChevronRight className="mr-2 mt-0.5 text-purple-500 flex-shrink-0" size={16} />
                            <span className="text-sm">{industry}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">アクションアイテム</h4>
                      <ul className="space-y-2">
                        {careerAdvice.recommendations.actions.map((action, index) => (
                          <li key={index} className="flex items-start">
                            <ChevronRight className="mr-2 mt-0.5 text-orange-500 flex-shrink-0" size={16} />
                            <span className="text-sm">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}