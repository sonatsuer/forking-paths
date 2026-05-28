import type { TreeNode } from '@/types/tree'

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta'

export interface GeminiModelInfo {
  id: string    // e.g. 'gemini-2.0-flash'  (without 'models/' prefix)
  label: string // e.g. 'Gemini 2.0 Flash'
}

interface ModelsListResponse {
  models?: Array<{
    name: string
    displayName?: string
    supportedGenerationMethods?: string[]
  }>
  error?: { code: number; message: string }
}

/**
 * Fetch the models available for this API key that support generateContent.
 * Returns an empty array on any error so the caller can fall back gracefully.
 */
export async function fetchModels(apiKey: string): Promise<GeminiModelInfo[]> {
  let response: Response
  try {
    // Key as query parameter — required by Google's REST API
    response = await fetch(
      `${BASE_URL}/models?key=${encodeURIComponent(apiKey)}`,
    )
  } catch {
    return []
  }

  const data: ModelsListResponse = await response.json()
  if (data.error || !data.models) return []

  return data.models
    .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
    .map(m => ({
      id:    m.name.replace(/^models\//, ''),
      label: m.displayName ?? m.name,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

interface GeminiContent {
  role: 'user' | 'model'
  parts: Array<{ text: string }>
}

interface GeminiRequest {
  systemInstruction?: { parts: Array<{ text: string }> }
  contents: GeminiContent[]
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> }
    finishReason?: string
  }>
  error?: { code: number; message: string; status: string }
}

/**
 * Walk the tree from questionId up to the root, then reverse it
 * so we get an oldest-first list of alternating user/model messages
 * suitable for the Gemini `contents` field.
 */
export function buildConversationPath(
  nodes: Record<string, TreeNode>,
  questionId: string
): GeminiContent[] {
  const chain: TreeNode[] = []
  let cur: TreeNode | undefined = nodes[questionId]
  while (cur) {
    chain.push(cur)
    cur = cur.parentId ? nodes[cur.parentId] : undefined
  }
  chain.reverse()

  return chain
    .filter(node => node.type === 'question' || node.type === 'answer')
    .map(node => ({
      role: node.type === 'question' ? 'user' : 'model',
      parts: [{ text: node.content }],
    }))
}

export async function callGemini(
  apiKey: string,
  model: string,
  systemPrompt: string,
  nodes: Record<string, TreeNode>,
  questionId: string,
): Promise<string> {
  const contents = buildConversationPath(nodes, questionId)

  const body: GeminiRequest = { contents }
  if (systemPrompt.trim()) {
    body.systemInstruction = { parts: [{ text: systemPrompt.trim() }] }
  }

  // Google's REST API requires the key as a query parameter — there is no header-based auth for this endpoint
  const url = `${BASE_URL}/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`

  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Network error — check your connection and try again.')
  }

  const data: GeminiResponse = await response.json()

  if (data.error) {
    const { code, message } = data.error
    if (code === 401 || code === 403) {
      throw new Error('Invalid API key. Please update it in Settings.')
    }
    if (code === 429) {
      throw new Error('Rate limit exceeded — wait a moment and try again.')
    }
    throw new Error(`Gemini error (${code}): ${message}`)
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw new Error('Gemini returned an empty response.')
  }
  return text
}
