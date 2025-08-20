import OpenAI from 'openai'

// OpenAI クライアントの初期化
function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured')
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })
}

export async function analyzeDocument(content: string): Promise<any> {
  try {
    const openai = getOpenAIClient()
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `あなたは履歴書・職務経歴書を解析するAIアシスタントです。
          提供された文書から以下の情報を構造化して抽出してください：
          1. 基本情報（氏名、連絡先など）
          2. 学歴
          3. 職歴（会社名、期間、役職、業務内容）
          4. スキル・技術
          5. 資格・認定
          6. プロジェクト経験
          
          JSON形式で返してください。`
        },
        {
          role: 'user',
          content: content
        }
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: "json_object" }
    })

    const result = response.choices[0].message.content
    return result ? JSON.parse(result) : {}
  } catch (error) {
    console.error('OpenAI API error:', error)
    throw new Error('文書の解析に失敗しました')
  }
}

export async function generateQuestions(
  documentData: any,
  previousAnswers: any[] = [],
  questionCount: number = 1
): Promise<any> {
  try {
    const openai = getOpenAIClient()
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `あなたはキャリアコンサルタントAIです。
          提供された履歴書データと過去の回答を基に、より詳細な情報を収集するための質問を生成してください。
          
          質問の方針：
          - 簡単に答えられる質問を優先
          - 選択式の質問を多めに
          - 具体的なプロジェクト詳細、使用技術、成果について聞く
          - 入社後の経験についても聞く
          
          以下のJSON形式で返してください：
          {
            "questions": [
              {
                "id": "unique_id",
                "type": "select" | "text" | "multiselect",
                "question": "質問文",
                "options": ["選択肢1", "選択肢2", ...] // selectまたはmultiselectの場合のみ
              }
            ],
            "progress": 0-100の数値（推定進捗率）,
            "isComplete": false | true（十分な情報が収集できたか）
          }`
        },
        {
          role: 'user',
          content: JSON.stringify({
            documentData,
            previousAnswers,
            requestedQuestionCount: questionCount
          })
        }
      ],
      temperature: 0.7,
      max_tokens: 1500,
      response_format: { type: "json_object" }
    })

    const result = response.choices[0].message.content
    return result ? JSON.parse(result) : {}
  } catch (error) {
    console.error('Question generation error:', error)
    throw new Error('質問の生成に失敗しました')
  }
}

export async function generateCV(
  documentData: any,
  interviewData: any[]
): Promise<any> {
  try {
    const openai = getOpenAIClient()
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `あなたは包括的なCV（履歴書）を作成するAIアシスタントです。
          提供された情報を基に、入社前後のすべての経験を統合した詳細なCVを生成してください。
          
          以下のJSON形式で返してください：
          {
            "basicInfo": { ... },
            "summary": "プロフェッショナルサマリー",
            "skills": {
              "technical": [{ "name": "スキル名", "level": 1-5, "years": 数値 }],
              "soft": ["スキル1", "スキル2"],
              "languages": [{ "name": "言語", "level": "ネイティブ|ビジネス|日常会話" }]
            },
            "experience": [{
              "company": "会社名",
              "period": "期間",
              "role": "役職",
              "description": "詳細",
              "achievements": ["成果1", "成果2"],
              "technologies": ["技術1", "技術2"]
            }],
            "projects": [{
              "name": "プロジェクト名",
              "period": "期間",
              "role": "役割",
              "description": "詳細",
              "technologies": ["技術1"],
              "teamSize": 数値
            }],
            "education": [ ... ],
            "certifications": [ ... ],
            "strengths": ["強み1", "強み2"],
            "recommendedRoles": ["推奨役割1", "推奨役割2"]
          }`
        },
        {
          role: 'user',
          content: JSON.stringify({
            documentData,
            interviewData
          })
        }
      ],
      temperature: 0.5,
      max_tokens: 3000,
      response_format: { type: "json_object" }
    })

    const result = response.choices[0].message.content
    return result ? JSON.parse(result) : {}
  } catch (error) {
    console.error('CV generation error:', error)
    throw new Error('CVの生成に失敗しました')
  }
}

export async function generateCareerAdvice(cvData: any): Promise<any> {
  try {
    const openai = getOpenAIClient()
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `あなたはキャリアアドバイザーAIです。
          提供されたCVデータを基に、詳細なキャリアアドバイスを生成してください。
          
          以下のJSON形式で返してください：
          {
            "currentStatus": {
              "summary": "現状の総括",
              "strengths": ["強み1", "強み2"],
              "weaknesses": ["改善点1", "改善点2"],
              "opportunities": ["機会1", "機会2"]
            },
            "skillDevelopment": {
              "immediate": ["すぐに学ぶべきスキル"],
              "shortTerm": ["3-6ヶ月で習得すべきスキル"],
              "longTerm": ["1年以内に習得すべきスキル"]
            },
            "careerPaths": [{
              "title": "キャリアパス名",
              "description": "説明",
              "requirements": ["必要条件"],
              "timeline": "期間の目安"
            }],
            "recommendations": {
              "projects": ["推奨プロジェクトタイプ"],
              "roles": ["推奨役割"],
              "industries": ["推奨業界"],
              "actions": ["具体的なアクション"]
            }
          }`
        },
        {
          role: 'user',
          content: JSON.stringify(cvData)
        }
      ],
      temperature: 0.6,
      max_tokens: 2000,
      response_format: { type: "json_object" }
    })

    const result = response.choices[0].message.content
    return result ? JSON.parse(result) : {}
  } catch (error) {
    console.error('Career advice generation error:', error)
    throw new Error('キャリアアドバイスの生成に失敗しました')
  }
}