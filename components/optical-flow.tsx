"use client"

import { useEffect, useRef } from "react"

// Optical-flow style cursor trail: a sparse grid of flow vectors that pick up the
// mouse's motion near the pointer, coloured by direction (flow colour wheel) and
// fading out quickly. The animation loop only runs while some vector is moving.

const SPACING = 26
const SIGMA = 52
const RADIUS = SIGMA * 2.5
const GAIN = 0.4
const MAX_MAG = 16
const DECAY_PER_SECOND = 0.004
const ARROW_SCALE = 0.85
const MIN_DRAW = 0.35

export function OpticalFlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (!window.matchMedia("(pointer: fine)").matches) return

    let width = 0
    let height = 0
    let dpr = 1
    let cols = 0
    let rows = 0
    let vx = new Float32Array(0)
    let vy = new Float32Array(0)
    let isDark = false

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = document.documentElement.clientWidth
      height = document.documentElement.clientHeight
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      cols = Math.ceil(width / SPACING) + 1
      rows = Math.ceil(height / SPACING) + 1
      vx = new Float32Array(cols * rows)
      vy = new Float32Array(cols * rows)
    }
    function readTheme() {
      isDark = document.documentElement.classList.contains("dark")
    }
    resize()
    readTheme()
    window.addEventListener("resize", resize)
    const themeObserver = new MutationObserver(readTheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    let lastX: number | null = null
    let lastY: number | null = null
    let frame = 0
    let running = false
    let lastTime = 0

    function splat(x: number, y: number, dx: number, dy: number) {
      const c0 = Math.max(0, Math.floor((x - RADIUS) / SPACING))
      const c1 = Math.min(cols - 1, Math.ceil((x + RADIUS) / SPACING))
      const r0 = Math.max(0, Math.floor((y - RADIUS) / SPACING))
      const r1 = Math.min(rows - 1, Math.ceil((y + RADIUS) / SPACING))
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const gx = c * SPACING - x
          const gy = r * SPACING - y
          const w = Math.exp(-(gx * gx + gy * gy) / (2 * SIGMA * SIGMA))
          if (w < 0.02) continue
          const i = r * cols + c
          let nx = vx[i] + dx * w * GAIN
          let ny = vy[i] + dy * w * GAIN
          const m = Math.hypot(nx, ny)
          if (m > MAX_MAG) {
            nx = (nx / m) * MAX_MAG
            ny = (ny / m) * MAX_MAG
          }
          vx[i] = nx
          vy[i] = ny
        }
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return
      if (lastX !== null && lastY !== null) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        if (dx !== 0 || dy !== 0) {
          splat(e.clientX, e.clientY, dx, dy)
          start()
        }
      }
      lastX = e.clientX
      lastY = e.clientY
    }
    function onPointerLeave() {
      lastX = null
      lastY = null
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onPointerLeave)

    function draw(dt: number) {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, width, height)
      ctx!.lineWidth = 1
      ctx!.lineCap = "round"
      const decay = Math.pow(DECAY_PER_SECOND, dt)
      const lightness = isDark ? 62 : 48
      let active = false

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const x = vx[i]
          const y = vy[i]
          const m = Math.hypot(x, y)
          if (m < MIN_DRAW) {
            vx[i] = 0
            vy[i] = 0
            continue
          }
          active = true
          vx[i] = x * decay
          vy[i] = y * decay

          const px = c * SPACING
          const py = r * SPACING
          const ex = px + x * ARROW_SCALE
          const ey = py + y * ARROW_SCALE
          const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
          ctx!.globalAlpha = Math.min(1, m / 12) * 0.42
          ctx!.strokeStyle = `hsl(${hue} 65% ${lightness}%)`
          ctx!.fillStyle = ctx!.strokeStyle

          // Shaft
          ctx!.beginPath()
          ctx!.moveTo(px, py)
          ctx!.lineTo(ex, ey)
          // Arrow head
          if (m > 3) {
            const ux = x / m
            const uy = y / m
            const head = Math.min(3.5, 1.5 + m * 0.12)
            ctx!.moveTo(ex, ey)
            ctx!.lineTo(ex - ux * head - uy * head * 0.6, ey - uy * head + ux * head * 0.6)
            ctx!.moveTo(ex, ey)
            ctx!.lineTo(ex - ux * head + uy * head * 0.6, ey - uy * head - ux * head * 0.6)
          }
          ctx!.stroke()
          // Origin dot, like a tracked feature point
          ctx!.fillRect(px - 0.5, py - 0.5, 1, 1)
        }
      }
      ctx!.globalAlpha = 1
      return active
    }

    function loop(now: number) {
      const dt = Math.min(0.05, (now - (lastTime || now)) / 1000)
      lastTime = now
      if (draw(dt)) {
        frame = requestAnimationFrame(loop)
      } else {
        running = false
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx!.clearRect(0, 0, width, height)
      }
    }
    function start() {
      if (running) return
      running = true
      lastTime = 0
      frame = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onPointerMove)
      document.documentElement.removeEventListener("pointerleave", onPointerLeave)
      themeObserver.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-40 h-full w-full" aria-hidden="true" />
}
