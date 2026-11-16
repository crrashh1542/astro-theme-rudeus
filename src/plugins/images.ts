/**
 * 正文图片的灯箱支持
 * 给图片包一层 a 链接，无 JS 时点击可直接打开原图
 */
import { visit } from 'unist-util-visit'

export const imageLightbox = () => (tree: any) => {
    visit(tree, 'element', (node: any, index: number | null, parent: any) => {
        if (node.tagName !== 'img' || !parent || index == null) return

        // markdown 里图片本身已经是链接的情况，不重复包裹
        if (parent.tagName === 'a') return

        const src = node.properties?.src
        if (typeof src !== 'string' || src.length === 0) return

        node.properties = {
            ...node.properties,
            loading: node.properties?.loading ?? 'lazy',
            decoding: node.properties?.decoding ?? 'async',
        }

        parent.children[index] = {
            type: 'element',
            tagName: 'a',
            properties: {
                href: src,
                className: ['r-lightbox-link'],
            },
            children: [node],
        }
    })
}
