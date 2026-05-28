import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { fetchModels } from '@/utils/gemini'
import type { GeminiModelInfo } from '@/utils/gemini'

// Shown immediately and used as fallback if the API call fails
export const FALLBACK_MODELS: GeminiModelInfo[] = [
  { id: 'gemini-2.0-flash',                    label: 'Gemini 2.0 Flash'          },
  { id: 'gemini-2.0-flash-thinking-exp-01-21', label: 'Gemini 2.0 Flash Thinking' },
  { id: 'gemini-2.5-pro-preview-05-06',        label: 'Gemini 2.5 Pro Preview'    },
  { id: 'gemini-1.5-pro',                      label: 'Gemini 1.5 Pro'            },
  { id: 'gemini-1.5-flash',                    label: 'Gemini 1.5 Flash'          },
]

export type DisplayMode = 'tree' | 'document'

const KEY_API_KEY       = 'gemini-api-key'
const KEY_MODEL         = 'gemini-model'
const KEY_SYSTEM_PROMPT = 'gemini-system-prompt'
const KEY_DISPLAY_MODE  = 'forking-paths-display-mode'
const KEY_SKIPPED       = 'forking-paths-api-skipped'

export const useSettingsStore = defineStore('settings', () => {
  const apiKey         = ref(sessionStorage.getItem(KEY_API_KEY)       ?? '')
  const model          = ref(sessionStorage.getItem(KEY_MODEL)         ?? FALLBACK_MODELS[0].id)
  const systemPrompt   = ref(sessionStorage.getItem(KEY_SYSTEM_PROMPT) ?? '')
  const availableModels = ref<GeminiModelInfo[]>(FALLBACK_MODELS)
  const modelsLoading   = ref(false)
  const skipped         = ref(sessionStorage.getItem(KEY_SKIPPED) === 'true')
  const displayMode     = ref<DisplayMode>(
    (sessionStorage.getItem(KEY_DISPLAY_MODE) as DisplayMode | null) ?? 'tree',
  )

  async function refreshModels(key: string) {
    if (!key) return
    modelsLoading.value = true
    try {
      const fetched = await fetchModels(key)
      if (fetched.length > 0) {
        availableModels.value = fetched
        // If the saved model isn't in the new list, pick the first available
        if (!fetched.find(m => m.id === model.value)) {
          model.value = fetched[0].id
        }
      }
      // If fetch returns nothing (network error, bad key), keep existing list
    } finally {
      modelsLoading.value = false
    }
  }

  function setApiKey(key: string) {
    apiKey.value = key.trim()
    if (apiKey.value) {
      sessionStorage.setItem(KEY_API_KEY, apiKey.value)
      skipped.value = false
      sessionStorage.removeItem(KEY_SKIPPED)
      refreshModels(apiKey.value)  // intentionally fire-and-forget: UI updates reactively when models arrive
    } else {
      sessionStorage.removeItem(KEY_API_KEY)
      availableModels.value = FALLBACK_MODELS
    }
  }

  function skip() {
    skipped.value = true
    sessionStorage.setItem(KEY_SKIPPED, 'true')
  }

  watch(model, val => {
    sessionStorage.setItem(KEY_MODEL, val)
  })

  watch(systemPrompt, val => {
    if (val) {
      sessionStorage.setItem(KEY_SYSTEM_PROMPT, val)
    } else {
      sessionStorage.removeItem(KEY_SYSTEM_PROMPT)
    }
  })

  watch(displayMode, val => {
    sessionStorage.setItem(KEY_DISPLAY_MODE, val)
  })

  // Populate model list on startup when a key is already in sessionStorage
  if (apiKey.value) {
    refreshModels(apiKey.value)
  }

  return { apiKey, model, systemPrompt, availableModels, modelsLoading, displayMode, skipped, setApiKey, skip }
})
