/**
 * GitHub 风格 Alerts
 *
 * 语法：
 * > [!NOTE]
 * > 正文
 *
 * 支持 NOTE / TIP / IMPORTANT / WARNING / CAUTION
 * 标记同一行可写自定义标题
 * > [!NOTE] 自定义标题
 * > 正文
 */
import { visit } from 'unist-util-visit'
import type { AlertType, Blockquote, Paragraph, Root, Text } from '@/types/alert'

const alertTitles: Record<AlertType, string> = {
    note: '提醒',
    tip: '提示',
    important: '重要',
    warning: '注意',
    caution: '警告',
}

// 匹配块引用开头的 [!TYPE]，可带同一行的自定义标题
const alertPattern = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]([ \t]*[^\n\r]*)?(?:\r?\n)?/i

const createTitleParagraph = (title: string): Paragraph => {
    const text: Text = { type: 'text', value: title }
    return {
        type: 'paragraph',
        data: {
            hName: 'p',
            hProperties: {
                className: ['r-alert-title'],
            },
        },
        children: [text],
    }
}

function remarkAlert() {
    return (tree: Root) => {
        visit(tree, 'blockquote', (node: Blockquote) => {
            const first = node.children[0]
            if (!first || first.type !== 'paragraph') return

            const firstChild = first.children[0] as Text | undefined
            if (!firstChild || firstChild.type !== 'text') return

            const match = alertPattern.exec(firstChild.value)
            if (!match) return

            const type = match[1].toLowerCase() as AlertType
            const inlineTitle = (match[2] ?? '').trim()

            // 去掉标记本身（以及同一行的自定义标题），剩下的就是正文
            firstChild.value = firstChild.value.slice(match[0].length)

            if (!firstChild.value) {
                first.children.shift()
                // 标记行没有正文时，把空的首段落移除
                if (first.children.length === 0) node.children.shift()
            }

            node.data ||= {}
            node.data.hName = 'aside'
            node.data.hProperties = {
                className: ['r-alert', `r-alert-${type}`],
                'data-alert': type,
            }

            // 标题始终放在最前面
            node.children.unshift(createTitleParagraph(inlineTitle || alertTitles[type]))
        })
    }
}

export { remarkAlert }
