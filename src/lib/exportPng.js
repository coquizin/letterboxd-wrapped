import { toPng } from 'html-to-image'

export function pngFilename({ username, year, card, locale, square = false }) {
  const safe = (value) => String(value).replace(/[^a-z0-9_-]/gi, '-').slice(0, 80)
  return `letterwrapped-${safe(username)}-${safe(year)}-${safe(card)}-${safe(locale)}-${square ? 'square' : 'story'}.png`
}

/** Capture a detached copy, not the live carousel; animations and controls never leak into PNGs. */
export async function exportCardPng(frame, metadata) {
  if (!frame) throw new Error('Missing card')
  const original = frame.querySelector('.poster-card') || frame
  const clone = original.cloneNode(true)
  const square = clone.classList.contains('ratio-square')
  clone.classList.add('png-export')
  clone.removeAttribute('id')
  clone.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'))
  clone.querySelectorAll('[data-export-exclude]').forEach((element) => element.remove())
  clone.querySelectorAll('[data-export-value]').forEach((element) => {
    element.textContent = element.getAttribute('data-export-value')
  })
  Object.assign(clone.style, {
    width: '540px', maxWidth: 'none', minHeight: square ? '540px' : '960px',
    height: 'auto', margin: '0', overflow: 'visible', boxShadow: 'none',
  })
  const holder = document.createElement('div')
  holder.setAttribute('aria-hidden', 'true')
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none;width:540px;'
  holder.append(clone)
  document.body.append(holder)
  try {
    await document.fonts.ready
    const dataUrl = await toPng(clone, {
      pixelRatio: 2,
      backgroundColor: '#12161a',
      // Use installed fonts; no remote font fetches during a private export.
      skipFonts: true,
      width: 540,
      height: Math.ceil(clone.getBoundingClientRect().height),
    })
    const link = document.createElement('a')
    link.download = pngFilename({ ...metadata, square })
    link.href = dataUrl
    document.body.append(link)
    link.click()
    link.remove()
    return dataUrl
  } finally {
    holder.remove()
  }
}
