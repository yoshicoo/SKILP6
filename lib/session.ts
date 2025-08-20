import { getIronSession, SessionOptions } from 'iron-session'
import { cookies } from 'next/headers'

export interface SessionData {
  isLoggedIn: boolean
  userId?: string
  loginTime?: string
  documentAnalysis?: any
  cvData?: any
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET || 'this-is-a-32-character-secret-key-for-production',
  cookieName: 'skilp-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
  },
}

export async function getSession() {
  const session = await getIronSession<SessionData>(cookies(), sessionOptions)
  return session
}

export async function login(userId: string, password: string): Promise<boolean> {
  const validUserId = process.env.AUTH_USER_ID
  const validPassword = process.env.AUTH_PASSWORD

  if (userId === validUserId && password === validPassword) {
    const session = await getSession()
    session.isLoggedIn = true
    session.userId = userId
    session.loginTime = new Date().toISOString()
    await session.save()
    return true
  }
  return false
}

export async function logout() {
  const session = await getSession()
  session.destroy()
}