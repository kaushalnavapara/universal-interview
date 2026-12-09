import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Language = string
type Level = 'beginner' | 'intermediate' | 'advanced'

type Platform = {
  id: string
  name: string
  icon: string
  category: string
}

const platforms: Platform[] = [
  { id: 'laravel', name: 'Laravel', icon: '🔴', category: 'Backend' },
  { id: 'magento', name: 'Magento 2', icon: '🛍️', category: 'E-commerce' },
  { id: 'php', name: 'PHP', icon: '🐘', category: 'Language' },
  { id: 'react', name: 'React.js', icon: '⚛️', category: 'Frontend' },
  { id: 'nodejs', name: 'Node.js', icon: '🟢', category: 'Backend' },
  { id: 'python', name: 'Python', icon: '🐍', category: 'Language' },
  { id: 'javascript', name: 'JavaScript', icon: '🟨', category: 'Language' },
  { id: 'typescript', name: 'TypeScript', icon: '🔷', category: 'Language' },
  { id: 'java', name: 'Java', icon: '☕', category: 'Language' },
  { id: 'angular', name: 'Angular', icon: '🔺', category: 'Frontend' },
  { id: 'vue', name: 'Vue.js', icon: '💚', category: 'Frontend' },
  { id: 'wordpress', name: 'WordPress', icon: '📰', category: 'CMS' },
  { id: 'shopify', name: 'Shopify', icon: '🛒', category: 'E-commerce' },
  { id: 'aws', name: 'AWS', icon: '☁️', category: 'Cloud' },
  { id: 'mysql', name: 'MySQL', icon: '🗄️', category: 'Database' },
  { id: 'postgresql', name: 'PostgreSQL', icon: '🐘', category: 'Database' },
  { id: 'docker', name: 'Docker', icon: '🐳', category: 'DevOps' },
  { id: 'kubernetes', name: 'Kubernetes', icon: '☸️', category: 'DevOps' },
  { id: 'git', name: 'Git', icon: '🌿', category: 'Tools' },
  { id: 'html-css', name: 'HTML & CSS', icon: '🎨', category: 'Frontend' },
  { id: 'other', name: 'Other Technology', icon: '➕', category: 'Custom' },
]

const languages: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिंदी', flag: '🇮🇳' },
  { code: 'gu', label: 'ગુજરાતી', flag: '🇮🇳' },
]

