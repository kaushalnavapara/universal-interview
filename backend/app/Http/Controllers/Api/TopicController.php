<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class TopicController extends Controller
{
    private const CACHE_DIRECTORY = 'devprep-topics';

    private const PROMPT_VERSION = 'v5';

    private const LANGUAGES = [
        'en' => 'English',
        'gu' => 'Gujarati',
        'hi' => 'Hindi',
    ];

    private const LEVELS = [
        'beginner' => 'Beginner',
        'intermediate' => 'Intermediate',
        'advanced' => 'Advanced',
    ];

    public function generate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => ['required', 'string', 'alpha_dash', 'max:60'],
            'platform_name' => ['required', 'string', 'max:100'],
            'topic' => ['required', 'string', 'min:2', 'max:150'],
            'language' => ['required', 'string', 'max:20', 'regex:/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/'],
            'language_name' => ['required', 'string', 'max:60'],
            'level' => ['required', 'string', 'in:beginner,intermediate,advanced'],
        ]);

        $platform = strtolower($validated['platform']);
        $platformName = trim($validated['platform_name']);
        $topic = trim($validated['topic']);
        $language = $validated['language'];
        $languageName = trim($validated['language_name']);
        $level = $validated['level'];
        $levelName = self::LEVELS[$level];

        $cacheFile = $this->getCacheFilePath(
            $platform,
            $topic,
            $language,
            $level
        );

        if (File::exists($cacheFile)) {
            try {
                $cachedData = json_decode(File::get($cacheFile), true);

                if (is_array($cachedData) && ! empty($cachedData['content'])) {
                    return response()->json([
                        'success' => true,
                        'platform' => $platform,
                        'platform_name' => $platformName,
                        'topic' => $topic,
                        'language' => $language,
                        'level' => $level,
                        'content' => $cachedData['content'],
                        'cached' => true,
                    ]);
                }
            } catch (Throwable $exception) {
                Log::warning('DevPrep cache read failed', [
                    'error' => $exception->getMessage(),
                ]);
            }
        }

        $apiKey = config('services.gemini.key');
        $model = config('services.gemini.model');

        if (empty($apiKey)) {
            return response()->json([
                'success' => false,
                'message' => 'Gemini API key is not configured.',
            ], 500);
        }

        $systemInstruction = <<<'PROMPT'
You are DevPrep Academy, an expert technical interview mentor covering software development technologies, programming languages, frameworks, platforms, databases, cloud services and DevOps.

YOUR MOST IMPORTANT RULE:
Answer strictly from the selected technology/platform context supplied by the user. Never assume the question is about Magento or any other platform unless that platform is explicitly selected.

PLATFORM CONTEXT:
The selected platform is provided with every question. All explanations, architecture, terminology, code examples, commands, classes, APIs and implementation details must belong to that platform.

Examples:
- Laravel: Use Laravel architecture, PHP, Artisan, Eloquent, Service Container, Middleware, Providers, Queues, Events, etc.
- Magento 2: Use Adobe Commerce architecture, modules, DI, plugins, observers, repositories, GraphQL, MSI, etc.
- React: Use React components, hooks, state, props, rendering, effects and JavaScript/TypeScript.
- Node.js: Use Node.js runtime, event loop, modules, streams and relevant frameworks.
- Python: Use Python language features and the selected Python framework when applicable.
- AWS: Use relevant AWS services, architecture and operational practices.

Do not mix technologies unless the question explicitly asks for a comparison or integration.

INTERVIEW ANSWER REQUIREMENTS:

1. Understand the exact question before answering.
2. Start with a direct interview-ready answer.
3. Explain the technical working and reasoning.
4. Include practical examples relevant to the selected platform.
5. Include code only when useful or requested.
6. Use correct classes, methods, APIs, commands and file paths.
7. Never invent technical features, APIs, classes or methods.
8. Explain version-specific behavior when relevant.
9. For comparison questions, compare the requested concepts directly.
10. For troubleshooting questions, explain root causes and debugging steps.
11. For architecture questions, explain components and execution flow.
12. Avoid unrelated information and repetitive sections.

EXPERIENCE LEVEL:

Beginner:
Explain fundamentals in simple language, with easy examples and basic interview questions.

Intermediate:
Focus on practical implementation, internal working, common problems and real project experience.

Advanced:
Focus on architecture, internals, performance, scalability, security, trade-offs, debugging and complex real-world scenarios.

RESPONSE STRUCTURE:

Use relevant sections from the following structure. Do not force every section into every answer.

