/**
 * 代码框（Shiki transformer）
 * 在构建期把复制按钮和滚动容器注入代码块，客户端只需处理点击。
 */

import type { ShikiTransformer } from 'shiki'

// mdi content-copy / check，Licensed under Apache-2.0
const copyIcon = {
    type: 'element',
    tagName: 'svg',
    properties: {
        xmlns: 'http://www.w3.org/2000/svg',
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        className: ['r-icon-copy'],
        'aria-hidden': 'true',
    },
    children: [
        {
            type: 'element',
            tagName: 'path',
            properties: {
                fill: 'currentColor',
                d: 'M19 21H8V7h11m0-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m-3-4H4a2 2 0 0 0-2 2v14h2V3h12z',
            },
            children: [],
        },
    ],
}

const checkIcon = {
    type: 'element',
    tagName: 'svg',
    properties: {
        xmlns: 'http://www.w3.org/2000/svg',
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        className: ['r-icon-check'],
        'aria-hidden': 'true',
    },
    children: [
        {
            type: 'element',
            tagName: 'path',
            properties: {
                fill: 'currentColor',
                d: 'M21 7L9 19l-5.5-5.5l1.41-1.41L9 16.17L19.59 5.59z',
            },
            children: [],
        },
    ],
}

export const copyButton = (): ShikiTransformer => ({
    name: 'r-copy-button',
    pre(node) {
        const children = (node.children ?? []) as any[]
        if (children.length === 0) return

        node.children = [
            {
                type: 'element',
                tagName: 'button',
                properties: {
                    type: 'button',
                    className: ['r-copy-btn'],
                    'data-state': 'default',
                    'aria-label': '复制代码',
                },
                children: [copyIcon, checkIcon],
            },
            {
                type: 'element',
                tagName: 'div',
                properties: { className: ['r-code-scroll'] },
                children,
            },
        ] as any
    },
})
