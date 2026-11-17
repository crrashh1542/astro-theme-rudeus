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

const alertIcons: Record<AlertType, string> = {
    // mdi:information-outline
    note: 'M11 9h2V7h-2m1 13c-4.41 0-8-3.59-8-8s3.59-8 8-8s8 3.59 8 8s-3.59 8-8 8m0-18A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2m-1 15h2v-6h-2z',
    // mdi:lightbulb-outline
    tip: 'M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7M9 21v-1h6v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1m3-17a5 5 0 0 0-5 5c0 2.05 1.23 3.81 3 4.58V16h4v-2.42c1.77-.77 3-2.53 3-4.58a5 5 0 0 0-5-5',
    // mdi:alert-box-outline
    important:
        'M19 19H5V5h14m0-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m-8 12h2v2h-2zm0-8h2v6h-2z',
    // mdi:alert-outline
    warning: 'M12 2L1 21h22M12 6l7.53 13H4.47M11 10v4h2v-4m-2 6v2h2v-2',
    // mdi:alert-octagon-outline
    caution:
        'M8.27 3L3 8.27v7.46L8.27 21h7.46C17.5 19.24 21 15.73 21 15.73V8.27L15.73 3M9.1 5h5.8L19 9.1v5.8L14.9 19H9.1L5 14.9V9.1m6 5.9h2v2h-2zm0-8h2v6h-2z',
}

// 匹配块引用开头的 [!TYPE] + 自定义标题
const alertPattern = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]([ \t]*[^\n\r]*)?(?:\r?\n)?/i

const createIconNode = (type: AlertType) =>
    ({
        type: 'alertIcon',
        data: {
            hName: 'svg',
            hProperties: {
                className: ['r-alert-icon'],
                xmlns: 'http://www.w3.org/2000/svg',
                viewBox: '0 0 24 24',
                'aria-hidden': 'true',
            },
            hChildren: [
                {
                    type: 'element',
                    tagName: 'path',
                    properties: { fill: 'currentColor', d: alertIcons[type] },
                    children: [],
                },
            ],
        },
    }) as unknown

const createTitleParagraph = (title: string, type: AlertType): Paragraph => {
    const text: Text = { type: 'text', value: title }
    return {
        type: 'paragraph',
        data: {
            hName: 'p',
            hProperties: {
                className: ['r-alert-title'],
            },
        },
        children: [createIconNode(type), text],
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
            firstChild.value = firstChild.value.slice(match[0].length)

            if (!firstChild.value) {
                first.children.shift()
                // 标记行没有正文时
                if (first.children.length === 0) node.children.shift()
            }

            node.data ||= {}
            node.data.hName = 'aside'
            node.data.hProperties = {
                className: ['r-alert', `r-alert-${type}`],
                'data-alert': type,
            }

            // 标题始终放在最前面
            node.children.unshift(createTitleParagraph(inlineTitle || alertTitles[type], type))
        })
    }
}

export { remarkAlert }
