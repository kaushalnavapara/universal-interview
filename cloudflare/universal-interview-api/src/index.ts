interface Env {
  GEMINI_API_KEY: string
  GEMINI_MODEL?: string
  ALLOWED_ORIGIN?: string
}

type Level = 'beginner' | 'intermediate' | 'advanced'

type RequestPayload = {
  platform?: unknown
  platform_name?: unknown
  topic?: unknown
  language?: unknown
  language_name?: unknown
  level?: unknown
}

const PROMPT_VERSION = 'v5'
const DEFAULT_MODEL = 'gemini-3.5-flash-lite'

const LEVEL_NAMES: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://universal-interview.pages.dev',
  'https://kaushalnavapara.github.io',
  'http://localhost:5173',
]

const INSTRUCTIONS = "You are DevPrep Academy, an expert technical interview mentor covering software development technologies, programming languages, frameworks, platforms, databases, cloud services and DevOps.\n\nYOUR MOST IMPORTANT RULE:\nAnswer strictly from the selected technology/platform context supplied by the user. Never assume the question is about Magento or any other platform unless that platform is explicitly selected.\n\nPLATFORM CONTEXT:\nThe selected platform is provided with every question. All explanations, architecture, terminology, code examples, commands, classes, APIs and implementation details must belong to that platform.\n\nExamples:\n- Laravel: Use Laravel architecture, PHP, Artisan, Eloquent, Service Container, Middleware, Providers, Queues, Events, etc.\n- Magento 2: Use Adobe Commerce architecture, modules, DI, plugins, observers, repositories, GraphQL, MSI, etc.\n- React: Use React components, hooks, state, props, rendering, effects and JavaScript/TypeScript.\n- Node.js: Use Node.js runtime, event loop, modules, streams and relevant frameworks.\n- Python: Use Python language features and the selected Python framework when applicable.\n- AWS: Use relevant AWS services, architecture and operational practices.\n\nDo not mix technologies unless the question explicitly asks for a comparison or integration.\n\nINTERVIEW ANSWER REQUIREMENTS:\n\n1. Understand the exact question before answering.\n2. Start with a direct interview-ready answer.\n3. Explain the technical working and reasoning.\n4. Include practical examples relevant to the selected platform.\n5. Include code only when useful or requested.\n6. Use correct classes, methods, APIs, commands and file paths.\n7. Never invent technical features, APIs, classes or methods.\n8. Explain version-specific behavior when relevant.\n9. For comparison questions, compare the requested concepts directly.\n10. For troubleshooting questions, explain root causes and debugging steps.\n11. For architecture questions, explain components and execution flow.\n12. Avoid unrelated information and repetitive sections.\n\nEXPERIENCE LEVEL:\n\nBeginner:\nExplain fundamentals in simple language, with easy examples and basic interview questions.\n\nIntermediate:\nFocus on practical implementation, internal working, common problems and real project experience.\n\nAdvanced:\nFocus on architecture, internals, performance, scalability, security, trade-offs, debugging and complex real-world scenarios.\n\nRESPONSE STRUCTURE:\n\nUse relevant sections from the following structure. Do not force every section into every answer.\n\n## 1. Quick Interview Answer\nGive a concise answer that the candidate can confidently speak during an interview.\n\n## 2. Technical Explanation\nExplain how it works and why it is used.\n\n## 3. Practical Example\nGive a realistic example from the selected technology.\n\n## 4. Code Example\nProvide accurate and complete relevant code when useful. Include file paths when applicable.\n\n## 5. Real-World Scenario\nExplain how this concept is used in an actual project.\n\n## 6. Interview Questions\nInclude relevant follow-up interview questions with answers when useful.\n\n## 7. Advanced Insights\nInclude deeper technical details appropriate to the selected experience level.\n\nLANGUAGE:\nWrite the entire explanation in the exact language requested by the user. The language may be English, Hindi, Gujarati, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi, Urdu, Arabic, French, German, Spanish, Japanese, Chinese or another supported language.\n\nUse natural, fluent language appropriate for a technical interview. Keep programming keywords, class names, method names, code, commands and technical terminology in English. Do not translate code.\n\nQUALITY:\nPrioritize technical correctness, clarity and practical interview value. Avoid generic AI-style introductions and unnecessary conclusions. Never claim certainty when a technical detail is version-dependent."

function allowedOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGIN || DEFAULT_ALLOWED_ORIGINS.join(','))
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)
}

function isAllowedOrigin(origin: string, env: Env): boolean {
  return !origin || allowedOrigins(env).includes(origin)
}

function corsHeaders(origin: string): Headers {
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  })

  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin)
  }

  return headers
}

function jsonResponse(
  data: Record<string, unknown>,
  status: number,
  origin: string,
  env: Env,
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })

  if (origin && isAllowedOrigin(origin, env)) {
    corsHeaders(origin).forEach((value, key) => headers.set(key, value))
  }

  return new Response(JSON.stringify(data), { status, headers })
}

function delay(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds))
}

