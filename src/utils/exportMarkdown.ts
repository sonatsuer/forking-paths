import type { TreeNode } from '@/types/tree'

function build(
  nodes: Record<string, TreeNode>,
  nodeId: string,
  depth: number,
  section: number[],
  lines: string[],
): void {
  const node = nodes[nodeId]
  if (!node) return

  const hashes = '#'.repeat(Math.min(depth + 1, 6))
  const prefix = section.length > 0 ? section.join('.') + ' ' : ''

  if (node.type === 'question') {
    const title = depth === 0 ? 'Initial Question' : 'Follow Up Question'
    lines.push(`${hashes} ${prefix}${title}`, '', node.content, '')
    // Only follow the answer child; error nodes are transient and not meaningful in export
    const answer = node.children.map(id => nodes[id]).find(n => n?.type === 'answer')
    if (answer) build(nodes, answer.id, depth, section, lines)
  } else if (node.type === 'answer') {
    lines.push(`${hashes} ${prefix}Answer`, '', node.content, '')
    node.children
      .filter(childId => nodes[childId]?.type === 'question')
      .forEach((childId, i) => build(nodes, childId, depth + 1, [...section, i + 1], lines))
  }
}

export function exportMarkdown(nodes: Record<string, TreeNode>, rootId: string | null): void {
  if (!rootId) return
  const lines: string[] = []
  build(nodes, rootId, 0, [], lines)
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'forking-paths-export.md'
  a.click()
  URL.revokeObjectURL(url)
}
