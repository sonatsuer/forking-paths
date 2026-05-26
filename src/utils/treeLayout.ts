import * as d3 from 'd3'
import type { TreeNode, LayoutNode, LayoutEdge, LayoutResult } from '@/types/tree'

// ── Constants ──────────────────────────────────────────────────────────────
export const NODE_WIDTH = 300
export const NODE_HEIGHT = 120  // fallback before first measurement
export const GAP_X = 80         // horizontal gap between depth levels
export const GAP_Y = 24         // vertical gap between siblings

interface D3NodeDatum {
  id: string
  children?: D3NodeDatum[]
}

function buildHierarchyData(
  nodes: Record<string, TreeNode>,
  nodeId: string,
): D3NodeDatum {
  const node = nodes[nodeId]
  if (!node) return { id: nodeId }
  if (node.children.length === 0) return { id: nodeId }
  return {
    id: nodeId,
    children: node.children.map((childId: string) => buildHierarchyData(nodes, childId)),
  }
}

export function computeLayout(
  nodes: Record<string, TreeNode>,
  rootId: string,
  measuredHeights: Record<string, number> = {},
): LayoutResult {
  if (!rootId || !nodes[rootId]) {
    return { nodes: [], edges: [], totalWidth: 0, totalHeight: 0 }
  }

  const getH = (id: string) => measuredHeights[id] ?? NODE_HEIGHT

  const hierarchyData = buildHierarchyData(nodes, rootId)
  const root = d3.hierarchy<D3NodeDatum>(hierarchyData)

  // Use the tallest measured node for nodeSize so siblings never overlap.
  // All nodes get the same vertical slot; shorter nodes just have more breathing room.
  const slotH = root.descendants().reduce(
    (max, d) => Math.max(max, getH(d.data.id)),
    NODE_HEIGHT,
  ) + GAP_Y

  d3.tree<D3NodeDatum>().nodeSize([slotH, NODE_WIDTH + GAP_X])(root)

  const layoutNodes: LayoutNode[] = []
  const layoutEdges: LayoutEdge[] = []

  root.each(d3Node => {
    const node = nodes[d3Node.data.id]
    if (!node) return

    layoutNodes.push({
      id: d3Node.data.id,
      x: d3Node.x ?? 0,   // vertical center of this node
      y: d3Node.y ?? 0,   // horizontal left edge of this node
      width: NODE_WIDTH,
      height: getH(d3Node.data.id),
    })

    if (d3Node.parent) {
      const px = d3Node.parent.x!  // vertical center of parent
      const py = d3Node.parent.y!  // horizontal left edge of parent
      const cx = d3Node.x!         // vertical center of child
      const cy = d3Node.y!         // horizontal left edge of child
      // Cubic bezier: parent right-center → child left-center
      const mid = (py + NODE_WIDTH + cy) / 2
      layoutEdges.push({
        sourceId: d3Node.parent.data.id,
        targetId: d3Node.data.id,
        path: `M ${py + NODE_WIDTH} ${px} C ${mid} ${px} ${mid} ${cx} ${cy} ${cx}`,
      })
    }
  })

  let minX = Infinity, maxX = -Infinity, maxY = -Infinity
  layoutNodes.forEach(n => {
    minX = Math.min(minX, n.x - n.height / 2)
    maxX = Math.max(maxX, n.x + n.height / 2)
    maxY = Math.max(maxY, n.y + n.width)
  })

  return {
    nodes: layoutNodes,
    edges: layoutEdges,
    totalWidth: maxY + 40,
    totalHeight: maxX - minX + 40,
  }
}
