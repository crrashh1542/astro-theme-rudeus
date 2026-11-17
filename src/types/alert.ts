// src/types/alert.ts  Alert 插件类型定义

export type AlertType = 'note' | 'tip' | 'important' | 'warning' | 'caution'

export type Root = {
    type: 'root'
    children: unknown[]
}

export type Text = {
    type: 'text'
    value: string
}

export type Paragraph = {
    type: 'paragraph'
    children: unknown[]
    data?: Record<string, unknown>
}

export type Blockquote = {
    type: 'blockquote'
    children: Paragraph[]
    data?: Record<string, unknown>
}
