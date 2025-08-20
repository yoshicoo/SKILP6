// 環境変数のチェック
export function checkEnvVariables() {
  const required = [
    'OPENAI_API_KEY',
    'AUTH_USER_ID', 
    'AUTH_PASSWORD',
    'SESSION_SECRET'
  ]

  const missing = required.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing.join(', '))
    console.error('Please check your .env.local file')
    return false
  }

  // SESSION_SECRETの長さチェック
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length < 32) {
    console.error('SESSION_SECRET must be at least 32 characters long')
    return false
  }

  return true
}