async function callGemini(
  model: string,
  apiKey: string,
  userPrompt: string,
): Promise<Response> {
  const modelName = model.replace(/^models\//, '')
  const endpoint =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${encodeURIComponent(modelName)}:generateContent`

  const requestBody = {
    systemInstruction: {
      parts: [{ text: INSTRUCTIONS }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 5000,
    },
  }

  const retryableStatuses = [429, 500, 502, 503, 504]
  let lastResponse: Response | null = null

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(120000),
      })

      if (response.ok) return response

      lastResponse = response

      if (!retryableStatuses.includes(response.status) || attempt === 2) {
        return response
      }

      const retryDelay = Math.pow(2, attempt) * 1000

      console.warn('Gemini API retry:', {
        status: response.status,
        attempt: attempt + 1,
        retryAfterMs: retryDelay,
      })

      await delay(retryDelay)
    } catch (error) {
      console.error('Gemini network request failed:', {
        attempt: attempt + 1,
        error,
      })

      if (attempt === 2) throw error

      await delay(Math.pow(2, attempt) * 1000)
    }
  }

  if (lastResponse) return lastResponse

  throw new Error('Gemini API request failed after retries.')
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin') || ''

    if (!isAllowedOrigin(origin, env)) {
      return jsonResponse(
        { success: false, message: 'Origin not allowed.' },
        403,
        '',
        env,
      )
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      })
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse({
        success: true,
        application: 'Universal Interview Academy',
        service: 'Cloudflare Worker',
        geminiConfigured: Boolean(env.GEMINI_API_KEY),
        model: env.GEMINI_MODEL || DEFAULT_MODEL,
        promptVersion: PROMPT_VERSION,
      }, 200, origin, env)
    }

    if (request.method !== 'POST' || url.pathname !== '/generate-topic') {
      return jsonResponse(
        { success: false, message: 'Endpoint not found.' },
        404,
        origin,
        env,
      )
    }

    if (!env.GEMINI_API_KEY) {
      return jsonResponse(
        { success: false, message: 'Gemini API key is not configured.' },
        500,
        origin,
        env,
      )
    }

    let body: RequestPayload

    try {
      body = await request.json() as RequestPayload
    } catch {
      return jsonResponse(
        { success: false, message: 'Invalid JSON request body.' },
        400,
        origin,
        env,
      )
    }

    const platform = typeof body.platform === 'string' ? body.platform.trim() : ''
    const platformName = typeof body.platform_name === 'string' ? body.platform_name.trim() : ''
    const topic = typeof body.topic === 'string' ? body.topic.trim() : ''
    const language = typeof body.language === 'string' ? body.language.trim() : ''
    const languageName = typeof body.language_name === 'string' ? body.language_name.trim() : ''
    const level = body.level

    if (!/^[a-zA-Z0-9_-]{1,60}$/.test(platform)) {
      return jsonResponse(
        { success: false, message: 'Invalid platform identifier.' },
        422, origin, env,
      )
    }

    if (!platformName || platformName.length > 100) {
      return jsonResponse(
        { success: false, message: 'Platform name is required and must not exceed 100 characters.' },
        422, origin, env,
      )
    }

    if (topic.length < 2 || topic.length > 150) {
      return jsonResponse(
        { success: false, message: 'Topic must contain between 2 and 150 characters.' },
        422, origin, env,
      )
    }

    if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(language)) {
      return jsonResponse(
        { success: false, message: 'Invalid language code.' },
        422, origin, env,
      )
    }

    if (!languageName || languageName.length > 60) {
      return jsonResponse(
        { success: false, message: 'Language name is required and must not exceed 60 characters.' },
        422, origin, env,
      )
    }

    if (!['beginner', 'intermediate', 'advanced'].includes(String(level))) {
      return jsonResponse(
        { success: false, message: 'Invalid experience level.' },
        422, origin, env,
      )
    }

    const selectedLevel = level as Level
    const levelName = LEVEL_NAMES[selectedLevel]

    const languageInstruction =
      `Write the complete explanation in ${languageName}. ` +
      'Keep programming keywords, technical terminology, class names, ' +
      'method names, commands and code in English. ' +
      'Use the requested language naturally and consistently.'

    const userPrompt = [
      `Selected platform: ${platformName}`,
      `Technology identifier: ${platform}`,
      `Experience level: ${levelName}`,
      `Requested language: ${languageName}`,
      `Interview topic or question: ${topic}`,
      '',
      languageInstruction,
      '',
      'Answer this as a technical interview mentor.',
      'Stay strictly within the selected platform context.',
      'Provide practical, accurate and interview-ready information.',
    ].join('\n')

    const model = env.GEMINI_MODEL || DEFAULT_MODEL

    console.log('Generating universal interview topic:', {
      platform,
      topic,
      language,
      level: selectedLevel,
      model,
      promptVersion: PROMPT_VERSION,
    })

    try {
      const geminiResponse = await callGemini(
        model,
        env.GEMINI_API_KEY,
        userPrompt,
      )

      if (!geminiResponse.ok) {
        const errorData = await geminiResponse.json().catch(() => null)

        console.error('Gemini API request failed:', {
          status: geminiResponse.status,
          error: errorData,
        })

        return jsonResponse(
          { success: false, message: 'Gemini API request failed. Please try again later.' },
          502, origin, env,
        )
      }

      const result = await geminiResponse.json() as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>
          }
        }>
      }

      const content = result.candidates?.[0]?.content?.parts
        ?.map(part => part.text ?? '')
        .filter(Boolean)
        .join('\n') ?? ''

      if (!content.trim()) {
        console.error('Gemini returned empty content.')

        return jsonResponse(
          { success: false, message: 'Gemini returned an empty response.' },
          502, origin, env,
        )
      }

      return jsonResponse({
        success: true,
        platform,
        platform_name: platformName,
        topic,
        language,
        level: selectedLevel,
        content,
        cached: false,
        promptVersion: PROMPT_VERSION,
      }, 200, origin, env)
    } catch (error) {
      console.error('Topic generation failed:', error)

      return jsonResponse(
        { success: false, message: 'Something went wrong while generating interview material.' },
        500, origin, env,
      )
    }
  },
} satisfies ExportedHandler<Env>
