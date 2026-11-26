/** One hundred 4D airplane games. Things fly out of the screen at you. */

const LEFT = ["Neon", "Turbo", "Storm", "Lunar", "Candy", "Arctic", "Golden", "Midnight", "Rocket", "Mega"]
const RIGHT = ["Tunnel", "Dive", "Gates", "Alley", "Rush", "Loop", "Sky", "Run", "Ride", "Hop"]
const TINTS = ["#4cc9f0", "#ef7d00", "#e63946", "#7b2cbf", "#2d6a4f", "#f4d35e", "#1d3557", "#c9184a", "#48cae4", "#fb8500"]
const SKIES = [
  ["#8ecae6", "#1d4e89", "#2d6a4f"],
  ["#1b1b3a", "#4c1d95", "#240046"],
  ["#ffd166", "#e85d04", "#6a040f"],
  ["#14213d", "#4895ef", "#1b263b"],
  ["#caf0f8", "#0077b6", "#023e8a"],
]
const MODES = ["dodge", "rings", "stars", "wind", "slalom"]

export const plane4dApps = LEFT.flatMap((left, i) => RIGHT.map((right, j) => {
  const n = i * RIGHT.length + j
  return { id: `p4d-${n}`, name: `4D ${left} ${right}`, tint: TINTS[n % TINTS.length] }
}))

export function mountPlane4d(id, host) {
  const match = /^p4d-(\d+)$/.exec(id)
  if (!match) return undefined
  const index = Number(match[1])
  if (index < 0 || index >= plane4dApps.length) return undefined
  return startGame(host, index)
}