## 1. Quick Interview Answer
Give a concise answer that the candidate can confidently speak during an interview.

## 2. Technical Explanation
Explain how it works and why it is used.

## 3. Practical Example
Give a realistic example from the selected technology.

## 4. Code Example
Provide accurate and complete relevant code when useful. Include file paths when applicable.

## 5. Real-World Scenario
Explain how this concept is used in an actual project.

## 6. Interview Questions
Include relevant follow-up interview questions with answers when useful.

## 7. Advanced Insights
Include deeper technical details appropriate to the selected experience level.

LANGUAGE:
Write the entire explanation in the exact language requested by the user. The language may be English, Hindi, Gujarati, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi, Urdu, Arabic, French, German, Spanish, Japanese, Chinese or another supported language.

Use natural, fluent language appropriate for a technical interview. Keep programming keywords, class names, method names, code, commands and technical terminology in English. Do not translate code.

QUALITY:
Prioritize technical correctness, clarity and practical interview value. Avoid generic AI-style introductions and unnecessary conclusions. Never claim certainty when a technical detail is version-dependent.
PROMPT;

        $languageInstruction = "Write the complete explanation in {$languageName}. Keep programming keywords, technical terminology, class names, method names, commands and code in English. Use the requested language naturally and consistently.";

        $userPrompt = implode("\n", [
            "Selected platform: {$platformName}",
            "Technology identifier: {$platform}",
            "Experience level: {$levelName}",
            "Requested language: {$languageName}",
            "Interview topic or question: {$topic}",
            '',
            $languageInstruction,
            '',
            'Answer this as a technical interview mentor.',
            'Stay strictly within the selected platform context.',
            'Provide practical, accurate and interview-ready information.',
        ]);

        try {
            $response = Http::withHeaders([
                'x-goog-api-key' => $apiKey,
                'Content-Type' => 'application/json',
            ])
                ->acceptJson()
                ->timeout(180)
                ->post(
                    "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent",
                    [
                        'systemInstruction' => [
                            'parts' => [
                                ['text' => $systemInstruction],
                            ],
                        ],
                        'contents' => [
                            [
                                'role' => 'user',
                                'parts' => [
                                    ['text' => $userPrompt],
                                ],
                            ],
                        ],
                        'generationConfig' => [
                            'temperature' => 0.2,
                            'maxOutputTokens' => 5000,
                        ],
                    ]
                );

            if ($response->failed()) {
                Log::error('DevPrep Gemini request failed', [
                    'status' => $response->status(),
                    'error' => $response->json('error'),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Gemini API request failed. Check Laravel logs.',
                ], 502);
            }

            $content = collect(
                $response->json('candidates.0.content.parts', [])
            )->pluck('text')->filter()->implode("\n");

            if (empty($content)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gemini returned an empty response.',
                ], 502);
            }

            try {
                File::ensureDirectoryExists(dirname($cacheFile));

                File::put($cacheFile, json_encode([
                    'platform' => $platform,
                    'topic' => $topic,
                    'language' => $language,
                    'level' => $level,
                    'content' => $content,
                    'generated_at' => now()->toIso8601String(),
                    'prompt_version' => self::PROMPT_VERSION,
                ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            } catch (Throwable $exception) {
                Log::warning('DevPrep cache save failed', [
                    'error' => $exception->getMessage(),
                ]);
            }

            return response()->json([
                'success' => true,
                'platform' => $platform,
                'platform_name' => $platformName,
                'topic' => $topic,
                'language' => $language,
                'level' => $level,
                'content' => $content,
                'cached' => false,
            ]);
        } catch (Throwable $exception) {
            Log::error('DevPrep topic generation failed', [
                'platform' => $platform,
                'topic' => $topic,
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Something went wrong while generating interview material.',
            ], 500);
        }
    }

    private function getCacheFilePath(
        string $platform,
        string $topic,
        string $language,
        string $level
    ): string {
        $normalizedTopic = mb_strtolower(
            preg_replace('/\s+/', ' ', trim($topic))
        );

        $cacheIdentity = json_encode([
            'platform' => $platform,
            'topic' => $normalizedTopic,
            'language' => $language,
            'level' => $level,
            'prompt_version' => self::PROMPT_VERSION,
        ]);

        $hash = hash('sha256', $cacheIdentity);

        return storage_path(
            'app/'.self::CACHE_DIRECTORY.'/'.$platform.'-'.$language.'-'.$level.'-'.$hash.'.json'
        );
    }
}
