import type { TreeNode, LayoutNode, LayoutEdge, LayoutResult } from '@/types/tree'
import { NODE_HEIGHT } from '@/utils/treeLayout'

export const DOC_NODE_WIDTH  = 840
export const INDENT_WIDTH    = 40   // px per depth level
const        STUB_WIDTH      = 16   // length of horizontal connector arm
const        GAP_QA          = 6    // between a question and its own answer
const        GAP_BRANCH      = 20   // between an answer and its first child question
const        GAP_SIBLING     = 10   // between sibling questions

/**
 * Lay out the tree top-to-bottom as an indented document outline.
 *
 * Depth = number of answer nodes in the ancestor chain.
 * Q and its direct A share the same indent level.
 * Child Qs of an A are one level deeper.
 *
 * LayoutNode semantics are the same as in treeLayout:
 *   ln.x = vertical centre (y in screen space)
 *   ln.y = horizontal left edge (x in screen space)
 */
export function computeDocumentLayout(
  nodes: Record<string, TreeNode>,
  rootId: string,
  measuredHeights: Record<string, number> = {},
): LayoutResult {
  if (!rootId || !nodes[rootId]) {
    return { nodes: [], edges: [], totalWidth: 0, totalHeight: 0 }
  }

  const getH = (id: string) => measuredHeights[id] ?? NODE_HEIGHT
  const layoutNodes: LayoutNode[] = []
  let currentY = 0

  function visit(nodeId: string, depth: number): void {
    const node = nodes[nodeId]
    if (!node) return

    const h = getH(nodeId)
    layoutNodes.push({
      id:     nodeId,
      x:      currentY + h / 2,          // vertical centre
      y:      depth * INDENT_WIDTH,       // horizontal left edge
      width:  DOC_NODE_WIDTH,
      height: h,
    })
    currentY += h

    if (node.type === 'question') {
      // A question's direct child (answer or error) sits immediately below it
      if (node.children.length > 0) {
        currentY += GAP_QA
        visit(node.children[0], depth)
      }
    } else if (node.type === 'answer') {
      // An answer's children are branching questions, each one level deeper
      for (let i = 0; i < node.children.length; i++) {
        currentY += i === 0 ? GAP_BRANCH : GAP_SIBLING
        visit(node.children[i], depth + 1)
      }
    }
    // error nodes have no children
  }

  visit(rootId, 0)

  // Build a fast lookup by id
  const posMap = new Map(layoutNodes.map(n => [n.id, n]))

  // Generate L-shaped connectors: one edge per (answer → child question) pair.
  // Sibling edges share the same connector_x, so their vertical segments
  // overlap into a single visible line with stubs branching at each child.
  const layoutEdges: LayoutEdge[] = []
  for (const ln of layoutNodes) {
    const node = nodes[ln.id]
    if (node?.type !== 'answer' || node.children.length === 0) continue

    const aBottom = ln.x + ln.height / 2   // bottom edge of this answer node

    for (const childId of node.children) {
      const childLn = posMap.get(childId)
      if (!childLn) continue

      const connectorX = childLn.y - STUB_WIDTH   // gutter left of child Q
      const qCenter    = childLn.x                // vertical centre of child Q

      layoutEdges.push({
        sourceId: ln.id,
        targetId: childId,
        path: `M ${connectorX} ${aBottom} L ${connectorX} ${qCenter} L ${childLn.y} ${qCenter}`,
      })
    }
  }

  const maxRight = layoutNodes.reduce((m, n) => Math.max(m, n.y + n.width), 0)

  return {
    nodes:       layoutNodes,
    edges:       layoutEdges,
    totalWidth:  maxRight,
    totalHeight: currentY,
  }
}
