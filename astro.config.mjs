import { fileURLToPath, URL } from 'node:url'

import { unified } from '@astrojs/markdown-remark'
import sitemap from '@astrojs/sitemap'
import astroExpressiveCode from 'astro-expressive-code'
import icon from 'astro-icon'
import { defineConfig, fontProviders } from 'astro/config'
import yaml from '@rollup/plugin-yaml'
import remarkDirective from 'remark-directive'

import { siteConfig } from './src/config'

import { remarkAdmonition, rehypeAdmonitionTitle } from './src/plugins/admonitions'
import { headingAnchor } from './src/plugins/headingAnchor'
import { imageLightbox } from './src/plugins/images'
import links from './src/plugins/links'

// Unicode 范围取自 Fontsource 的 latin / latin-ext 子集
const latinRange = [
    'U+0000-00FF',
    'U+0131',
    'U+0152-0153',
    'U+02BB-02BC',
    'U+02C6',
    'U+02DA',
    'U+02DC',
    'U+0304',
    'U+0308',
    'U+0329',
    'U+2000-206F',
    'U+20AC',
    'U+2122',
    'U+2191',
    'U+2193',
    'U+2212',
    'U+2215',
    'U+FEFF',
    'U+FFFD',
]

// https://astro.build/config
export default defineConfig({
    site: siteConfig.url,
    trailingSlash: 'never',
    build: {
        format: siteConfig.isWithExt || false ? 'file' : 'directory',
        assets: '_rudeus',
    },
    integrations: [icon(), sitemap(), astroExpressiveCode()],
    fonts: [
        {
            provider: fontProviders.local(),
            name: 'Inter',
            cssVariable: '--font-inter',
            display: 'swap',
            fallbacks: ['Segoe UI', 'Roboto', 'system-ui', 'sans-serif'],
            optimizedFallbacks: true,
            options: {
                variants: [
                    {
                        src: ['./src/assets/fonts/inter-latin-wght-normal.woff2'],
                        weight: '100 900',
                        style: 'normal',
                        unicodeRange: latinRange,
                    },
                ],
            },
        },
        {
            provider: fontProviders.local(),
            name: 'JetBrains Mono',
            cssVariable: '--font-mono',
            display: 'swap',
            fallbacks: ['Consolas', 'monospace'],
            optimizedFallbacks: true,
            options: {
                variants: [
                    {
                        src: ['./src/assets/fonts/jetbrains-mono-latin-wght-normal.woff2'],
                        weight: '100 800',
                        style: 'normal',
                        unicodeRange: latinRange,
                    },
                ],
            },
        },
    ],
    markdown: {
        processor: unified({
            remarkPlugins: [remarkDirective, remarkAdmonition],
            rehypePlugins: [
                rehypeAdmonitionTitle,
                headingAnchor,
                links(siteConfig.url),
                imageLightbox,
            ],
        }),
    },
    vite: {
        plugins: [yaml()],
        build: {
            assetsInlineLimit: 1024,
            rollupOptions: {
                output: {
                    hashCharacters: 'hex',
                    assetFileNames(chunkInfo) {
                        return `_rudeus/${chunkInfo.name.split('.')[0].split('@')[0]}-[hash].[ext]`
                    },
                    minifyInternalExports: true,
                },
            },
        },
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            },
        },
    },
})
