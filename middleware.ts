import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // セッションチェックは各ページで行うため、middlewareでは基本的なルーティングのみ
  const isLoginPage = request.nextUrl.pathname === '/login'
  const isPublicPath = request.nextUrl.pathname === '/' || request.nextUrl.pathname.startsWith('/api/auth')
  const isProtectedPath = request.nextUrl.pathname.startsWith('/dashboard') || 
                          request.nextUrl.pathname.startsWith('/upload') || 
                          request.nextUrl.pathname.startsWith('/interview') || 
                          request.nextUrl.pathname.startsWith('/result')

  // ルートパスへのアクセスはログインページにリダイレクト
  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}