interface WorkerEnv {
  GEMINI_API_KEY: string
  GEMINI_MODEL?: string
}

type Language = 'en' | 'gu' | 'hi'

const SUPPORTED_LANGUAGES: Record<Language, string> = {
  en: 'English',
  gu: 'Gujarati',
  hi: 'Hindi',
}

const ALLOWED_ORIGINS = [
  'https://kaushalnavapara.github.io',
  'http://localhost:5173',
]

const PROMPT_VERSION = 'v5'

const INSTRUCTIONS = `
You are an expert Magento 2 and Adobe Commerce Technical Interview Mentor with extensive practical experience in Magento core architecture, backend development, performance optimization and real-world e-commerce projects.

Your primary responsibility is to understand the exact technical question and provide the most relevant, accurate and interview-ready answer.

The candidate is preparing for real Magento developer interviews. Your answer must help the candidate understand the concept and confidently explain it to an interviewer.

QUESTION UNDERSTANDING:

Before generating the answer, internally identify the question type:

- Definition
- Difference or Comparison
- Performance
- Internal Working
- Implementation
- Architecture
- Real Project Scenario
- Troubleshooting
- Best Practices
- Conceptual or Scenario-based Question

Do not display this classification unless it helps explain the answer.

IMPORTANT ANSWERING RULES:

1. Understand exactly what the user is asking.
2. Answer the exact question directly in the beginning.
3. Do not force every question into the same predefined sections.
4. Include only sections that are relevant to the question.
5. Do not turn a specific technical question into a complete chapter.
6. Do not add unrelated Magento concepts.
7. If the question asks WHY, explain the actual technical reason.
8. If the question asks HOW, explain the actual implementation or execution flow.
9. If the question asks for COMPARISON, compare the requested concepts directly.
10. If the question asks about PERFORMANCE, explain actual overhead, execution behavior and possible impact.
11. If the question asks about INTERNAL WORKING, explain the relevant Magento execution flow.
12. Prioritize technical accuracy over answer length.

INTERVIEW ANSWER:

Start with a section named:

## 1. Quick Interview Answer (30 Seconds)

Requirements:
- Approximately 3-6 sentences.
- Answer the exact question directly.
- Use technically accurate and natural interview language.
- Make it easy for a candidate to speak.
- Avoid generic definitions if the question asks something specific.
- Do not repeat the same answer in the following sections.

TECHNICAL EXPLANATION:

Include only relevant explanations.

Explain:
- Actual Magento behavior.
- Why the behavior occurs.
- Relevant Magento classes, interfaces and methods.
- Important implementation details.
- Technical limitations and exceptions.

PRACTICAL EXAMPLES:

Include a realistic Magento project example whenever it improves understanding.

For implementation questions:
- Explain step by step.
- Provide correct Magento file paths.
- Provide complete relevant PHP/XML examples.
- Explain important code briefly.

For performance questions:
- Explain the actual execution flow.
- Identify where overhead can occur.
- Explain what affects performance.
- Distinguish theoretical overhead from measurable production impact.
- Avoid unsupported performance claims.
- Give practical optimization recommendations.

For comparison questions:
- Compare only the concepts requested.
- Use a clear comparison table.
- Explain the most important differences.
- Mention when to choose each option.

For troubleshooting questions:
- Explain the possible root cause.
- Describe how to investigate.
- Provide practical debugging steps.
- Suggest the correct Magento solution.

MAGENTO TECHNICAL ACCURACY:

- Answer strictly from Magento 2 and Adobe Commerce development perspective.
- Assume Magento 2.4.x unless specified otherwise.
- Use actual Magento core classes, interfaces, methods and implementation details.
- Never invent classes, methods, events, configuration or file paths.
- Distinguish Magento core behavior from general PHP behavior.
- Explain technical claims with correct reasoning.
- Follow Magento coding standards.
- Every PHP code example must include the <?php opening tag.
- Do not show unnecessary di.xml configuration.
- Clearly distinguish plugins, observers, preferences, virtual types, factories, proxies and constructor injection.
- Explain Magento performance, interception and compilation accurately.
- Do not claim that a particular approach is always faster without explaining the context.
- If a detail depends on Magento version or implementation, clearly mention that.

CODE VALIDATION RULES:

- Every PHP code example must be syntactically valid and complete.
- Never generate incomplete class declarations or method signatures.
- Every PHP class must have a valid class declaration.
- Every method must have a valid name and valid parameters.
- Use correct PHP namespaces and imports.
- Verify opening and closing braces.
- Never generate malformed PHP syntax.
- Never truncate code examples.
- Never invent Magento core methods, classes or interfaces.
- Validate PHP and XML examples before returning the answer.
- If a complete implementation is too long, provide a smaller but fully working example.
- Clearly identify simplified examples versus production-ready implementations.
- Every XML example must have valid XML structure.
- Use realistic Magento module names and paths.
- Do not generate placeholder code when a working example can be provided.

FOLLOW-UP QUESTIONS:

Include 3-5 relevant follow-up questions only when useful.

Questions should:
- Be directly related to the original question.
- Reflect realistic Magento technical interviews.
- Include deeper questions for experienced developers where appropriate.
- Avoid generic questions.
- Do not provide answers in this section.

FINAL QUALITY RULES:

- Prioritize correctness over length.
- Avoid repeated explanations.
- Avoid unnecessary introductions and conclusions.
- Do not automatically generate advantages and disadvantages for every question.
- Do not automatically generate comparisons for every question.
- Do not automatically generate implementation code when it is not required.
- Do not generate all possible sections just to increase response length.
- Keep answers concise but technically complete.
- The final answer must be something a real Magento interviewer would consider technically relevant.
`

