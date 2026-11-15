/**
 * 代码块复制按钮的点击处理
 *
 * 按钮与滚动容器由 Shiki transformer 在构建期注入，
 * 此处只需在 document 上做一次事件委托，View Transitions 切换也无需重新绑定
 */

const resetDelay = 500

const setButtonState = (button: HTMLButtonElement, state: 'default' | 'copied' | 'error') => {
    button.dataset.state = state
    if (state !== 'default') {
        window.setTimeout(() => {
            // 期间可能又被点击，只重置仍处于该状态的按钮
            if (button.dataset.state === state) button.dataset.state = 'default'
        }, resetDelay)
    }
}

document.addEventListener('click', async (event) => {
    const target = event.target as Element | null
    const button = target?.closest?.('.r-copy-btn')
    if (!(button instanceof HTMLButtonElement)) return

    const code = button.closest('pre')?.querySelector('code')
    if (!code) return

    try {
        await navigator.clipboard.writeText(code.innerText)
        setButtonState(button, 'copied')
    } catch (error) {
        console.error('复制代码失败', error)
        setButtonState(button, 'error')
    }
})
