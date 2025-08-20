export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public isRetryable: boolean = false
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error | undefined

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      // リトライ可能なエラーかチェック
      if (error instanceof APIError && !error.isRetryable) {
        throw error
      }

      // 最後の試行でなければ待機
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }

  throw lastError || new Error('リトライ回数を超えました')
}

export function handleAPIError(error: unknown): { error: string; statusCode: number } {
  console.error('API Error:', error)

  if (error instanceof APIError) {
    return {
      error: error.message,
      statusCode: error.statusCode
    }
  }

  if (error instanceof Error) {
    // OpenAI API特有のエラー
    if (error.message.includes('rate limit')) {
      return {
        error: 'APIの利用制限に達しました。しばらく待ってから再試行してください。',
        statusCode: 429
      }
    }

    if (error.message.includes('timeout')) {
      return {
        error: '処理がタイムアウトしました。再試行してください。',
        statusCode: 504
      }
    }

    return {
      error: error.message,
      statusCode: 500
    }
  }

  return {
    error: '予期しないエラーが発生しました',
    statusCode: 500
  }
}