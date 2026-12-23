import { useRef } from 'react'

export function rgbToHsv(r, g, b) {
    // 1. Normalize RGB values to the range 0-1
    r /= 255
    g /= 255
    b /= 255

    // 2. Find the maximum and minimum values to determine Chroma
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const delta = max - min

    let h = 0
    let s = 0
    const v = max

    // 3. Calculate Saturation
    if (max !== 0) {
        s = delta / max
    }

    // 4. Calculate Hue
    if (delta !== 0) {
        switch (max) {
            case r:
                h = (g - b) / delta + (g < b ? 6 : 0)
                break
            case g:
                h = (b - r) / delta + 2
                break
            case b:
                h = (r - g) / delta + 4
                break
        }
        h /= 6 // Convert to a fraction between 0 and 1
    }

    // 5. Scale to standard degrees and percentages
    return {
        h: Math.round(h * 360),    // 0° to 360°
        s: Math.round(s * 100),    // 0% to 100%
        v: Math.round(v * 100)     // 0% to 100%
    };
}

// HSV -> RGB
export function hsvToRgb(h, s, v) {
    if (s > 1) s /= 100
    if (v > 1) v /= 100
    let c = v * s
    let x = c * (1 - Math.abs((h / 60) % 2 - 1))
    let m = v - c

    let r, g, b

    if (h < 60)      [r,g,b] = [c,x,0]
    else if (h < 120)[r,g,b] = [x,c,0]
    else if (h < 180)[r,g,b] = [0,c,x]
    else if (h < 240)[r,g,b] = [0,x,c]
    else if (h < 300)[r,g,b] = [x,0,c]
    else             [r,g,b] = [c,0,x]

    return {
        r: Math.round((r+m)*255),
        g: Math.round((g+m)*255),
        b: Math.round((b+m)*255)
    }
}

//animation
function animfun(ctx, width, gradient) {
  const img = ctx.getImageData(0, 0, width, width)
  const data = img.data
  for (let idx = 0; idx < data.length; idx += 4) {
    let r = data[idx]
    let g = data[idx + 1]
    let b = data[idx + 2]
    let hsv = rgbToHsv(r, g, b)
    if (gradient === 'saturation' && hsv.s > 3) {
      hsv.s = hsv.s + 1
      if (hsv.s > 100) hsv.s = 4
    } else if (gradient === 'luminance' && hsv.v > 2) {
      hsv.v = hsv.v + 1
      if (hsv.v > 95 && hsv.v < 98) hsv.v = 3
    } else {
      hsv.h = hsv.h + 7
      if (hsv.h > 360) hsv.h = hsv.h - 360
    }
    let rgb = hsvToRgb(hsv.h, hsv.s, hsv.v)
    data[idx + 0] = rgb.r
    data[idx + 1] = rgb.g
    data[idx + 2] = rgb.b
  }
  ctx.putImageData(img, 0, 0)
}

export class animwrap {

    constructor() {
        this.animate = false
        this.timeoutId = null
    }

    start(ctx, width, gradient) {
        if (this.animate) return
        this.animate = true
        this.animstep(ctx, width, gradient)
    }

    stop() {
        this.animate = false
        if (this.timeoutId) {
            clearTimeout(this.timeoutId)
            this.timeoutId = null
        }
    }
    
    animstep = (ctx, width, gradient) => {
      if (!this.animate) { return }
      if (this.animate) {
        animfun(ctx, width, gradient)
        this.timeoutId = setTimeout(() => {this.animstep(ctx, width, gradient)}, 400)
      }
      return
    }
}