const otherLanguages: { code: Language; label: string }[] = [
  { code: 'mr', label: 'Marathi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'ur', label: 'Urdu' },
  { code: 'or', label: 'Odia' },
  { code: 'as', label: 'Assamese' },
  { code: 'ne', label: 'Nepali' },
  { code: 'sa', label: 'Sanskrit' },
  { code: 'ar', label: 'Arabic' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'es', label: 'Spanish' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'it', label: 'Italian' },
  { code: 'ru', label: 'Russian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'zh-TW', label: 'Chinese (Traditional)' },
  { code: 'id', label: 'Indonesian' },
  { code: 'th', label: 'Thai' },
  { code: 'tr', label: 'Turkish' },
  { code: 'vi', label: 'Vietnamese' },
  { code: 'nl', label: 'Dutch' },
  { code: 'pl', label: 'Polish' },
  { code: 'fa', label: 'Persian' },
]

const allLanguages = [...languages, ...otherLanguages]

const levels: { id: Level; name: string; description: string; icon: string }[] = [
  { id: 'beginner', name: 'Beginner', description: 'Build strong fundamentals', icon: '🌱' },
  { id: 'intermediate', name: 'Intermediate', description: 'Practical development skills', icon: '⚡' },
  { id: 'advanced', name: 'Advanced', description: 'Architecture and deep concepts', icon: '🚀' },
]

const commonTopics = [
  'OOP Concepts',
  'SOLID Principles',
  'Design Patterns',
  'REST API',
  'Authentication & Authorization',
  'Database Concepts',
  'Caching',
  'Security Best Practices',
  'Performance Optimization',
  'Git & Version Control',
]

const platformTopics: Record<string, string[]> = {
  laravel: [
    'Service Container', 'Service Providers', 'Middleware', 'Eloquent ORM',
    'Artisan Commands', 'Events & Listeners', 'Queues & Jobs', 'Laravel Sanctum',
    'Policies & Gates', 'API Resources', 'Task Scheduling', 'Route Model Binding',
  ],
  magento: [
    'Dependency Injection', 'Plugins & Interceptors', 'Observers & Events',
    'Repositories', 'Factories & Proxies', 'di.xml Configuration',
    'GraphQL', 'REST API', 'Checkout Customization', 'MSI Inventory',
    'Indexers & Cron', 'Cache Management', 'Adobe Commerce B2B',
  ],
  php: [
    'OOP Concepts', 'Traits & Interfaces', 'Abstract Classes',
    'Namespaces', 'Composer & Autoloading', 'PHP 8 Features',
    'Generators', 'Exception Handling', 'Type Declarations',
    'Sessions & Cookies', 'PHP Performance', 'Memory Management',
  ],
  react: [
    'Components & Props', 'State Management', 'React Hooks',
    'useState & useEffect', 'Context API', 'Virtual DOM',
    'React Router', 'Redux Toolkit', 'Custom Hooks',
    'React Performance', 'Memoization', 'Server Components',
  ],
  nodejs: [
    'Event Loop', 'Async/Await', 'Promises', 'Node.js Streams',
    'Express.js Middleware', 'Event Emitters', 'Clustering',
    'Worker Threads', 'NPM & Package Management', 'REST API',
    'Authentication', 'Error Handling',
  ],
  python: [
    'OOP Concepts', 'Decorators', 'Generators & Iterators',
    'List Comprehensions', 'GIL', 'Exception Handling',
    'Lambda Functions', 'Asyncio', 'Python Memory Management',
    'Virtual Environments', 'Django & Flask', 'Data Structures',
  ],
  javascript: [
    'Closures', 'Hoisting', 'Event Loop', 'Promises',
    'Async/Await', 'Prototypes & Inheritance', 'Scope & Shadowing',
    'ES6 Features', 'Debouncing & Throttling', 'Event Delegation',
    'Array Methods', 'Memory Management',
  ],
  typescript: [
    'Types vs Interfaces', 'Generics', 'Union & Intersection Types',
    'Type Narrowing', 'Utility Types', 'Enums',
    'Decorators', 'Type Guards', 'Advanced Types',
    'tsconfig.json', 'Modules', 'Async/Await',
  ],
  java: [
    'OOP Concepts', 'Collections Framework', 'Multithreading',
    'JVM Architecture', 'Garbage Collection', 'Exception Handling',
    'Streams API', 'Lambda Expressions', 'Spring Boot',
    'Dependency Injection', 'JPA & Hibernate', 'Concurrency',
  ],
  angular: [
    'Components', 'Directives', 'Services & Dependency Injection',
    'RxJS & Observables', 'Angular Lifecycle Hooks', 'Routing',
    'Reactive Forms', 'Change Detection', 'Signals',
    'Lazy Loading', 'Guards & Interceptors', 'NgRx',
  ],
  vue: [
    'Vue Components', 'Composition API', 'Options API',
    'Reactivity System', 'Computed & Watchers', 'Props & Emits',
    'Vue Router', 'Pinia State Management', 'Lifecycle Hooks',
    'Directives', 'Slots', 'Performance Optimization',
  ],
  wordpress: [
    'WordPress Hooks', 'Actions & Filters', 'Custom Post Types',
    'Custom Taxonomies', 'WP_Query', 'Theme Development',
    'Plugin Development', 'REST API', 'Shortcodes',
    'Database Structure', 'Security', 'WooCommerce',
  ],
  shopify: [
    'Liquid Templates', 'Shopify Themes', 'Storefront API',
    'Admin API', 'Metafields & Metaobjects', 'Webhooks',
    'Shopify Apps', 'Checkout Extensibility', 'Hydrogen',
    'Cart & Product APIs', 'App Authentication', 'Shopify Functions',
  ],
  aws: [
    'EC2', 'S3', 'Lambda', 'IAM & Policies',
    'VPC & Networking', 'RDS', 'CloudFront',
    'Load Balancing', 'Auto Scaling', 'SQS & SNS',
    'API Gateway', 'CloudWatch',
  ],
  mysql: [
    'SQL Joins', 'Indexes', 'Transactions & ACID',
    'Normalization', 'Query Optimization', 'Stored Procedures',
    'Triggers', 'Views', 'Locks & Deadlocks',
    'Replication', 'Partitioning', 'EXPLAIN',
  ],
  postgresql: [
    'Indexes', 'Joins', 'Transactions & MVCC',
    'JSONB', 'CTEs', 'Window Functions',
    'Query Optimization', 'Partitioning', 'Replication',
    'Locks & Deadlocks', 'Stored Procedures', 'EXPLAIN ANALYZE',
  ],
  docker: [
    'Images & Containers', 'Dockerfile', 'Docker Compose',
    'Volumes', 'Networks', 'Multi-stage Builds',
    'Container Security', 'Image Optimization',
    'Docker Registry', 'Container Lifecycle',
  ],
  kubernetes: [
    'Pods', 'Deployments', 'Services',
    'ConfigMaps & Secrets', 'Ingress', 'Namespaces',
    'Persistent Volumes', 'Helm Charts', 'Autoscaling',
    'Probes & Health Checks', 'RBAC', 'Troubleshooting',
  ],
  git: [
    'Git Workflow', 'Merge vs Rebase', 'Cherry-pick',
    'Reset vs Revert', 'Branching Strategies', 'Stash',
    'Conflict Resolution', 'Interactive Rebase',
    'Git Hooks', 'Pull Requests',
  ],
  'html-css': [
    'Semantic HTML', 'CSS Box Model', 'Flexbox',
    'CSS Grid', 'Positioning', 'Specificity',
    'Responsive Design', 'Media Queries', 'Accessibility',
    'CSS Variables', 'Animations', 'BEM',
  ],
}

const getPlatformTopics = (platformId: string) =>
  platformTopics[platformId] || [
    'Core Concepts', 'Architecture', 'Configuration',
    'Best Practices', 'Performance Optimization',
    'Security', 'Common Interview Questions',
]

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

function App() {
  const [platform, setPlatform] = useState(() => localStorage.getItem('devprep-platform') || 'laravel')
  const [language, setLanguage] = useState<Language>(() => {
    return localStorage.getItem('devprep-language') || 'en'
  })
  const [level, setLevel] = useState<Level>(() => {
    const saved = localStorage.getItem('devprep-level')
    return saved === 'beginner' || saved === 'intermediate' || saved === 'advanced' ? saved : 'intermediate'
  })
  const [customTechnology, setCustomTechnology] = useState('')
  const [topic, setTopic] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [cached, setCached] = useState(false)

  const selectedPlatform = platforms.find((item) => item.id === platform) || platforms[0]
  const isOtherTechnology = platform === 'other'
  const customPlatformName = customTechnology.trim()
  const effectivePlatformName = isOtherTechnology ? customPlatformName : selectedPlatform.name
  const effectivePlatformId = isOtherTechnology
    ? customPlatformName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'other'
    : selectedPlatform.id

  useEffect(() => {
    localStorage.setItem('devprep-platform', platform)
    localStorage.setItem('devprep-language', language)
    localStorage.setItem('devprep-level', level)
  }, [platform, language, level])

  const handleClear = () => {
    setTopic('')
    setContent('')
    setError('')
    setCached(false)
    setHasSearched(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearch = async (selectedTopic?: string) => {
    const searchTopic = (selectedTopic ?? topic).trim()

    if (!searchTopic || loading || (isOtherTechnology && !customPlatformName)) return

    setTopic(searchTopic)
    setContent('')
    setError('')
    setCached(false)
    setHasSearched(true)
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/generate-topic`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          platform: effectivePlatformId,
          platform_name: effectivePlatformName,
          topic: searchTopic,
          language,
          language_name: allLanguages.find((item) => item.code === language)?.label || language,
          level,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to generate interview material.')
      }

      setContent(data.content)
      setCached(data.cached === true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <button onClick={handleClear} className="flex items-center gap-3 text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-2xl shadow-lg shadow-indigo-200">
              🧠
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">PrepMind AI</h1>
              <p className="text-[11px] font-medium tracking-wide text-slate-500">UNIVERSAL INTERVIEW PREPARATION</p>
            </div>
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 sm:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
            Gemini AI Powered
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        {!hasSearched && (
          <>
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-violet-900 px-6 py-8 text-white shadow-lg sm:px-9 sm:py-10">
              <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />
              <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-indigo-100">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    AI-POWERED INTERVIEW PREPARATION
                  </span>
                  <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Prepare Smarter.
                    <span className="text-indigo-300"> Interview Better.</span>
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100">
                    Explore 20+ technologies, learn in 33 languages and prepare at your own level — from beginner to advanced.
                  </p>
                </div>
                <div className="relative flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center md:flex-col md:items-start">
                  <button
                    onClick={() => document.getElementById('technology-selection')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 shadow-md transition hover:-translate-y-0.5 hover:bg-indigo-50"
                  >
                    Start Preparing <span className="text-lg">→</span>
                  </button>
                  <span className="text-xs font-medium text-indigo-200">✨ Created by Kaushal Patel · Powered by Gemini AI</span>
                </div>
              </div>
            </section>

            <section id="technology-selection" className="mt-10 scroll-mt-8">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Step 01</p>
                  <h3 className="mt-1 text-2xl font-extrabold">Choose your technology</h3>
                  <p className="mt-1 text-sm text-slate-500">Which platform are you preparing for?</p>
                </div>
                <span className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm">
                  {platforms.length} technologies
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {platforms.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setPlatform(item.id)}
                    className={`group rounded-2xl border p-4 text-left transition-all hover:-translate-y-1 hover:shadow-lg ${
                      platform === item.id
                        ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100 ring-2 ring-indigo-200'
                        : 'border-slate-200 bg-white hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{item.icon}</span>
                      {platform === item.id && <span className="text-sm font-bold text-indigo-600">✓</span>}
                    </div>
                    <p className="mt-4 text-sm font-bold">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.category}</p>
                  </button>
                ))}
              </div>
              {isOtherTechnology && (
                <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
                  <label htmlFor="custom-technology" className="mb-2 block text-sm font-bold text-slate-800">
                    Enter your technology name
                  </label>
                  <input
                    id="custom-technology"
                    type="text"
                    value={customTechnology}
                    onChange={(event) => setCustomTechnology(event.target.value)}
                    maxLength={100}
                    placeholder="e.g. Flutter, Salesforce, .NET, Django, Ruby on Rails"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Enter any programming language, framework, platform or technology.
                  </p>
                </div>
              )}
            </section>

            <section className="mt-10 grid gap-8 lg:grid-cols-2">
              <div>
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Step 02</p>
                  <h3 className="mt-1 text-xl font-extrabold">Choose your language</h3>
                  <p className="mt-1 text-sm text-slate-500">Select the language for your explanations.</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {languages.map((item) => (
                    <button
                      key={item.code}
                      onClick={() => setLanguage(item.code)}
                      className={`rounded-2xl border p-4 text-center transition ${
                        language === item.code
                          ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100'
                          : 'border-slate-200 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <span className="text-2xl">{item.flag}</span>
                      <p className="mt-2 text-sm font-bold">{item.label}</p>
                      {language === item.code && <p className="mt-1 text-[10px] font-bold text-indigo-600">SELECTED</p>}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <label htmlFor="other-language" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                    Or choose another language
                  </label>
                  <select
                    id="other-language"
                    value={otherLanguages.some((item) => item.code === language) ? language : ''}
                    onChange={(event) => {
                      if (event.target.value) setLanguage(event.target.value)
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                  >
                    <option value="">Select another language...</option>
                    {otherLanguages.map((item) => (
                      <option key={item.code} value={item.code}>{item.label}</option>
                    ))}
                  </select>
                  {otherLanguages.some((item) => item.code === language) && (
                    <p className="mt-2 text-xs font-semibold text-indigo-600">
                      Selected language: {allLanguages.find((item) => item.code === language)?.label}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Step 03</p>
                  <h3 className="mt-1 text-xl font-extrabold">Your experience level</h3>
                  <p className="mt-1 text-sm text-slate-500">Get answers tailored to your knowledge.</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {levels.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setLevel(item.id)}
                      className={`rounded-2xl border p-3 text-center transition ${
                        level === item.id
                          ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100'
                          : 'border-slate-200 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <p className="mt-2 text-xs font-bold sm:text-sm">{item.name}</p>
                      <p className="mt-1 hidden text-[10px] leading-4 text-slate-500 sm:block">{item.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Step 04</p>
                <h3 className="mt-1 text-2xl font-extrabold">What do you want to learn?</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Search any topic or ask a technical interview question.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔎</span>
                  <input
                    id="interview-topic"
                    type="text"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') handleSearch()
                    }}
                    placeholder={`Search any ${effectivePlatformName || 'technology'} topic...`}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>
                <button
                  onClick={() => handleSearch()}
                  disabled={!topic.trim() || loading || (isOtherTechnology && !customPlatformName)}
                  className="rounded-xl bg-indigo-600 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Generate Answer →
                </button>
              </div>

              <div className="mt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Popular {isOtherTechnology && customTechnology.trim() ? customTechnology.trim() : selectedPlatform.name} Interview Topics
                </p>
                <div className="flex flex-wrap gap-2">
                  {getPlatformTopics(platform).map((item) => (
                    <button
                      key={item}
                      onClick={() => handleSearch(item)}
                      className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100"
                    >
                      {item}
                    </button>
                  ))}
                </div>
                {isOtherTechnology && (
                  <p className="mt-3 text-xs text-slate-500">
                    For {customPlatformName || 'your technology'}, search any topic directly. Gemini will use your technology as the answer context.
                  </p>
                )}
                <p className="mb-3 mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Common Interview Concepts
                </p>
                <div className="flex flex-wrap gap-2">
                  {commonTopics.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleSearch(item)}
                      className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {hasSearched && (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Interview preparation</p>
                <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">{topic}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{selectedPlatform.icon} {effectivePlatformName}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{allLanguages.find((item) => item.code === language)?.label}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">{level}</span>
                </div>
              </div>
              <button onClick={handleClear} disabled={loading} className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50">
                ← New Search
              </button>
            </div>

            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') handleSearch()
                  }}
                  placeholder={`Search another ${effectivePlatformName} topic...`}
                  className="min-w-0 flex-1 rounded-xl bg-slate-50 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <button onClick={() => handleSearch()} disabled={!topic.trim() || loading || (isOtherTechnology && !customPlatformName)} className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
                  Search
                </button>
              </div>
            </section>
          </>
        )}

        {loading && (
          <section className="mt-8 rounded-3xl border border-indigo-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
              🤖
            </div>
            <div className="mx-auto mt-5 h-7 w-7 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            <h3 className="mt-5 text-lg font-extrabold">Preparing your interview answer</h3>
            <p className="mt-2 text-sm text-slate-500">
              Gemini AI is analyzing {effectivePlatformName} and generating practical explanations...
            </p>
            <p className="mt-2 text-xs text-slate-400">This may take a few moments.</p>
          </section>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-bold">Unable to generate answer</p>
            <p className="mt-2 text-sm">{error}</p>
            <button onClick={() => handleSearch()} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700">
              Try Again
            </button>
          </div>
        )}

        {content && !loading && (
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">AI Generated Interview Notes</p>
                <h3 className="mt-1 text-lg font-extrabold">{effectivePlatformName} · {topic}</h3>
              </div>
              <span className={`rounded-full px-3 py-2 text-xs font-bold ${cached ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}`}>
                {cached ? '⚡ Cached Result' : '✦ Gemini Generated'}
              </span>
            </div>
            <article className="markdown-content p-5 sm:p-9">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </article>
          </section>
        )}

        <footer className="mt-12 border-t border-slate-200 py-8 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl">🧠</span>
            <p className="text-base font-extrabold tracking-tight text-slate-800">PrepMind AI</p>
          </div>
          <p className="mt-2 text-sm font-medium text-slate-500">Learn smarter. Prepare better. Build your future.</p>
          <p className="mt-3 text-xs font-medium text-slate-400">✨ Created by Kaushal Patel · Powered by Gemini AI</p>
        </footer>
      </div>
    </main>
  )
}

export default App