function startGame(host, index) {
  const mode = MODES[index % MODES.length]
  const sky = SKIES[index % SKIES.length]
  const speed = 0.011 + (index % 5) * 0.002
  const help = {
    dodge: "Drag to dodge what flies at you",
    rings: "Fly through the rings",
    stars: "Grab stars. Dodge the dark rocks.",
    wind: "Wind pushes the plane. Hold your line.",
    slalom: "Weave between the planes",
  }[mode]
  const status = document.createElement("p")
  status.className = "pocket-score"
  status.textContent = help
  host.appendChild(status)

  const canvas = document.createElement("canvas")
  canvas.width = 320
  canvas.height = 220
  canvas.className = "pocket-sky"
  host.appendChild(canvas)
  const ctx = canvas.getContext("2d")

  let steer = 0
  let score = 0
  let best = 0
  let alive = true
  let frame = 0
  let side = -0.62
  const objs = []
  let raf = 0

  function spawn() {
    if (mode === "stars") {
      const good = Math.random() > 0.45
      objs.push({ x: Math.random() * 1.5 - 0.75, z: 0, good, ring: false })
    } else if (mode === "rings") {
      objs.push({ x: Math.random() * 1.3 - 0.65, z: 0, good: true, ring: true })
    } else if (mode === "slalom") {
      side *= -1
      objs.push({ x: side, z: 0, good: false, ring: false })
    } else {
      objs.push({ x: Math.random() * 1.5 - 0.75, z: 0, good: false, ring: false })
    }
  }

  function crash() {
    alive = false
    best = Math.max(best, score)
    status.textContent = `Crash · ${score} · best ${best} · tap to retry`
  }

  function frameDraw() {
    const wind = mode === "wind" && alive ? Math.sin(frame / 16) * 0.42 : 0
    const px = Math.max(-1, Math.min(1, steer + wind))
    if (alive) {
      frame += 1
      if (frame % (34 - (index % 4) * 3) === 0) spawn()
      for (let i = objs.length - 1; i >= 0; i -= 1) {
        const obj = objs[i]
        obj.z += speed
        if (obj.z < 1) continue
        const near = Math.abs(obj.x - px) < (obj.ring ? 0.24 : 0.2)
        if (obj.ring) {
          if (near) score += 1
          else {
            crash()
            break
          }
        } else if (obj.good) {
          if (near) score += 1
        } else if (near) {
          crash()
          break
        } else score += 1
        objs.splice(i, 1)
        if (alive) status.textContent = `${help} · ${score}`
      }
    }

    const grad = ctx.createLinearGradient(0, 0, 0, 220)
    grad.addColorStop(0, sky[0])
    grad.addColorStop(1, sky[1])
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 320, 220)
    ctx.fillStyle = sky[2]
    ctx.beginPath()
    ctx.moveTo(0, 220)
    ctx.lineTo(108, 78)
    ctx.lineTo(212, 78)
    ctx.lineTo(320, 220)
    ctx.fill()
    ctx.fillStyle = "rgba(255,255,255,0.55)"
    const slide = (frame * 18) % 28
    for (let i = 0; i < 7; i += 1) {
      const z = Math.min(1, (i * 28 + slide) / 200)
      const y = 78 + z * 140
      const half = 4 + z * 10
      ctx.fillRect(160 - half, y, half * 2, 8 + z * 8)
    }

    const sorted = objs.slice().sort((a, b) => a.z - b.z)
    for (const obj of sorted) {
      const scale = 0.18 + obj.z * 0.9
      const sx = 160 + obj.x * (28 + obj.z * 120)
      const sy = 70 + obj.z * 130
      const s = 8 + obj.z * 36
      if (obj.ring) {
        ctx.strokeStyle = "#f4d35e"
        ctx.lineWidth = 3 + obj.z * 5
        ctx.beginPath()
        ctx.arc(sx, sy, s, 0, Math.PI * 2)
        ctx.stroke()
      } else if (obj.good) {
        ctx.fillStyle = "#f4d35e"
        ctx.beginPath()
        ctx.moveTo(sx, sy - s)
        ctx.lineTo(sx + s * 0.4, sy - s * 0.15)
        ctx.lineTo(sx + s, sy)
        ctx.lineTo(sx + s * 0.4, sy + s * 0.15)
        ctx.lineTo(sx, sy + s)
        ctx.lineTo(sx - s * 0.4, sy + s * 0.15)
        ctx.lineTo(sx - s, sy)
        ctx.lineTo(sx - s * 0.4, sy - s * 0.15)
        ctx.closePath()
        ctx.fill()
      } else {
        ctx.save()
        ctx.translate(sx, sy)
        ctx.scale(scale, scale)
        ctx.fillStyle = mode === "slalom" ? "#e63946" : "#102033"
        ctx.beginPath()
        ctx.moveTo(18, 0)
        ctx.lineTo(-14, -7)
        ctx.lineTo(-8, 0)
        ctx.lineTo(-14, 7)
        ctx.closePath()
        ctx.fill()
        ctx.fillRect(-8, -16, 12, 32)
        ctx.restore()
      }
    }

    const ship = 160 + px * 108
    ctx.fillStyle = alive ? "#f6f1e4" : "#e63946"
    ctx.beginPath()
    ctx.moveTo(ship, 168)
    ctx.lineTo(ship - 16, 198)
    ctx.lineTo(ship, 190)
    ctx.lineTo(ship + 16, 198)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = "#1d4e89"
    ctx.fillRect(ship - 18, 188, 36, 6)
    ctx.fillStyle = "#102033"
    ctx.font = "16px sans-serif"
    ctx.fillText(String(score), 14, 22)

    if (alive) raf = requestAnimationFrame(frameDraw)
  }

  function aim(event) {
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    steer = Math.max(-1, Math.min(1, x * 2 - 1))
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!alive) {
      alive = true
      score = 0
      frame = 0
      objs.length = 0
      objs.push({ x: 0, z: 0, good: mode === "stars" || mode === "rings", ring: mode === "rings" })
      status.textContent = help
      frameDraw()
    }
    aim(event)
  })
  canvas.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pointerType === "touch") aim(event)
  })

  frameDraw()
  return () => cancelAnimationFrame(raf)
}
