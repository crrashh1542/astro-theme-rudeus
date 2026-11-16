/**
 * 图片灯箱模块
 */
import PhotoSwipeLightbox from 'photoswipe/lightbox'
import 'photoswipe/style.css'

type PhotoSwipeWindow = Window & { pswp?: { close: () => void } }

let lightbox: PhotoSwipeLightbox | null = null

const ensureLightbox = () => {
    if (!lightbox) {
        lightbox = new PhotoSwipeLightbox({
            // 核心库按需加载
            pswpModule: () => import('photoswipe'),
            bgOpacity: 0.9,
            showHideAnimationType: 'zoom',
            arrowKeys: true,
        })
        lightbox.init()
    }
    return lightbox
}

const getSource = (anchor: HTMLAnchorElement) => {
    const img = anchor.querySelector('img')
    const src = img?.currentSrc || img?.src || anchor.href
    const naturalWidth = img?.naturalWidth ?? 0
    const naturalHeight = img?.naturalHeight ?? 0
    // 图片没加载时，用显示尺寸的比例
    const ratio =
        naturalWidth && naturalHeight
            ? naturalWidth / naturalHeight
            : img?.clientWidth && img?.clientHeight
              ? img.clientWidth / img.clientHeight
              : 1.6
    const width = naturalWidth || 1600

    return {
        src,
        // msrc 占位图避免弹层一打开显示黑底
        msrc: src,
        width,
        height: naturalHeight || Math.round(width / ratio),
        alt: img?.alt || '',
        caption: img?.alt || '',
        element: img ?? undefined,
    }
}

const getAnchors = (anchor: HTMLAnchorElement) => {
    const prose = anchor.closest('.r-prose')
    return prose ? [...prose.querySelectorAll<HTMLAnchorElement>('a.r-lightbox-link')] : []
}

// 悬停时预解码
document.addEventListener('pointerover', (event) => {
    const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
        'a.r-lightbox-link'
    )
    const img = anchor?.querySelector('img')
    if (!img || img.dataset.lightboxPreloaded === '1') return
    img.dataset.lightboxPreloaded = '1'
    img.decode().catch(() => {})
})

// 空闲时预载
const preloadModule = () => {
    import('photoswipe').catch(() => {})
}
const scheduleModulePreload = () => {
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(preloadModule, { timeout: 3000 })
    } else {
        window.setTimeout(preloadModule, 2000)
    }
}
document.addEventListener('astro:page-load', scheduleModulePreload)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleModulePreload)
} else {
    scheduleModulePreload()
}

document.addEventListener('click', async (event) => {
    const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
        'a.r-lightbox-link'
    )
    if (!anchor) return
    if (event.metaKey || event.ctrlKey || event.shiftKey) return

    const anchors = getAnchors(anchor)
    const index = anchors.indexOf(anchor)
    if (index < 0) return

    event.preventDefault()

    // 等待被点击图片解码完成
    const img = anchor.querySelector('img')
    if (img && !img.complete) await img.decode().catch(() => {})

    const sources = anchors.map(getSource)
    ensureLightbox().loadAndOpen(index, sources, { x: event.clientX, y: event.clientY })
})

document.addEventListener('astro:before-swap', () => {
    ;(window as PhotoSwipeWindow).pswp?.close()
})
