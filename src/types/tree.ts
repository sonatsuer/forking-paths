export type NodeType = 'question' | 'answer' | 'error'

export interface TreeNode {
  id: string
  type: NodeType
  content: string
  children: string[]   // ordered child node IDs
  parentId: string | null
  createdAt: number
}

export interface TreeState {
  nodes: Record<string, TreeNode>
  rootId: string
}

/** Computed by D3, never stored in Pinia */
export interface LayoutNode {
  id: string
  x: number   // vertical (sibling axis)
  y: number   // horizontal (depth axis, grows right)
  width: number
  height: number
}

export interface LayoutEdge {
  sourceId: string
  targetId: string
  path: string   // SVG cubic bezier path string
}

export interface LayoutResult {
  nodes: LayoutNode[]
  edges: LayoutEdge[]
  totalWidth: number
  totalHeight: number
}

/** JSON export/import envelope */
export interface ExportPayload {
  version: '1'
  exportedAt: string   // ISO string
  tree: TreeState
}
