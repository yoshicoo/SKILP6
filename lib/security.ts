// セキュリティ関連のユーティリティ関数

// セッションのセキュリティチェック
export function validateSession(session: any): boolean {
  if (!session || !session.isLoggedIn) {
    return false
  }

  // セッションの有効期限チェック（24時間）
  if (session.loginTime) {
    const loginTime = new Date(session.loginTime).getTime()
    const now = Date.now()
    const maxAge = 24 * 60 * 60 * 1000 // 24時間

    if (now - loginTime > maxAge) {
      return false
    }
  }

  return true
}

// XSS対策：HTMLエスケープ
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }
  
  return text.replace(/[&<>"']/g, (m) => map[m])
}

// ファイルタイプの検証
export function validateFileType(mimeType: string): boolean {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ]
  
  return allowedTypes.includes(mimeType)
}

// ファイルサイズの検証（10MB以下）
export function validateFileSize(sizeInBytes: number): boolean {
  const maxSize = 10 * 1024 * 1024 // 10MB
  return sizeInBytes <= maxSize
}