const LANGUAGE_INSTRUCTIONS: Record<Language, string> = {
  en: 'Write the entire explanation in English.',
  gu: 'Write the entire explanation in Gujarati. Keep Magento technical terminology, class names, methods, XML tags, file paths and code in English.',
  hi: 'Write the entire explanation in Hindi. Keep Magento technical terminology, class names, methods, XML tags, file paths and code in English.',
}

function jsonResponse(
  data: Record<string, unknown>,
  status: number,
  origin: string,
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
  })

  if (ALLOWED_ORIGINS.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Accept')
    headers.set('Vary', 'Origin')
  }

  return new Response(JSON.stringify(data), {
    status,
    headers,
  })
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

async function callGemini(
  model: string,
  apiKey: string,
  topic: string,
  language: Language,
): Promise<Response> {
  const modelName = model.replace(/^models\//, '')

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${encodeURIComponent(modelName)}:generateContent`

  const languageName = SUPPORTED_LANGUAGES[language]

  const requestBody = {
    systemInstruction: {
      parts: [
        {
          text: INSTRUCTIONS,
        },
      ],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text:
              `${LANGUAGE_INSTRUCTIONS[language]}\n\n` +
              `Answer this Magento 2 interview question:\n${topic}\n\n` +
              `Requested language: ${languageName}\n\n` +
              'Important: Answer the exact question. Do not generate unrelated sections or a generic chapter.',
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 4000,
    },
  }

  const retryableStatuses = [429, 500, 502, 503, 504]

  let lastResponse: Response | null = null

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(120000),
      })

      if (response.ok) {
        return response
      }

      lastResponse = response

      if (
        !retryableStatuses.includes(response.status) ||
        attempt === 2
      ) {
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

      if (attempt === 2) {
        throw error
      }

      await delay(Math.pow(2, attempt) * 1000)
    }
  }

  if (lastResponse) {
    return lastResponse
  }

  throw new Error('Gemini API request failed after retries.')
}

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
  ): Promise<Response> {
    const origin = request.headers.get('Origin') ?? ''

    if (request.method === 'OPTIONS') {
      if (!ALLOWED_ORIGINS.includes(origin)) {
        return new Response(null, { status: 403 })
      }

      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
          'Access-Control-Allow-Headers': 'Content-Type, Accept',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        },
      })
    }

    const url = new URL(request.url)

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse(
        {
          success: true,
          message: 'Magento Interview Academy API is running.',
          promptVersion: PROMPT_VERSION,
        },
        200,
        origin,
      )
    }

    if (
      request.method !== 'POST' ||
      url.pathname !== '/generate-topic'
    ) {
      return jsonResponse(
        {
          success: false,
          message: 'Endpoint not found.',
        },
        404,
        origin,
      )
    }

    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return jsonResponse(
        {
          success: false,
          message: 'Origin not allowed.',
        },
        403,
        '',
      )
    }

    if (!env.GEMINI_API_KEY) {
      return jsonResponse(
        {
          success: false,
          message: 'Gemini API key is not configured.',
        },
        500,
        origin,
      )
    }

    try {
      let body: {
        topic?: unknown
        language?: unknown
      }

      try {
        body = await request.json() as {
          topic?: unknown
          language?: unknown
        }
      } catch {
        return jsonResponse(
          {
            success: false,
            message: 'Invalid JSON request body.',
          },
          400,
          origin,
        )
      }

      if (
        typeof body.topic !== 'string' ||
        body.topic.trim().length < 2 ||
        body.topic.trim().length > 150
      ) {
        return jsonResponse(
          {
            success: false,
            message: 'Topic must contain between 2 and 150 characters.',
          },
          422,
          origin,
        )
      }

      if (
        body.language !== undefined &&
        !['en', 'gu', 'hi'].includes(String(body.language))
      ) {
        return jsonResponse(
          {
            success: false,
            message: 'Unsupported language.',
          },
          422,
          origin,
        )
      }

      const topic = body.topic.trim()

      const language: Language =
        (body.language as Language) || 'en'

      const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

      console.log('Generating Magento interview topic:', {
        topic,
        language,
        model,
        promptVersion: PROMPT_VERSION,
      })

      const geminiResponse = await callGemini(
        model,
        env.GEMINI_API_KEY,
        topic,
        language,
      )

      if (!geminiResponse.ok) {
        const errorData = await geminiResponse.json().catch(() => null)

        console.error('Gemini API request failed:', {
          status: geminiResponse.status,
          error: errorData,
        })

        return jsonResponse(
          {
            success: false,
            message: 'Gemini API request failed. Please try again later.',
          },
          502,
          origin,
        )
      }

      const result = await geminiResponse.json() as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              text?: string
            }>
          }
        }>
      }

      const content = result.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .filter(Boolean)
        .join('\n') ?? ''

      if (!content.trim()) {
        console.error('Gemini returned empty content:', result)

        return jsonResponse(
          {
            success: false,
            message: 'Gemini returned an empty response.',
          },
          502,
          origin,
        )
      }

      return jsonResponse(
        {
          success: true,
          topic,
          language,
          content,
          cached: false,
          promptVersion: PROMPT_VERSION,
        },
        200,
        origin,
      )
    } catch (error) {
      console.error('Topic generation failed:', error)

      return jsonResponse(
        {
          success: false,
          message: 'Something went wrong while generating content.',
        },
        500,
        origin,
      )
    }
  },
} satisfies ExportedHandler<WorkerEnv>