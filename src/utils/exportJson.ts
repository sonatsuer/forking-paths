import type { ExportPayload, TreeNode } from '@/types/tree'

export function downloadJson(payload: ExportPayload): void {
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'forking-paths-export.json'
  a.click()
  URL.revokeObjectURL(url)
}

export type ImportResult =
  | { ok: true; payload: ExportPayload; nodeCount: number }
  | { ok: false; error: string }

export function validatePayload(raw: unknown): ImportResult {
  if (typeof raw !== 'object' || raw === null) {
    return { ok: false, error: 'Invalid JSON: expected an object.' }
  }
  const obj = raw as Record<string, unknown>
  if (obj['version'] !== '1') {
    return { ok: false, error: `Unsupported version: "${obj['version']}". Expected "1".` }
  }
  const tree = obj['tree'] as Record<string, unknown> | undefined
  if (!tree || typeof tree !== 'object') {
    return { ok: false, error: 'Missing "tree" field.' }
  }
  const treeNodes = tree['nodes'] as Record<string, unknown> | undefined
  const rootId = tree['rootId'] as string | undefined
  if (!treeNodes || typeof treeNodes !== 'object') {
    return { ok: false, error: 'Missing "tree.nodes" field.' }
  }
  if (!rootId || typeof rootId !== 'string') {
    return { ok: false, error: 'Missing "tree.rootId" field.' }
  }
  if (!(rootId in treeNodes)) {
    return { ok: false, error: `Root node "${rootId}" not found in nodes.` }
  }
  // Validate child references
  for (const [id, node] of Object.entries(treeNodes)) {
    const n = node as Partial<TreeNode>
    if (!Array.isArray(n.children)) {
      return { ok: false, error: `Node "${id}" is missing a children array.` }
    }
    for (const childId of n.children) {
      if (!(childId in treeNodes)) {
        return { ok: false, error: `Node "${id}" references missing child "${childId}".` }
      }
    }
  }

  return {
    ok: true,
    payload: raw as ExportPayload,
    nodeCount: Object.keys(treeNodes).length,
  }
}

export function parseJsonFile(file: File): Promise<ImportResult> {
  return new Promise(resolve => {
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const raw = JSON.parse((e.target as FileReader).result as string)
        resolve(validatePayload(raw))
      } catch {
        resolve({ ok: false, error: 'File is not valid JSON.' })
      }
    }
    reader.onerror = () => resolve({ ok: false, error: 'Failed to read file.' })
    reader.readAsText(file)
  })
}
