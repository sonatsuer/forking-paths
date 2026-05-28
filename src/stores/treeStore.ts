import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TreeNode, ExportPayload } from '@/types/tree'
import { callGemini } from '@/utils/gemini'
import { useSettingsStore } from '@/stores/settingsStore'

export const useTreeStore = defineStore('tree', () => {
  // ── State ─────────────────────────────────────────────────────────────────
  const nodes = ref<Record<string, TreeNode>>({})
  const rootId = ref<string>('')
  const pendingNodes = ref<Set<string>>(new Set())
  const activeInputParentId = ref<string | null>(null)

  // ── Getters ───────────────────────────────────────────────────────────────
  const hasConversation = computed(() => !!rootId.value)

  function isPending(id: string): boolean {
    return pendingNodes.value.has(id)
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  function makeNode(type: TreeNode['type'], content: string, parentId: string | null): TreeNode {
    return {
      id: crypto.randomUUID(),
      type,
      content,
      children: [],
      parentId,
      createdAt: Date.now(),
    }
  }

  // ── Actions ───────────────────────────────────────────────────────────────
  function initTree() {
    nodes.value = {}
    rootId.value = ''
    pendingNodes.value = new Set()
    activeInputParentId.value = null
  }

  async function addQuestion(parentId: string | null, content: string): Promise<void> {
    const q = makeNode('question', content, parentId)
    nodes.value[q.id] = q
    if (parentId) {
      nodes.value[parentId].children.push(q.id)
    } else {
      rootId.value = q.id
    }

    await fetchAnswer(q.id)
  }

  /** Call Gemini for an existing question node and attach the result. */
  async function fetchAnswer(questionId: string): Promise<void> {
    pendingNodes.value.add(questionId)
    try {
      const settings = useSettingsStore()
      const answer = await callGemini(
        settings.apiKey,
        settings.model,
        settings.systemPrompt,
        nodes.value,
        questionId,
      )
      // Guard: question may have been pruned while the request was in flight
      if (!nodes.value[questionId]) return
      const a = makeNode('answer', answer, questionId)
      nodes.value[a.id] = a
      nodes.value[questionId].children.push(a.id)
    } catch (err) {
      // Guard: question may have been pruned while the request was in flight
      if (!nodes.value[questionId]) return
      const message = err instanceof Error ? err.message : 'Unknown error'
      const a = makeNode('error', message, questionId)
      nodes.value[a.id] = a
      nodes.value[questionId].children.push(a.id)
    } finally {
      pendingNodes.value.delete(questionId)
    }
  }

  /** Remove the error node child of a question and try calling Gemini again. */
  async function retryQuestion(questionId: string): Promise<void> {
    const question = nodes.value[questionId]
    if (!question) return
    // Drop any existing error children before retrying
    const errorIds = question.children.filter(id => nodes.value[id]?.type === 'error')
    errorIds.forEach(id => {
      question.children = question.children.filter(c => c !== id)
      delete nodes.value[id]
    })
    await fetchAnswer(questionId)
  }

  function pruneNode(nodeId: string): void {
    const node = nodes.value[nodeId]
    if (!node) return

    // Collect all descendants recursively
    const toDelete: string[] = []
    const collect = (id: string) => {
      toDelete.push(id)
      nodes.value[id]?.children.forEach(collect)
    }
    collect(nodeId)

    // Remove from parent's children list
    if (node.parentId) {
      const parent = nodes.value[node.parentId]
      if (parent) {
        parent.children = parent.children.filter((c: string) => c !== nodeId)
      }
    }

    // Delete all collected nodes
    toDelete.forEach((id: string) => delete nodes.value[id])

    // If the root was pruned, reset the tree to empty state
    if (toDelete.includes(rootId.value)) {
      rootId.value = ''
    }

    // Clear pending state for any deleted nodes
    toDelete.forEach(id => pendingNodes.value.delete(id))

    // Close inline input if it was inside the pruned branch
    if (activeInputParentId.value && toDelete.includes(activeInputParentId.value)) {
      activeInputParentId.value = null
    }
  }

  function importTree(payload: ExportPayload): void {
    // Deep-copy so that subsequent mutations (prune, etc.) don't corrupt
    // the original payload object that AppToolbar still holds in memory.
    nodes.value = JSON.parse(JSON.stringify(payload.tree.nodes))
    rootId.value = payload.tree.rootId
    pendingNodes.value = new Set()
    activeInputParentId.value = null
  }

  function exportState(): ExportPayload {
    return {
      version: '1',
      exportedAt: new Date().toISOString(),
      tree: {
        nodes: { ...nodes.value },
        rootId: rootId.value,
      },
    }
  }

  return {
    nodes,
    rootId,
    pendingNodes,
    activeInputParentId,
    hasConversation,
    isPending,
    initTree,
    addQuestion,
    retryQuestion,
    pruneNode,
    importTree,
    exportState,
  }
})
