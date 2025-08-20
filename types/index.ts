export interface User {
  id: string
  email: string
}

export interface FileAnalysis {
  basicInfo?: {
    name?: string
    email?: string
    phone?: string
    address?: string
  }
  education?: Array<{
    school: string
    degree: string
    period: string
    major?: string
  }>
  experience?: Array<{
    company: string
    period: string
    role: string
    description: string
    achievements?: string[]
    technologies?: string[]
  }>
  skills?: {
    technical?: string[]
    soft?: string[]
    languages?: Array<{
      name: string
      level: string
    }>
  }
  certifications?: Array<{
    name: string
    issuer: string
    date: string
  }>
  projects?: Array<{
    name: string
    description: string
    role: string
    technologies: string[]
    period?: string
  }>
}

export interface Question {
  id: string
  type: 'select' | 'text' | 'multiselect'
  question: string
  options?: string[]
}

export interface Answer {
  questionId: string
  question: string
  answer: string | string[]
}

export interface InterviewSession {
  questions: Question[]
  answers: Answer[]
  progress: number
  isComplete: boolean
}

export interface CVData {
  basicInfo?: any
  summary?: string
  skills?: {
    technical?: Array<{
      name: string
      level: number
      years: number
    }>
    soft?: string[]
    languages?: Array<{
      name: string
      level: string
    }>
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

export interface CareerAdvice {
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