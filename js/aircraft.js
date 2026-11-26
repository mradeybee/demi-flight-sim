import * as THREE from "three"
import { hasRealModel, prepareRealModel } from "./models.js"
import { buildGearKitGroup } from "./gearKits.js"
import { AIRLINE_NAME, applyDemiAirline } from "./airline.js"
import { applyTypeLook } from "./looks.js"
import { COCKPIT_BUTTONS } from "./cockpitButtons.js"

const PROFILES = {
  // Blunter GA nose (not a needle).
  light: [[0.12, 0], [0.55, 0.05], [0.92, 0.16], [1, 0.38], [1, 0.72], [0.78, 0.88], [0.4, 0.96], [0.1, 1]],
  aerobat: [[0.08, 0], [0.5, 0.08], [0.95, 0.28], [1, 0.52], [0.82, 0.78], [0.32, 0.94], [0.06, 1]],
  twin: [[0.14, 0], [0.55, 0.06], [0.95, 0.2], [1, 0.42], [1, 0.74], [0.65, 0.9], [0.22, 1]],
  // Airliner: rounded nose, long parallel tube, tapered tail.
  tube: [[0.22, 0], [0.7, 0.04], [0.95, 0.1], [1, 0.2], [1, 0.78], [0.78, 0.9], [0.35, 0.97], [0.1, 1]],
  jumbo: [[0.28, 0], [0.75, 0.04], [0.96, 0.1], [1, 0.22], [1, 0.8], [0.82, 0.91], [0.4, 0.97], [0.12, 1]],
  // MD-11: sharper Douglas nose, long constant section, clean taper into the #3/T-tail.
  md11: [[0.14, 0], [0.48, 0.035], [0.82, 0.07], [0.96, 0.12], [1, 0.2], [1, 0.78], [0.88, 0.88], [0.55, 0.94], [0.22, 0.98], [0.06, 1]],
  biz: [[0.18, 0], [0.6, 0.05], [0.92, 0.16], [1, 0.38], [0.95, 0.72], [0.55, 0.9], [0.14, 1]],
  warbird: [[0.1, 0], [0.4, 0.05], [0.75, 0.16], [1, 0.38], [1, 0.62], [0.72, 0.82], [0.3, 0.94], [0.06, 1]],
  fighter: [[0.08, 0], [0.35, 0.06], [0.7, 0.22], [0.95, 0.45], [1, 0.65], [0.55, 0.84], [0.18, 0.95], [0.02, 1]],
  herc: [[0.22, 0], [0.8, 0.05], [1, 0.14], [1, 0.86], [0.75, 0.95], [0.32, 1]],
  // Gradual forward taper; droop tip continues from ~0.7×radius down to a point.
  concorde: [[0.7, 0], [0.88, 0.05], [1, 0.12], [1, 0.5], [0.97, 0.75], [0.78, 0.88], [0.42, 0.95], [0.16, 1]],
}

function makePart(group, apply, { delay = 0, lambda = 4, start = 0 } = {}) {
  return { group, apply, delay, lambda, t: start, dest: start, wait: 0 }
}

function canvasTexture(draw, w, h) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext("2d"), w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function camoTexture(colors) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = colors[0]
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 18; i += 1) {
      ctx.fillStyle = colors[i % 2 ? 1 : 2]
      ctx.beginPath()
      ctx.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 50, 16 + Math.random() * 24, Math.random() * 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }, 256, 256)
}

function checkerTexture() {
  const texture = canvasTexture((ctx, w, h) => {
    const size = 32
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        ctx.fillStyle = (x / size + y / size) % 2 ? "#f4f4f4" : "#e10600"
        ctx.fillRect(x, y, size, size)
      }
    }
  }, 256, 256)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  return texture
}

function labelTexture(text, color) {
  return canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = color
    ctx.font = "700 92px Arial"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(text, w / 2, h / 2)
  }, 512, 256)
}

function decalTexture(kind) {
  return canvasTexture((ctx, w, h) => {
    const c = w / 2
    if (kind === "raf") {
      ctx.fillStyle = "#1d4e89"
      ctx.beginPath()
      ctx.arc(c, c, 60, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#f4f4f4"
      ctx.beginPath()
      ctx.arc(c, c, 40, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#c1121f"
      ctx.beginPath()
      ctx.arc(c, c, 18, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    ctx.fillStyle = "#1d4e89"
    ctx.beginPath()
    ctx.arc(c, c, 60, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "#f7f7f2"
    ctx.beginPath()
    for (let i = 0; i < 5; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5
      const next = angle + Math.PI / 5
      const rOut = 36
      const rIn = 16
      ctx.lineTo(c + Math.cos(angle) * rOut, c + Math.sin(angle) * rOut)
      ctx.lineTo(c + Math.cos(next) * rIn, c + Math.sin(next) * rIn)
    }
    ctx.closePath()
    ctx.fill()
  }, 128, 128)
}

function liveryTexture(def) {
  const fedex = def.brand === "fedex" || def.lockedLivery === "fedex"
  return canvasTexture((ctx, w, h) => {
    const body = fedex ? "#f4f1fa" : (def.body || "#f4f8fb")
    const accent = fedex ? "#4D148C" : (def.accent || "#1d4e89")
    const orange = fedex ? "#FF6600" : (def.accent2 || accent)
    ctx.fillStyle = body
    ctx.fillRect(0, 0, w, h)
    const shade = ctx.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, "rgba(255,255,255,0.22)")
    shade.addColorStop(0.45, "rgba(255,255,255,0)")
    shade.addColorStop(1, "rgba(0,0,0,0.12)")
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    if (fedex) {
      // Classic Express freighter: white upper, grey belly, purple/orange titles.
      ctx.fillStyle = "#f7f7f5"
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = "#6a6e74"
      ctx.fillRect(0, h * 0.58, w, h * 0.42)
      const shade = ctx.createLinearGradient(0, 0, 0, h)
      shade.addColorStop(0, "rgba(255,255,255,0.2)")
      shade.addColorStop(0.5, "rgba(255,255,255,0)")
      shade.addColorStop(1, "rgba(0,0,0,0.1)")
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, w, h)
      // Thin purple cheatline
      ctx.fillStyle = accent
      ctx.fillRect(0, h * 0.545, w, h * 0.018)
      ctx.fillStyle = orange
      ctx.fillRect(0, h * 0.562, w, h * 0.01)
      ctx.textAlign = "left"
      ctx.textBaseline = "middle"
      const logoSize = Math.floor(h * 0.12)
      ctx.font = `900 ${logoSize}px Arial Black, Impact, sans-serif`
      const fedW = ctx.measureText("Fed").width
      ctx.fillStyle = accent
      ctx.fillText("Fed", w * 0.22, h * 0.4)
      ctx.fillStyle = orange
      ctx.fillText("Ex", w * 0.22 + fedW, h * 0.4)
      ctx.fillStyle = accent
      ctx.font = `700 ${Math.floor(h * 0.04)}px Arial, sans-serif`
      ctx.fillText("Express", w * 0.22, h * 0.5)
      ctx.font = `bold ${Math.floor(h * 0.045)}px sans-serif`
      ctx.fillText(def.number || "N601FE", w * 0.7, h * 0.78)
      for (let i = 0; i < 4; i += 1) {
        const x = w * 0.1 + i * w * 0.035
        ctx.fillStyle = "rgba(20, 36, 58, 0.88)"
        ctx.fillRect(x, h * 0.3, w * 0.022, h * 0.04)
      }
      return
    }
    ctx.fillStyle = accent
    ctx.globalAlpha = 0.92
    ctx.fillRect(0, h * 0.42, w, h * 0.08)
    ctx.globalAlpha = 0.35
    ctx.fillRect(0, h * 0.5, w, h * 0.035)
    ctx.globalAlpha = 1
    const winH = h * 0.055
    const winW = w * 0.045
    const y = h * 0.34
    for (let i = 0; i < 18; i += 1) {
      const x = w * 0.08 + i * (winW + w * 0.012)
      ctx.fillStyle = "rgba(20, 36, 58, 0.88)"
      ctx.fillRect(x, y, winW, winH)
      ctx.fillStyle = "rgba(170, 210, 240, 0.35)"
      ctx.fillRect(x + 1, y + 1, winW * 0.45, winH * 0.4)
    }
    ctx.fillStyle = accent
    ctx.font = `bold ${Math.floor(h * 0.07)}px sans-serif`
    ctx.fillText(def.number || "TF-001", w * 0.62, h * 0.78)
  }, 512, 512)
}

function makeMaterials(def) {
  const camo = def.camo ? camoTexture(def.camo) : null
  const livery = !camo && ["tube", "jumbo", "biz", "herc", "concorde", "twin"].includes(def.profile)
    ? liveryTexture(def)
    : null
  const map = camo || livery
  const metal = def.metal ?? (def.profile === "fighter" || def.profile === "concorde" ? 0.62 : 0.42)
  const rough = def.rough ?? (camo ? 0.55 : 0.28)
  const paint = new THREE.MeshPhysicalMaterial({
    color: map ? 0xffffff : new THREE.Color(def.body),
    map,
    metalness: metal,
    roughness: rough,
    clearcoat: camo ? 0.18 : 0.72,
    clearcoatRoughness: camo ? 0.4 : 0.16,
    envMapIntensity: 1.35,
    sheen: 0.15,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color("#dce9f8"),
  })
  const wing = paint.clone()
  wing.side = THREE.DoubleSide
  if (def.checker) {
    wing.map = checkerTexture()
    wing.color.set("#ffffff")
    wing.clearcoat = 0.45
  }
  const accent2Hex = def.accent2 || def.accent
  return {
    paint,
    wing,
    accent: new THREE.MeshPhysicalMaterial({
      color: def.accent,
      metalness: 0.45,
      roughness: 0.32,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.2,
      side: THREE.DoubleSide,
    }),
    accent2: new THREE.MeshPhysicalMaterial({
      name: "fedex-orange",
      color: accent2Hex,
      metalness: 0.5,
      roughness: 0.28,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.35,
      emissive: new THREE.Color(accent2Hex),
      emissiveIntensity: 0,
      side: THREE.DoubleSide,
    }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1a1d22, metalness: 0.55, roughness: 0.45, envMapIntensity: 1 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x8eb8d8,
      metalness: 0.1,
      roughness: 0.02,
      transmission: 0.72,
      transparent: true,
      opacity: 0.42,
      thickness: 0.45,
      side: THREE.DoubleSide,
      envMapIntensity: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.92 }),
    interior: new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.85 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa3ac, metalness: 0.92, roughness: 0.22, envMapIntensity: 1.4 }),
  }
}

function fuselageGeometry(def, length) {
  const shape = (def.id === "md11" ? PROFILES.md11 : null) || PROFILES[def.profile] || PROFILES.light
  const segs = def.id === "b747" || def.id === "md11" ? 72 : 48
  const points = shape.map(([radius, t]) => new THREE.Vector2(Math.max(0.02, radius * def.radius), t * length))
  const geometry = new THREE.LatheGeometry(points, segs)
  geometry.translate(0, -length / 2, 0)
  geometry.rotateX(Math.PI / 2)
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Engine-fire FX streaming aft from the nozzle (−Z), same facing as jet thrust cones.
 * Cone tip → aft; base sits at the exhaust. Layered hot core + cooler envelope + smoke.
 */
function makeEngineFire(r) {
  const group = new THREE.Group()
  group.visible = false
  group.userData.engineFire = true
  const layers = []

  // Point cone tip aft (−Z): rotX(π/2) maps local +Y → −Z (matches thrust flame).
  const aimAft = Math.PI / 2

  const jets = [
    // Cool outer envelope
    { color: 0xff1a00, op: 0.55, rad: 0.95, len: 3.6, y: 0.08, lift: 0.12 },
    // Mid orange
    { color: 0xff6a00, op: 0.78, rad: 0.62, len: 3.1, y: 0.12, lift: 0.18 },
    // Hot yellow
    { color: 0xffc233, op: 0.9, rad: 0.36, len: 2.45, y: 0.16, lift: 0.22 },
    // White-hot core
    { color: 0xfff6c8, op: 0.95, rad: 0.16, len: 1.7, y: 0.18, lift: 0.25 },
  ]
  for (const spec of jets) {
    const mat = new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: spec.op,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    mat.userData.baseOp = spec.op
    const len = r * spec.len
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(r * spec.rad, len, 10, 1, true), mat)
    mesh.rotation.x = aimAft
    // Base at nozzle (z≈0), tip trails aft. Slight lift so flame rides above the nacelle line.
    mesh.position.set(0, r * spec.y, -len * 0.5)
    group.add(mesh)
    layers.push({
      mesh,
      mat,
      baseX: 0,
      baseY: mesh.position.y,
      baseZ: mesh.position.z,
      lift: spec.lift,
      kind: "jet",
    })
  }

  // Side tongues — still mostly aft, with a little yaw so the blaze reads wider.
  for (const side of [-1, 1]) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff3d00,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    mat.userData.baseOp = 0.5
    const len = r * 2.2
    const lick = new THREE.Mesh(new THREE.ConeGeometry(r * 0.32, len, 7, 1, true), mat)
    lick.rotation.x = aimAft
    lick.rotation.z = side * 0.28
    lick.rotation.y = side * 0.22
    lick.position.set(side * r * 0.28, r * 0.22, -len * 0.45)
    group.add(lick)
    layers.push({
      mesh: lick,
      mat,
      baseX: lick.position.x,
      baseY: lick.position.y,
      baseZ: lick.position.z,
      lift: 0.15,
      kind: "lick",
    })
  }

  // Upward lick near the nozzle (buoyancy), still rooted at the exhaust.
  {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff5500,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    mat.userData.baseOp = 0.48
    const len = r * 1.8
    const up = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, len, 7, 1, true), mat)
    // Tip mostly up, slight aft lean.
    up.rotation.x = aimAft * 0.35
    up.position.set(0, r * 0.35 + len * 0.25, -r * 0.35)
    group.add(up)
    layers.push({
      mesh: up,
      mat,
      baseX: 0,
      baseY: up.position.y,
      baseZ: up.position.z,
      lift: 0.35,
      kind: "up",
    })
  }

  // Smoke streaming aft and rising behind the fire.
  for (let i = 0; i < 4; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x1a1410,
      transparent: true,
      opacity: 0.32 - i * 0.04,
      depthWrite: false,
    })
    mat.userData.baseOp = 0.32 - i * 0.04
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r * (0.4 + i * 0.18), 8, 8), mat)
    puff.position.set(
      (i % 2 === 0 ? -1 : 1) * r * 0.15 * (i + 1) * 0.35,
      r * (0.55 + i * 0.4),
      -r * (1.6 + i * 0.85)
    )
    group.add(puff)
    layers.push({
      mesh: puff,
      mat,
      baseX: puff.position.x,
      baseY: puff.position.y,
      baseZ: puff.position.z,
      lift: 0.5,
      kind: "smoke",
    })
  }

  const light = new THREE.PointLight(0xff4a18, 0, r * 18, 2)
  light.position.set(0, r * 0.35, -r * 0.9)
  group.add(light)
  return { group, layers, light }
}

/** Realistic FedEx Express titles — purple “Fed” + orange “Ex”, registration, fin mark. */
function addFedexMd11Brand(root, def, mats) {
  const brand = new THREE.Group()
  brand.name = "fedexBrand"
  const purple = mats.accent.clone()
  purple.name = "fedex-purple"
  const orange = (mats.accent2 || mats.accent).clone()
  orange.name = "fedex-orange"
  orange.emissiveIntensity = 0

  const titleTex = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    const size = Math.floor(h * 0.55)
    ctx.font = `900 ${size}px Arial Black, Impact, sans-serif`
    const fed = "Fed"
    const ex = "Ex"
    const fedW = ctx.measureText(fed).width
    const total = fedW + ctx.measureText(ex).width
    const x0 = (w - total) / 2
    ctx.fillStyle = "#4D148C"
    ctx.fillText(fed, x0, h * 0.42)
    ctx.fillStyle = "#FF6600"
    ctx.fillText(ex, x0 + fedW, h * 0.42)
    ctx.fillStyle = "#4D148C"
    ctx.font = `700 ${Math.floor(h * 0.16)}px Arial, sans-serif`
    ctx.textAlign = "center"
    ctx.fillText("Express", w * 0.5, h * 0.82)
  }, 1024, 256)
  titleTex.colorSpace = THREE.SRGBColorSpace

  const titleW = def.length * 0.22
  const titleH = def.radius * 0.42
  for (const side of [-1, 1]) {
    const title = new THREE.Mesh(
      new THREE.PlaneGeometry(titleW, titleH),
      new THREE.MeshBasicMaterial({
        map: titleTex,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
    title.position.set(side * (def.radius + 0.05), def.radius * 0.08, -def.length * 0.06)
    title.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2
    brand.add(title)
  }

  // Tail registration
  const regTex = labelTexture(def.number || "N601FE", "#4D148C")
  for (const side of [-1, 1]) {
    const reg = new THREE.Mesh(
      new THREE.PlaneGeometry(def.length * 0.08, def.radius * 0.18),
      new THREE.MeshBasicMaterial({ map: regTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    )
    reg.position.set(side * (def.radius + 0.04), -def.radius * 0.15, -def.length * 0.32)
    reg.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2
    brand.add(reg)
  }

  // Fin FedEx flash
  const finTex = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = `900 ${Math.floor(h * 0.42)}px Arial Black, Impact, sans-serif`
    const fedW = ctx.measureText("Fed").width
    const x0 = w * 0.5 - (fedW + ctx.measureText("Ex").width) / 2
    ctx.textAlign = "left"
    ctx.fillStyle = "#4D148C"
    ctx.fillText("Fed", x0, h * 0.52)
    ctx.fillStyle = "#FF6600"
    ctx.fillText("Ex", x0 + fedW, h * 0.52)
  }, 512, 256)
  finTex.colorSpace = THREE.SRGBColorSpace
  const finMark = new THREE.Mesh(
    new THREE.PlaneGeometry(def.length * 0.09, def.length * 0.045),
    new THREE.MeshBasicMaterial({ map: finTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  )
  finMark.rotation.y = Math.PI / 2
  finMark.position.set(0.12, def.radius * 0.55 + def.length * 0.12, -def.length * 0.4)
  brand.add(finMark)

  root.add(brand)
  return brand
}

/**
 * MD-11 freighter airframe details: cockpit panes, wing-body fairing, main-deck
 * cargo door, belly holds, #3 inlet trunk into the T-tail, radome, antennas.
 */
function addMd11Airframe(skin, def, mats) {
  const R = def.radius
  const L = def.length

  // Sharper Douglas radome
  const radome = new THREE.Mesh(new THREE.SphereGeometry(R * 0.92, 28, 20), mats.paint)
  radome.scale.set(0.88, 0.82, 1.35)
  radome.position.set(0, R * 0.02, L * 0.44)
  radome.castShadow = true
  skin.add(radome)

  // Multi-pane cockpit windshield (flat-ish MD-11 look)
  const glassY = R * 0.42
  const glassZ = L * 0.34
  const panes = [
    { x: 0, y: glassY + 0.08, z: glassZ + 0.35, w: R * 0.7, h: R * 0.28, yaw: 0, pitch: -0.35 },
    { x: -R * 0.55, y: glassY, z: glassZ + 0.15, w: R * 0.55, h: R * 0.32, yaw: -0.55, pitch: -0.2 },
    { x: R * 0.55, y: glassY, z: glassZ + 0.15, w: R * 0.55, h: R * 0.32, yaw: 0.55, pitch: -0.2 },
    { x: -R * 0.72, y: glassY - 0.05, z: glassZ - 0.05, w: R * 0.38, h: R * 0.28, yaw: -0.95, pitch: -0.08 },
    { x: R * 0.72, y: glassY - 0.05, z: glassZ - 0.05, w: R * 0.38, h: R * 0.28, yaw: 0.95, pitch: -0.08 },
  ]
  for (const p of panes) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.05, p.h, p.w), mats.glass)
    pane.position.set(p.x, p.y, p.z)
    pane.rotation.y = p.yaw
    pane.rotation.x = p.pitch
    skin.add(pane)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.04, p.h * 1.08, p.w * 1.08), mats.dark)
    frame.position.copy(pane.position)
    frame.rotation.copy(pane.rotation)
    skin.add(frame)
  }
  const brow = new THREE.Mesh(
    new THREE.BoxGeometry(R * 1.65, R * 0.08, R * 0.55),
    mats.dark
  )
  brow.position.set(0, R * 0.62, L * 0.32)
  brow.rotation.x = -0.25
  skin.add(brow)

  // Crew windows only (freighter)
  for (let i = 0; i < 5; i += 1) {
    const z = L * 0.22 - i * 0.55
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 0.48), mats.dark)
      frame.position.set(side * (R + 0.01), R * 0.28, z)
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.38), mats.glass)
      win.position.set(side * (R + 0.03), R * 0.28, z)
      skin.add(frame, win)
    }
  }

  // Wing–body fairing / keel
  const keel = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 24, 16), mats.paint)
  keel.scale.set(0.62, 0.42, 3.1)
  keel.position.set(0, -R * 0.58, def.wing.z + 0.4)
  keel.castShadow = true
  skin.add(keel)

  // Grey belly panel (classic freighter two-tone)
  const bellyMat = mats.dark.clone()
  bellyMat.color.set("#6a6e74")
  bellyMat.metalness = 0.35
  bellyMat.roughness = 0.55
  const belly = new THREE.Mesh(
    new THREE.CylinderGeometry(R * 0.98, R * 0.98, L * 0.55, 32, 1, true, Math.PI * 0.15, Math.PI * 0.7),
    bellyMat
  )
  belly.rotation.z = Math.PI / 2
  belly.rotation.y = Math.PI / 2
  belly.position.set(0, -R * 0.15, -L * 0.02)
  skin.add(belly)

  // Port main-deck cargo door (forward of wing)
  const doorZ = L * 0.08
  const doorH = R * 1.35
  const doorW = L * 0.11
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, doorH, doorW), mats.dark)
  doorFrame.position.set(-(R + 0.02), R * 0.05, doorZ)
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, doorH * 0.92, doorW * 0.9), mats.paint)
  doorPanel.position.set(-(R + 0.05), R * 0.05, doorZ)
  // Door hinge rail + latch strip
  const hingeRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH * 0.95, 0.08), mats.metal)
  hingeRail.position.set(-(R + 0.06), R * 0.05, doorZ + doorW * 0.42)
  skin.add(doorFrame, doorPanel, hingeRail)
  for (let i = 0; i < 3; i += 1) {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.12), mats.metal)
    latch.position.set(-(R + 0.07), -doorH * 0.3 + i * doorH * 0.3, doorZ - doorW * 0.35)
    skin.add(latch)
  }

  // Belly cargo doors
  for (const z of [-L * 0.08, L * 0.12]) {
    const hold = new THREE.Mesh(
      new THREE.BoxGeometry(R * 1.1, 0.06, L * 0.1),
      mats.dark
    )
    hold.position.set(0, -R * 0.95, z)
    skin.add(hold)
  }

  // #3 engine inlet trunk — the MD-11 signature scoop into the fin root
  const trunk = new THREE.Group()
  trunk.position.set(0, R * 0.78, -L * 0.34)
  const scoop = new THREE.Mesh(
    new THREE.CylinderGeometry(R * 0.38, R * 0.52, R * 2.8, 22),
    mats.paint
  )
  scoop.rotation.x = Math.PI / 2
  scoop.position.set(0, R * 0.12, -R * 0.35)
  scoop.castShadow = true
  const scoopLip = new THREE.Mesh(new THREE.TorusGeometry(R * 0.46, R * 0.055, 10, 24), mats.metal)
  scoopLip.position.set(0, R * 0.12, R * 1.0)
  const scoopDark = new THREE.Mesh(new THREE.CircleGeometry(R * 0.38, 22), mats.dark)
  scoopDark.position.set(0, R * 0.12, R * 0.95)
  // S-duct belly panel under the scoop
  const duct = new THREE.Mesh(new THREE.BoxGeometry(R * 0.85, R * 0.35, R * 1.8), mats.paint)
  duct.position.set(0, -R * 0.05, -R * 0.15)
  duct.castShadow = true
  // Blended cheek fairings into fin
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(R * 0.5, 14, 12), mats.paint)
    cheek.scale.set(0.5, 0.9, 1.55)
    cheek.position.set(side * R * 0.32, R * 0.4, -R * 0.55)
    cheek.castShadow = true
    trunk.add(cheek)
  }
  trunk.add(scoop, scoopLip, scoopDark, duct)
  skin.add(trunk)

  // APU exhaust on tail cone
  const apu = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.1, R * 0.14, R * 0.45, 12), mats.dark)
  apu.rotation.x = Math.PI / 2
  apu.position.set(R * 0.25, -R * 0.05, -L * 0.47)
  skin.add(apu)

  // Satcom / antenna farm
  const sat = new THREE.Mesh(new THREE.SphereGeometry(R * 0.16, 12, 10), mats.paint)
  sat.scale.set(1.2, 0.4, 1.5)
  sat.position.set(0, R * 1.02, L * 0.05)
  skin.add(sat)
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, R * 0.45, 6), mats.dark)
  ant.position.set(0, R * 1.15, -L * 0.05)
  skin.add(ant)

  // Subtle panel seams
  for (let i = 0; i < 7; i += 1) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(R * 1.98, 0.01, 0.018), mats.dark)
    seam.position.set(0, R * 0.15, -L * 0.28 + i * L * 0.09)
    skin.add(seam)
  }
}

/** MD-11 wing turbofan — long high-bypass cowling, thick intake lip, short pylon. */
function makeMd11Turbofan(engine, mats) {
  const mount = new THREE.Group()
  const r = engine.r
  const cowling = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 1.02, r * 0.86, r * 4.0, 28),
    mats.paint
  )
  cowling.rotation.x = Math.PI / 2
  cowling.castShadow = true
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, r * 0.09, 12, 28), mats.metal)
  lip.position.z = r * 1.95
  const intake = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 28), mats.dark)
  intake.position.z = r * 1.9
  const fan = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.84, r * 0.84, r * 0.1, 24),
    new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.85, roughness: 0.25 })
  )
  fan.rotation.x = Math.PI / 2
  fan.position.z = r * 1.55
  const spinner = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 12, 10), mats.metal)
  spinner.scale.set(1, 1, 1.4)
  spinner.position.z = r * 1.65
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.4, r * 0.48, r * 1.6, 18),
    mats.metal
  )
  core.rotation.x = Math.PI / 2
  core.position.z = -r * 0.35
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.36, r * 0.5, r * 0.85, 18),
    mats.dark
  )
  nozzle.rotation.x = Math.PI / 2
  nozzle.position.z = -r * 1.85
  const mixer = new THREE.Mesh(new THREE.TorusGeometry(r * 0.42, r * 0.04, 8, 18), mats.metal)
  mixer.position.z = -r * 1.55
  mount.add(cowling, lip, intake, fan, spinner, core, nozzle, mixer)
  if (engine.pylon) {
    const pylonH = Math.max(0.55, Math.abs(engine.y) * 0.42 + r * 0.55)
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(r * 0.32, pylonH, r * 2.2),
      mats.paint
    )
    pylon.position.set(0, pylonH * 0.42 + r * 0.15, r * 0.1)
    pylon.castShadow = true
    const fillet = new THREE.Mesh(new THREE.BoxGeometry(r * 0.55, r * 0.22, r * 1.6), mats.paint)
    fillet.position.set(0, Math.abs(engine.y) * 0.08 + r * 0.55, r * 0.15)
    mount.add(pylon, fillet)
  }
  return mount
}

/** #3 T-tail engine — short nacelle nestled in the fin root, aft of the inlet trunk. */
function makeMd11TailEngine(engine, mats) {
  const mount = new THREE.Group()
  const r = engine.r
  const nacelle = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.95, r * 0.78, r * 3.2, 24),
    mats.paint
  )
  nacelle.rotation.x = Math.PI / 2
  nacelle.castShadow = true
  const intake = new THREE.Mesh(new THREE.CircleGeometry(r * 0.7, 22), mats.dark)
  intake.position.z = r * 1.55
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 0.75, r * 0.06, 10, 22), mats.metal)
  lip.position.z = r * 1.45
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.32, r * 0.4, r * 0.7, 14),
    mats.metal
  )
  core.rotation.x = Math.PI / 2
  core.position.z = -r * 1.35
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.3, r * 0.42, r * 0.55, 14),
    mats.dark
  )
  nozzle.rotation.x = Math.PI / 2
  nozzle.position.z = -r * 1.75
  // Vertical fin fillet so #3 reads as built into the tail
  const fillet = new THREE.Mesh(new THREE.BoxGeometry(r * 0.35, r * 1.4, r * 2.2), mats.paint)
  fillet.position.set(0, r * 0.55, -r * 0.2)
  fillet.castShadow = true
  mount.add(nacelle, intake, lip, core, nozzle, fillet)
  return mount
}

/** High-bypass turbofan nacelle for the Queen — intake lip, fan face, core, nozzle. */
function makeQueenTurbofan(engine, mats) {
  const mount = new THREE.Group()
  const r = engine.r
  const cowling = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 1.02, r * 0.88, r * 4.2, 28),
    mats.paint
  )
  cowling.rotation.x = Math.PI / 2
  cowling.castShadow = true
  cowling.receiveShadow = true
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, r * 0.1, 12, 28), mats.metal)
  lip.position.z = r * 2.05
  const intake = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 28), mats.dark)
  intake.position.z = r * 2.0
  // Spinning fan disk
  const fan = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.82, r * 0.82, r * 0.12, 24),
    new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.85, roughness: 0.25 })
  )
  fan.rotation.x = Math.PI / 2
  fan.position.z = r * 1.55
  fan.castShadow = true
  const spinner = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 16, 12), mats.metal)
  spinner.scale.set(1, 1, 1.35)
  spinner.position.z = r * 1.72
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.42, r * 0.48, r * 1.8, 18),
    mats.metal
  )
  core.rotation.x = Math.PI / 2
  core.position.z = -r * 0.35
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.38, r * 0.52, r * 0.9, 18),
    mats.metal
  )
  nozzle.rotation.x = Math.PI / 2
  nozzle.position.z = -r * 1.85
  const mixer = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.55, r * 0.62, r * 0.35, 16),
    mats.dark
  )
  mixer.rotation.x = Math.PI / 2
  mixer.position.z = -r * 1.45
  mount.add(cowling, lip, intake, fan, spinner, core, nozzle, mixer)
  if (engine.pylon) {
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(r * 0.28, Math.max(0.55, Math.abs(engine.y) * 0.45 + r * 0.55), r * 2.1),
      mats.paint
    )
    pylon.position.set(0, Math.abs(engine.y) * 0.28 + r * 0.2, r * 0.15)
    pylon.castShadow = true
    const fillet = new THREE.Mesh(
      new THREE.BoxGeometry(r * 0.5, r * 0.22, r * 1.4),
      mats.paint
    )
    fillet.position.set(0, Math.abs(engine.y) * 0.12 + r * 0.55, r * 0.2)
    mount.add(pylon, fillet)
  }
  return mount
}

/**
 * Iconic 747 forward upper deck + fairing + dual window belts.
 * Call after the base fuselage so the Queen never reads as a plain tube or A380.
 */
function addQueen747Airframe(skin, def, mats) {
  const R = def.radius
  const L = def.length
  // Upper deck capsule (classic hump) — longer & flatter than a simple sphere.
  const deckPts = [
    [0.15, 0],
    [0.55, 0.04],
    [0.92, 0.12],
    [1, 0.28],
    [1, 0.72],
    [0.75, 0.9],
    [0.28, 0.98],
    [0.05, 1],
  ].map(([r, t]) => new THREE.Vector2(Math.max(0.04, r * R * 0.72), t * L * 0.34))
  const deckGeo = new THREE.LatheGeometry(deckPts, 56)
  deckGeo.translate(0, -L * 0.17, 0)
  deckGeo.rotateX(Math.PI / 2)
  deckGeo.computeVertexNormals()
  const deck = new THREE.Mesh(deckGeo, mats.paint)
  deck.position.set(0, R * 0.78, L * 0.2)
  deck.castShadow = true
  deck.receiveShadow = true
  skin.add(deck)

  // Smooth blend from hump into main tube
  const blend = new THREE.Mesh(new THREE.SphereGeometry(R * 0.62, 24, 18), mats.paint)
  blend.scale.set(0.95, 0.42, 1.55)
  blend.position.set(0, R * 0.58, L * 0.02)
  blend.castShadow = true
  skin.add(blend)

  // Upper-deck cockpit glass
  const upperGlass = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.55, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    mats.glass
  )
  upperGlass.scale.set(0.95, 0.55, 1.05)
  upperGlass.position.set(0, R * 1.05, L * 0.32)
  skin.add(upperGlass)

  // Dual window belts (main deck + upper deck)
  const addWindows = (y, z0, z1, count, w, h) => {
    for (let i = 0; i < count; i += 1) {
      const z = z0 + (i / Math.max(1, count - 1)) * (z1 - z0)
      for (const side of [-1, 1]) {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, w), mats.glass)
        pane.position.set(side * (R + 0.02), y, z)
        skin.add(pane)
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.03, h * 1.15, w * 1.2), mats.dark)
        frame.position.set(side * (R + 0.01), y, z)
        skin.add(frame)
      }
    }
  }
  addWindows(R * 0.22, -L * 0.28, L * 0.22, 28, 0.38, 0.42)
  addWindows(R * 0.95, L * 0.06, L * 0.3, 10, 0.32, 0.34)

  // Wing–body belly fairing (747 “keel”)
  const keel = new THREE.Mesh(new THREE.SphereGeometry(R * 0.95, 20, 14), mats.paint)
  keel.scale.set(0.55, 0.38, 2.8)
  keel.position.set(0, -R * 0.55, def.wing.z)
  keel.castShadow = true
  skin.add(keel)

  // Nose radome seam
  const radome = new THREE.Mesh(new THREE.SphereGeometry(R * 0.95, 20, 14), mats.paint)
  radome.scale.set(0.92, 0.88, 1.15)
  radome.position.set(0, R * 0.05, L * 0.42)
  skin.add(radome)

  // APU exhaust at tail cone
  const apu = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.12, R * 0.16, R * 0.5, 12), mats.dark)
  apu.rotation.x = Math.PI / 2
  apu.position.set(0, R * 0.15, -L * 0.48)
  skin.add(apu)

  // Antenna / satcom blister on upper fuselage
  const sat = new THREE.Mesh(new THREE.SphereGeometry(R * 0.18, 12, 10), mats.paint)
  sat.scale.set(1.1, 0.45, 1.4)
  sat.position.set(0, R * 1.05, L * 0.05)
  skin.add(sat)
}

/** Ogival slender-delta — curved LE, long root, sharp tip (Concorde). */
function deltaWingGeometry(side, halfSpan, root, tip, sweep, thickness) {
  const y0 = Math.max(0.1, thickness * 0.5)
  // f = span fraction. LE curves aft; TE stays relatively straight.
  const stations = [
    { f: 0, le: root * 0.48, te: -root * 0.52, y: 1 },
    { f: 0.12, le: root * 0.36, te: -root * 0.5, y: 0.95 },
    { f: 0.28, le: root * 0.12, te: -root * 0.46, y: 0.82 },
    { f: 0.48, le: -sweep * 0.12, te: -root * 0.38 - sweep * 0.15, y: 0.62 },
    { f: 0.7, le: -sweep * 0.42, te: -sweep * 0.55 - tip * 0.2, y: 0.38 },
    { f: 0.88, le: -sweep * 0.68, te: -sweep * 0.78 - tip * 0.35, y: 0.2 },
    { f: 1, le: -sweep * 0.82, te: -sweep * 0.86 - tip * 0.45, y: 0.08 },
  ]
  const verts = []
  for (const s of stations) {
    const x = side * halfSpan * s.f
    const y = y0 * s.y
    verts.push(x, -y, s.te, x, -y, s.le, x, y, s.te, x, y, s.le)
  }
  const idx = []
  for (let i = 0; i < stations.length - 1; i += 1) {
    const a = i * 4
    const b = a + 4
    const quads = [
      [a, a + 1, b + 1, b],
      [a + 2, b + 2, b + 3, a + 3],
      [a, b, b + 2, a + 2],
      [a + 1, a + 3, b + 3, b + 1],
    ]
    for (const [p0, p1, p2, p3] of quads) {
      if (side > 0) idx.push(p0, p1, p2, p0, p2, p3)
      else idx.push(p0, p2, p1, p0, p3, p2)
    }
  }
  const tipBase = (stations.length - 1) * 4
  if (side > 0) {
    idx.push(0, 2, 3, 0, 3, 1)
    idx.push(tipBase, tipBase + 1, tipBase + 3, tipBase, tipBase + 3, tipBase + 2)
  } else {
    idx.push(0, 3, 2, 0, 1, 3)
    idx.push(tipBase, tipBase + 3, tipBase + 1, tipBase, tipBase + 2, tipBase + 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  return geometry
}

/** Swept Concorde-style vertical fin. */
function verticalFinGeometry(height, rootChord, tipChord, sweep = 0) {
  const leRoot = rootChord * 0.42
  const teRoot = -rootChord * 0.58
  const leTip = leRoot - sweep
  const teTip = leTip - tipChord
  const t0 = 0.11
  const t1 = 0.045
  const verts = [
    -t0, 0, teRoot,
    t0, 0, teRoot,
    t0, 0, leRoot,
    -t0, 0, leRoot,
    -t1, height, teTip,
    t1, height, teTip,
    t1, height, leTip,
    -t1, height, leTip,
  ]
  const idx = [
    0, 1, 2, 0, 2, 3,
    4, 6, 5, 4, 7, 6,
    0, 4, 5, 0, 5, 1,
    1, 5, 6, 1, 6, 2,
    2, 6, 7, 2, 7, 3,
    3, 7, 4, 3, 4, 0,
  ]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  return geometry
}

function taperedWingGeometry(side, halfSpan, root, tip, sweep, thickness) {
  const x1 = side * halfSpan
  const stations = [
    { f: 0, yTop: thickness * 0.55, yBot: -thickness * 0.35 },
    { f: 0.18, yTop: thickness * 0.72, yBot: -thickness * 0.42 },
    { f: 0.45, yTop: thickness * 0.48, yBot: -thickness * 0.28 },
    { f: 0.78, yTop: thickness * 0.22, yBot: -thickness * 0.14 },
    { f: 1, yTop: thickness * 0.04, yBot: -thickness * 0.04 },
  ]
  const verts = []
  const push = (x, y, z) => verts.push(x, y, z)
  for (const station of stations) {
    const zRoot = root / 2 - station.f * root
    const zTip = tip / 2 - sweep - station.f * tip
    push(0, station.yBot, zRoot)
    push(x1, station.yBot * 0.72, zTip)
    push(0, station.yTop, zRoot)
    push(x1, station.yTop * 0.72, zTip)
  }
  const idx = []
  for (let i = 0; i < stations.length - 1; i += 1) {
    const a = i * 4
    const b = a + 4
    const quads = [
      [a, a + 1, b + 1, b],
      [a + 2, b + 2, b + 3, a + 3],
      [a, b, b + 2, a + 2],
      [a + 1, a + 3, b + 3, b + 1],
    ]
    for (const [p0, p1, p2, p3] of quads) {
      if (side > 0) idx.push(p0, p1, p2, p0, p2, p3)
      else idx.push(p0, p2, p1, p0, p3, p2)
    }
  }
  const last = (stations.length - 1) * 4
  if (side > 0) {
    idx.push(0, 2, 3, 0, 3, 1)
    idx.push(last, last + 1, last + 3, last, last + 3, last + 2)
  } else {
    idx.push(0, 3, 2, 0, 1, 3)
    idx.push(last, last + 3, last + 1, last, last + 2, last + 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  return geometry
}

/** Lowest point near the fuselage centerline — ignores hanging engines/wingtips. */
function measureCenterBelly(root) {
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  // Keep this tight — a wide gate pulls in wing engines and reports y≈0.
  const halfBody = Math.max(0.35, Math.min(size.x * 0.06, size.x * 0.5))
  let minY = Infinity
  const point = new THREE.Vector3()
  root.traverse((node) => {
    if (!node.isMesh || !node.geometry?.attributes?.position) return
    const pos = node.geometry.attributes.position
    const step = Math.max(1, Math.floor(pos.count / 2000))
    for (let i = 0; i < pos.count; i += step) {
      point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld)
      root.worldToLocal(point)
      if (Math.abs(point.x) > halfBody) continue
      // Mid-body only — skip nose/tail extremes.
      if (point.z > size.z * 0.35 || point.z < -size.z * 0.3) continue
      minY = Math.min(minY, point.y)
    }
  })
  return Number.isFinite(minY) ? minY : 0
}

/**
 * Y where gear struts should meet the airframe, in CRAFT-ROOT local space.
 * Samples the model underside near the centerline and clamps to the outer
 * skin so we never hang gear from cabin-volume percentiles (that left a
 * multi-meter gap under the belly).
 */
function measureGearAttachY(craftRoot, modelRoot) {
  craftRoot.updateMatrixWorld(true)
  modelRoot.updateMatrixWorld(true)
  const worldBox = new THREE.Box3().setFromObject(modelRoot)
  const min = worldBox.min.clone()
  const max = worldBox.max.clone()
  craftRoot.worldToLocal(min)
  craftRoot.worldToLocal(max)
  const loY = Math.min(min.y, max.y)
  const hiY = Math.max(min.y, max.y)
  const loX = Math.min(min.x, max.x)
  const hiX = Math.max(min.x, max.x)
  const loZ = Math.min(min.z, max.z)
  const hiZ = Math.max(min.z, max.z)
  const cx = (loX + hiX) * 0.5
  const cz = (loZ + hiZ) * 0.5
  const halfX = Math.max(0.22, (hiX - loX) * 0.04)
  const halfZ = Math.max(0.8, (hiZ - loZ) * 0.18)

  const samples = []
  const point = new THREE.Vector3()
  modelRoot.traverse((node) => {
    if (!node.isMesh || !node.geometry?.attributes?.position) return
    const pos = node.geometry.attributes.position
    const step = Math.max(1, Math.floor(pos.count / 2000))
    for (let i = 0; i < pos.count; i += step) {
      point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld)
      craftRoot.worldToLocal(point)
      if (Math.abs(point.x - cx) > halfX) continue
      if (Math.abs(point.z - cz) > halfZ) continue
      samples.push(point.y)
    }
  })
  if (samples.length < 6) return loY + 0.04
  samples.sort((a, b) => a - b)
  // ~5th percentile skips antenna crumbs; hard cap keeps us on outer skin.
  const idx = Math.min(samples.length - 1, Math.max(0, Math.floor(samples.length * 0.05)))
  const pct = samples[idx]
  const cap = loY + Math.max(0.08, (hiY - loY) * 0.1)
  return Math.min(pct, cap)
}

function seatPoint(def, real = null) {
  // GLB airframes sit on the ground with the cabin well above y=0 — place the
  // flight deck from the measured mesh so cockpit cam isn't under the belly.
  if (real?.size) {
    const nose = real.size.z * 0.5
    const behindNose = Math.min(6.2, Math.max(3.4, def.length * 0.085))
    const z = nose - behindNose
    const y = THREE.MathUtils.clamp(real.size.y * 0.46, 1.6, real.size.y * 0.62)
    return new THREE.Vector3(0, y, z)
  }
  let z = def.length * 0.06
  let y = def.radius * 0.22
  if (def.profile === "fighter" || def.profile === "aerobat") {
    z = def.length * 0.1
    y = def.radius * 0.18
  } else if (def.openings === "canopy") {
    z = def.length * 0.05
    y = def.radius * 0.2
  } else if (["tube", "jumbo", "biz", "concorde", "herc"].includes(def.profile)) {
    // Nose / flight-deck seat, not mid-cabin.
    z = def.length * 0.34
    y = def.radius * 0.15
  }
  return new THREE.Vector3(0, y, z)
}

function makePanelTexture(size = 320) {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.userData.shared = false
  return { canvas, ctx, texture }
}

function makePfdTexture() {
  return makePanelTexture(640)
}

function drawTape(ctx, x, y, w, h, value, step, format, color) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.fillStyle = "rgba(6, 12, 20, 0.92)"
  ctx.fillRect(x, y, w, h)
  const mid = y + h / 2
  const pxPer = h / (step * 8)
  const base = Math.floor(value / step) * step
  const font = Math.max(12, Math.round(h * 0.07))
  ctx.strokeStyle = "rgba(240, 245, 255, 0.4)"
  ctx.fillStyle = color
  ctx.font = `700 ${font}px monospace`
  ctx.textAlign = "center"
  ctx.lineWidth = Math.max(1, h * 0.004)
  for (let v = base - step * 6; v <= base + step * 6; v += step) {
    const yy = mid - (v - value) * pxPer
    const major = v % (step * 5) === 0
    ctx.beginPath()
    ctx.moveTo(x + (major ? 2 : w * 0.38), yy)
    ctx.lineTo(x + w - 2, yy)
    ctx.stroke()
    if (major) ctx.fillText(format(v), x + w * 0.48, yy + font * 0.35)
  }
  const boxH = font + 14
  ctx.fillStyle = "#071018"
  ctx.fillRect(x - 2, mid - boxH * 0.5, w + 4, boxH)
  ctx.strokeStyle = "#f6f1e4"
  ctx.lineWidth = 2
  ctx.strokeRect(x - 2, mid - boxH * 0.5, w + 4, boxH)
  ctx.fillStyle = "#35ffd2"
  ctx.font = `700 ${font + 4}px monospace`
  ctx.fillText(format(value), x + w * 0.5, mid + font * 0.35)
  ctx.restore()
}

function drawPfd(panel, info) {
  const { ctx, canvas, texture } = panel
  const w = canvas.width
  const h = canvas.height
  const bank = info.bank || 0
  const pitch = info.pitch || 0
  const spd = Math.max(0, Math.round((info.speed || 0) * 3.6))
  const alt = Math.max(0, Math.round(info.alt || 0))
  const hdg = Math.round(((info.heading || 0) + 360) % 360)
  const vsi = Math.round(info.vsi || 0)
  const cx = w * 0.5
  const cy = h * 0.48
  const px = (n) => n * (h / 320)

  ctx.fillStyle = "#050910"
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = "#0c141e"
  ctx.fillRect(0, 0, w, px(26))
  ctx.font = `700 ${Math.round(px(13))}px monospace`
  ctx.textAlign = "center"
  ctx.fillStyle = info.ap ? "#35ffd2" : "#9aa8b8"
  ctx.fillText(info.ap ? "A/THR" : "MAN THR", w * 0.22, px(18))
  ctx.fillStyle = "#35ffd2"
  ctx.fillText(info.ap ? "LNAV" : "HDG", w * 0.5, px(18))
  ctx.fillStyle = "#ffb703"
  ctx.fillText(info.ap ? "VNAV" : "V/S", w * 0.78, px(18))

  ctx.save()
  ctx.beginPath()
  ctx.rect(w * 0.17, px(34), w * 0.66, h - px(78))
  ctx.clip()
  ctx.translate(cx, cy)
  ctx.rotate(-bank)
  const pitchPx = THREE.MathUtils.clamp(pitch * (180 / Math.PI), -28, 28) * px(3.1)
  ctx.translate(0, pitchPx)
  const sky = ctx.createLinearGradient(0, -h, 0, 0)
  sky.addColorStop(0, "#041833")
  sky.addColorStop(1, "#2f86d0")
  ctx.fillStyle = sky
  ctx.fillRect(-w, -h, w * 2, h)
  const ground = ctx.createLinearGradient(0, 0, 0, h)
  ground.addColorStop(0, "#8a6236")
  ground.addColorStop(1, "#24160c")
  ctx.fillStyle = ground
  ctx.fillRect(-w, 0, w * 2, h)
  ctx.fillStyle = "#f7fbff"
  ctx.fillRect(-w, -px(2), w * 2, px(4))
  ctx.strokeStyle = "rgba(255,255,255,0.9)"
  ctx.fillStyle = "rgba(255,255,255,0.95)"
  ctx.lineWidth = px(2)
  ctx.font = `700 ${Math.round(px(12))}px monospace`
  ctx.textAlign = "center"
  for (let deg = -40; deg <= 40; deg += 5) {
    if (deg === 0) continue
    const y = -deg * px(3.1)
    const major = Math.abs(deg) % 10 === 0
    const len = major ? px(52) : px(24)
    ctx.beginPath()
    ctx.moveTo(-len, y)
    ctx.lineTo(-len * 0.18, y)
    ctx.moveTo(len * 0.18, y)
    ctx.lineTo(len, y)
    const tick = deg > 0 ? px(8) : -px(8)
    ctx.moveTo(-len, y)
    ctx.lineTo(-len, y + tick)
    ctx.moveTo(len, y)
    ctx.lineTo(len, y + tick)
    ctx.stroke()
    if (major) {
      ctx.fillText(String(Math.abs(deg)), -len - px(16), y + px(4))
      ctx.fillText(String(Math.abs(deg)), len + px(16), y + px(4))
    }
  }
  ctx.restore()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = "#f6f1e4"
  ctx.fillStyle = "#f6f1e4"
  ctx.lineWidth = px(2)
  ctx.beginPath()
  ctx.arc(0, 0, px(108), -Math.PI * 0.78, -Math.PI * 0.22)
  ctx.stroke()
  for (const deg of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
    const a = (-90 + deg) * (Math.PI / 180)
    const inner = Math.abs(deg) % 30 === 0 ? px(96) : px(102)
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner)
    ctx.lineTo(Math.cos(a) * px(110), Math.sin(a) * px(110))
    ctx.stroke()
  }
  ctx.rotate(-bank)
  ctx.beginPath()
  ctx.moveTo(0, -px(112))
  ctx.lineTo(-px(8), -px(98))
  ctx.lineTo(px(8), -px(98))
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = "#111"
  ctx.lineWidth = px(5)
  ctx.beginPath()
  ctx.moveTo(cx - px(48), cy)
  ctx.lineTo(cx - px(14), cy)
  ctx.moveTo(cx + px(14), cy)
  ctx.lineTo(cx + px(48), cy)
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx, cy + px(16))
  ctx.stroke()
  ctx.strokeStyle = "#ffb703"
  ctx.lineWidth = px(2.4)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(cx, cy, px(4), 0, Math.PI * 2)
  ctx.stroke()
  if (info.ap) {
    ctx.strokeStyle = "#d456ff"
    ctx.lineWidth = px(2)
    ctx.beginPath()
    ctx.moveTo(cx - px(36), cy - px(10))
    ctx.lineTo(cx + px(36), cy - px(10))
    ctx.moveTo(cx, cy - px(28))
    ctx.lineTo(cx, cy + px(28))
    ctx.stroke()
  }

  drawTape(ctx, px(8), px(40), px(52), h - px(96), spd, 10, (v) => String(Math.max(0, Math.round(v))), "#d6ecff")
  drawTape(ctx, w - px(60), px(40), px(52), h - px(96), alt, 100, (v) => String(Math.max(0, Math.round(v))), "#d6ecff")

  ctx.fillStyle = "rgba(6,12,20,0.94)"
  ctx.fillRect(w * 0.22, h - px(42), w * 0.56, px(28))
  ctx.strokeStyle = "rgba(246,241,228,0.35)"
  ctx.strokeRect(w * 0.22, h - px(42), w * 0.56, px(28))
  ctx.fillStyle = "#ffb703"
  ctx.font = `700 ${Math.round(px(16))}px monospace`
  ctx.textAlign = "center"
  ctx.fillText(String(hdg).padStart(3, "0"), cx, h - px(22))
  ctx.fillStyle = "#c8d2de"
  ctx.font = `700 ${Math.round(px(11))}px monospace`
  for (let d = -30; d <= 30; d += 10) {
    if (d === 0) continue
    const hh = (hdg + d + 360) % 360
    ctx.fillText(String(Math.round(hh)).padStart(3, "0"), cx + d * px(2.3), h - px(23))
  }

  ctx.fillStyle = vsi >= 0 ? "#35ffd2" : "#ffb703"
  ctx.font = `700 ${Math.round(px(13))}px monospace`
  ctx.textAlign = "right"
  ctx.fillText(`${vsi > 0 ? "+" : ""}${vsi}`, w - px(8), h - px(8))
  ctx.textAlign = "left"
  ctx.fillStyle = "#9ad8ff"
  ctx.fillText(info.gear || "", px(10), h - px(8))

  if (info.warn) {
    ctx.fillStyle = "#c1121f"
    ctx.fillRect(w * 0.22, px(32), w * 0.56, px(22))
    ctx.fillStyle = "#fff"
    ctx.font = `700 ${Math.round(px(13))}px monospace`
    ctx.textAlign = "center"
    ctx.fillText(String(info.warn).toUpperCase(), cx, px(48))
  } else if (typeof info.fuel === "number" && info.fuel < 0.18) {
    ctx.fillStyle = info.fuel <= 0 ? "#c1121f" : "#8a5a00"
    ctx.fillRect(w * 0.3, px(32), w * 0.4, px(20))
    ctx.fillStyle = "#fff"
    ctx.font = `700 ${Math.round(px(12))}px monospace`
    ctx.textAlign = "center"
    ctx.fillText(info.fuel <= 0 ? "FUEL" : "LOW FUEL", cx, px(46))
  }
  texture.needsUpdate = true
}

function drawNd(panel, info) {
  const { ctx, canvas, texture } = panel
  const w = canvas.width
  const h = canvas.height
  const hdg = ((info.heading || 0) + 360) % 360
  const cx = w / 2
  const cy = h * 0.62
  const px = (n) => n * (h / 320)
  ctx.fillStyle = "#03140f"
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = "#06281c"
  ctx.beginPath()
  ctx.arc(cx, cy, px(150), Math.PI, 0)
  ctx.fill()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((-hdg * Math.PI) / 180)
  ctx.strokeStyle = "#1d6b4a"
  ctx.lineWidth = px(1.4)
  for (const r of [px(46), px(92), px(138)]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.strokeStyle = "rgba(53,255,210,0.35)"
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, -px(150))
  ctx.stroke()
  ctx.fillStyle = "#b7fff0"
  ctx.font = `700 ${Math.round(px(13))}px monospace`
  ctx.textAlign = "center"
  const labels = ["N", "3", "6", "E", "12", "15", "S", "21", "24", "W", "30", "33"]
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2
    ctx.fillText(labels[i], Math.sin(a) * px(124), -Math.cos(a) * px(124) + px(4))
  }
  ctx.strokeStyle = "#d456ff"
  ctx.lineWidth = px(3)
  ctx.beginPath()
  ctx.moveTo(0, px(8))
  ctx.lineTo(px(18), -px(70))
  ctx.lineTo(px(8), -px(130))
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = "#071610"
  ctx.beginPath()
  ctx.moveTo(cx, cy - px(18))
  ctx.lineTo(cx - px(12), cy + px(16))
  ctx.lineTo(cx, cy + px(8))
  ctx.lineTo(cx + px(12), cy + px(16))
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = "#35ffd2"
  ctx.lineWidth = px(2)
  ctx.stroke()

  const thr = Math.round((info.throttle || 0) * 100)
  const vsi = Math.round(info.vsi || 0)
  ctx.fillStyle = "#0a1c16"
  ctx.fillRect(0, 0, w, px(28))
  ctx.fillStyle = "#ffb703"
  ctx.font = `700 ${Math.round(px(15))}px monospace`
  ctx.textAlign = "left"
  ctx.fillText(`TRK ${String(Math.round(hdg)).padStart(3, "0")}`, px(12), px(20))
  ctx.fillStyle = "#35ffd2"
  ctx.textAlign = "right"
  ctx.fillText(`${thr}% N1`, w - px(12), px(20))
  ctx.fillStyle = "#9ad8ff"
  ctx.font = `700 ${Math.round(px(13))}px monospace`
  ctx.textAlign = "left"
  ctx.fillText(`VS ${vsi > 0 ? "+" : ""}${vsi}`, px(12), h - px(14))
  ctx.fillText(info.gear || "GEAR", px(120), h - px(14))
  ctx.textAlign = "right"
  ctx.fillStyle = "#c8d2de"
  ctx.fillText("40 NM", w - px(12), h - px(14))
  texture.needsUpdate = true
}

function drawEicas(panel, info) {
  const { ctx, canvas, texture } = panel
  const w = canvas.width
  const h = canvas.height
  const px = (n) => n * (h / 320)
  const thr = info.throttle || 0
  const n1 = Math.round(thr * 92 + 22)
  const egt = Math.round(380 + thr * 420)
  const ff = Math.round(640 + thr * 4800)
  const flap = Math.round((info.flap || 0) * 40)
  const engines = Math.max(1, Math.min(4, info.engines || 2))
  ctx.fillStyle = "#071018"
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = "#102033"
  ctx.fillRect(0, 0, w, px(26))
  ctx.fillStyle = "#9ad8ff"
  ctx.font = `700 ${Math.round(px(14))}px monospace`
  ctx.textAlign = "center"
  ctx.fillText("ENGINE  ·  STATUS", w / 2, px(18))

  const gap = w / engines
  for (let i = 0; i < engines; i += 1) {
    const x = gap * i + gap * 0.5
    const jitter = ((i % 2) - 0.5) * 1.4
    const val = THREE.MathUtils.clamp(n1 + jitter, 0, 104)
    const top = px(44)
    const barH = px(110)
    ctx.fillStyle = "#0c1824"
    ctx.fillRect(x - px(16), top, px(32), barH)
    ctx.fillStyle = val > 96 ? "#ff2d2d" : "#35ffd2"
    const filled = barH * (val / 104)
    ctx.fillRect(x - px(16), top + barH - filled, px(32), filled)
    ctx.strokeStyle = "#8fb4cc"
    ctx.strokeRect(x - px(16), top, px(32), barH)
    ctx.fillStyle = "#f6f1e4"
    ctx.font = `700 ${Math.round(px(16))}px monospace`
    ctx.fillText(String(Math.round(val)), x, top + barH + px(22))
    ctx.fillStyle = "#9ad8ff"
    ctx.font = `700 ${Math.round(px(12))}px monospace`
    ctx.fillText(`N1  E${i + 1}`, x, top + barH + px(40))
    ctx.fillStyle = "#ffb703"
    ctx.fillText(`${egt + i * 6}`, x, top + barH + px(58))
  }

  ctx.textAlign = "left"
  ctx.font = `700 ${Math.round(px(13))}px monospace`
  ctx.fillStyle = "#d6ecff"
  ctx.fillText(`FF  ${ff} PPH`, px(14), h - px(78))
  ctx.fillText(`EGT ${egt}°C`, px(14), h - px(60))
  ctx.fillStyle = "#9ad8ff"
  ctx.fillText(`FLAP ${flap}`, px(14), h - px(40))
  ctx.fillText(info.gear || "GEAR —", px(14), h - px(22))
  ctx.fillStyle = (info.spoiler || 0) > 0.2 ? "#ffb703" : "#6d7c8a"
  ctx.textAlign = "right"
  ctx.fillText((info.spoiler || 0) > 0.2 ? "SPEEDBRAKE" : "SPOILERS IN", w - px(14), h - px(22))
  const fuelQty = info.fuel == null ? 1 : info.fuel
  ctx.fillStyle = fuelQty <= 0 ? "#ff4d4d" : fuelQty < 0.18 ? "#ffb703" : "#35ffd2"
  ctx.fillText(`FUEL ${Math.round(fuelQty * 100)}%`, w - px(14), h - px(44))

  const gearDown = String(info.gear || "").includes("DN")
  ctx.textAlign = "center"
  for (let i = 0; i < 3; i += 1) {
    const x = w * 0.62 + i * px(28)
    ctx.fillStyle = gearDown ? "#35ffd2" : "#243140"
    ctx.fillRect(x, h - px(78), px(18), px(18))
    ctx.strokeStyle = "#9ad8ff"
    ctx.strokeRect(x, h - px(78), px(18), px(18))
  }

  if (info.warn) {
    ctx.fillStyle = "#c1121f"
    ctx.fillRect(px(12), px(30), w - px(24), px(22))
    ctx.fillStyle = "#fff"
    ctx.font = `700 ${Math.round(px(13))}px monospace`
    ctx.textAlign = "center"
    ctx.fillText(String(info.warn).toUpperCase(), w / 2, px(46))
  }
  texture.needsUpdate = true
}

function cabinMat(color, roughness = 0.72, metalness = 0.08, emissive = null, emissiveIntensity = 0) {
  const material = new THREE.MeshStandardMaterial({ color, roughness, metalness })
  if (emissive != null) {
    material.emissive = new THREE.Color(emissive)
    material.emissiveIntensity = emissiveIntensity
  }
  return material
}

/** Fit a tube behind the flight deck without punching out of the fuselage. */
function cabinShell(def, seat) {
  const airliner = ["tube", "jumbo", "biz", "concorde", "herc"].includes(def.profile)
  const regional = def.profile === "twin"
  const small = !airliner && !regional
  const width = Math.min(
    def.radius * (airliner ? 1.62 : regional ? 1.48 : 1.2),
    airliner ? 5.8 : regional ? 2.8 : 1.35
  )
  const floorY = seat.y - (small ? 0.38 : 0.56)
  const ceilMax = def.radius * (airliner ? 0.9 : 0.78)
  const height = THREE.MathUtils.clamp(ceilMax - floorY, small ? 0.72 : 1.35, airliner ? 2.35 : 1.65)
  const frontZ = seat.z - (small ? 0.48 : 1.02)
  const minLen = small ? 1.05 : 2.4
  const aftBudget = Math.max(minLen, def.length * (airliner ? 0.5 : regional ? 0.34 : 0.24))
  const length = THREE.MathUtils.clamp(frontZ + def.length * 0.34, minLen, aftBudget)
  return {
    airliner,
    regional,
    small,
    biz: def.profile === "biz",
    width: Math.max(0.9, width),
    height,
    floorY,
    frontZ,
    backZ: frontZ - length,
    length,
  }
}

function seatColumns(width) {
  const groups = width < 1.65 ? [1, 1]
    : width < 2.55 ? [2, 2]
      : width < 3.55 ? [3, 3]
        : width < 4.7 ? [2, 4, 2]
          : [3, 4, 3]
  const seatW = Math.min(0.48, width * 0.16)
  const gap = seatW * 0.12
  const aisle = THREE.MathUtils.clamp(width * 0.14, 0.34, 0.62)
  const blocks = groups.map((n) => n * seatW + Math.max(0, n - 1) * gap)
  const total = blocks.reduce((sum, block) => sum + block, 0) + aisle * (groups.length - 1)
  const scale = total > width * 0.9 ? (width * 0.9) / total : 1
  let cursor = -total * scale * 0.5
  const xs = []
  groups.forEach((n, index) => {
    const block = blocks[index] * scale
    const sw = seatW * scale
    const g = gap * scale
    for (let i = 0; i < n; i += 1) xs.push(cursor + sw * 0.5 + i * (sw + g))
    cursor += block + aisle * scale
  })
  return { xs, seatW: seatW * scale }
}

/** Passenger cabin aft of the flight deck — seats, bins, windows, galley. */
function buildPassengerCabin(def, seat) {
  const shell = cabinShell(def, seat)
  const group = new THREE.Group()
  group.name = "cabin"
  const accent = new THREE.Color(def.accent || "#1d4e89")
  const leatherColor = shell.biz ? 0xc6a36a : 0x243044
  const wallColor = shell.biz ? 0xf3efe6 : 0xe7eef5
  const carpet = cabinMat(shell.biz ? 0x6d543c : 0x1e3348, 0.95, 0.02)
  const wall = cabinMat(wallColor, 0.86, 0.02)
  const liner = cabinMat(shell.biz ? 0xf7f4ee : 0xf4f7fb, 0.8, 0.04)
  const leather = cabinMat(leatherColor, 0.72, 0.06)
  const plastic = cabinMat(0x10151c, 0.45, 0.25)
  const binMat = cabinMat(shell.biz ? 0xd7c4a3 : 0xd5dee8, 0.55, 0.12)
  const metal = cabinMat(0xb7c0c8, 0.32, 0.72)
  const windowMat = cabinMat(0x9fd4ff, 0.2, 0.05, 0x8ec8ff, 0.35)
  const lightMat = cabinMat(0xfff4d2, 0.4, 0.1, 0xfff1c2, 0.9)
  const exitMat = cabinMat(0x12301c, 0.45, 0.1, 0x39e07a, 0.7)

  const { width, height, floorY, frontZ, backZ, length } = shell
  const midZ = (frontZ + backZ) * 0.5
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, length), carpet)
  floor.position.set(0, floorY, midZ)
  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(Math.min(0.62, width * 0.28), 0.012, length * 0.92),
    cabinMat(shell.biz ? 0x8a6a45 : 0x2c4a66, 1, 0)
  )
  runner.position.set(0, floorY + 0.03, midZ)
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.05, length), liner)
  ceiling.position.set(0, floorY + height, midZ)
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.02, length * 0.92),
    lightMat
  )
  strip.position.set(0, floorY + height - 0.04, midZ)
  group.add(floor, runner, ceiling, strip)

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, height, length), wall)
    sideWall.position.set(side * width * 0.5, floorY + height * 0.5, midZ)
    const bin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.16, height * 0.16, length * 0.9), binMat)
    bin.position.set(side * width * 0.34, floorY + height * 0.78, midZ)
    group.add(sideWall, bin)
  }

  // Forward bulkhead with a doorway so the cockpit can see into the cabin.
  const doorW = Math.min(0.78, width * 0.42)
  const bulkH = height * 0.92
  for (const side of [-1, 1]) {
    const panelW = (width - doorW) * 0.5
    const panel = new THREE.Mesh(new THREE.BoxGeometry(panelW, bulkH, 0.05), wall)
    panel.position.set(side * (doorW * 0.5 + panelW * 0.5), floorY + bulkH * 0.5, frontZ)
    group.add(panel)
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, height * 0.16, 0.05), wall)
  lintel.position.set(0, floorY + height * 0.84, frontZ)
  const rear = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.05), wall)
  rear.position.set(0, floorY + height * 0.5, backZ)
  group.add(lintel, rear)

  if (!shell.small) {
    const logo = canvasTexture((ctx, w, h) => {
      ctx.fillStyle = "#f4f7fb"
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = `#${accent.getHexString()}`
      ctx.fillRect(0, 0, w, 18)
      ctx.font = "700 54px Arial"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(AIRLINE_NAME.toUpperCase(), w / 2, h * 0.48)
      ctx.font = "600 22px Arial"
      ctx.fillStyle = "#5c6b7a"
      ctx.fillText(shell.biz ? "CLUB CABIN" : "PLEASE STOW BAGS", w / 2, h * 0.74)
    }, 512, 256)
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(1.4, width * 0.7), 0.48),
      new THREE.MeshBasicMaterial({ map: logo })
    )
    sign.position.set(0, floorY + height * 0.58, frontZ - 0.04)
    group.add(sign)
  }

  const { xs, seatW } = seatColumns(width)
  const pitch = shell.small ? 0.72 : shell.biz ? 1.15 : shell.airliner ? 0.88 : 0.82
  const rowStart = frontZ - (shell.small ? 0.45 : 1.15)
  const rowEnd = backZ + (shell.small ? 0.28 : 0.85)
  const rows = THREE.MathUtils.clamp(Math.floor((rowStart - rowEnd) / pitch), 1, shell.small ? 2 : 28)
  const count = rows * xs.length
  const cushion = new THREE.InstancedMesh(new THREE.BoxGeometry(seatW * 0.92, 0.1, 0.44), leather, count)
  const backs = new THREE.InstancedMesh(new THREE.BoxGeometry(seatW * 0.92, 0.46, 0.07), leather, count)
  const heads = new THREE.InstancedMesh(
    new THREE.BoxGeometry(seatW * 0.55, 0.12, 0.06),
    cabinMat(accent, 0.6, 0.08),
    count
  )
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, height * 0.22, 0.28), windowMat, rows * 2)
  const dummy = new THREE.Object3D()
  let index = 0
  let windowIndex = 0
  for (let row = 0; row < rows; row += 1) {
    const z = rowStart - row * pitch
    xs.forEach((x) => {
      dummy.position.set(x, floorY + 0.28, z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      cushion.setMatrixAt(index, dummy.matrix)
      dummy.position.set(x, floorY + 0.56, z - 0.18)
      dummy.rotation.x = -0.16
      dummy.updateMatrix()
      backs.setMatrixAt(index, dummy.matrix)
      dummy.position.set(x, floorY + 0.82, z - 0.2)
      dummy.rotation.x = -0.08
      dummy.updateMatrix()
      heads.setMatrixAt(index, dummy.matrix)
      index += 1
    })
    for (const side of [-1, 1]) {
      dummy.position.set(side * (width * 0.5 - 0.02), floorY + height * 0.48, z)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      windows.setMatrixAt(windowIndex, dummy.matrix)
      windowIndex += 1
    }
  }
  cushion.instanceMatrix.needsUpdate = true
  backs.instanceMatrix.needsUpdate = true
  heads.instanceMatrix.needsUpdate = true
  windows.instanceMatrix.needsUpdate = true
  group.add(cushion, backs, heads, windows)

  const exits = []
  if (!shell.small) {
    for (const side of [-1, 1]) {
      const exit = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.28), exitMat)
      exit.position.set(side * (width * 0.48), floorY + height * 0.9, frontZ - 0.35)
      group.add(exit)
      exits.push(exit)
      const aft = exit.clone()
      aft.position.z = backZ + 0.4
      group.add(aft)
      exits.push(aft)
    }
    const galley = new THREE.Mesh(new THREE.BoxGeometry(width * 0.28, height * 0.55, 0.42), plastic)
    galley.position.set(-width * 0.3, floorY + height * 0.28, frontZ - 0.4)
    const cart = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 0.45), metal)
    cart.position.set(width * 0.28, floorY + 0.4, frontZ - 0.45)
    group.add(galley, cart)
  }

  const eyeZ = frontZ - Math.min(shell.small ? 0.35 : 1.35, length * 0.28)
  return {
    group,
    view: {
      eye: new THREE.Vector3(0, floorY + Math.min(1.45, height * 0.62), eyeZ),
    },
    animate(now) {
      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.004))
      for (const exit of exits) exit.material.emissiveIntensity = pulse
      strip.material.emissiveIntensity = 0.55 + 0.25 * Math.sin(now * 0.002)
    },
  }
}

function fedexLabel(title, detail, orange) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = orange ? "#FF6600" : "#4D148C"
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = orange ? "#4D148C" : "#FF6600"
    ctx.fillRect(0, 0, w, h * 0.1)
    ctx.fillRect(0, h * 0.9, w, h * 0.1)
    ctx.fillStyle = "#ffffff"
    ctx.font = "700 72px Arial"
    ctx.textAlign = "left"
    ctx.textBaseline = "alphabetic"
    ctx.fillText("FedEx", 36, h * 0.34)
    ctx.fillStyle = orange ? "#3b1168" : "#ffe0c2"
    ctx.font = "700 36px Arial"
    ctx.fillText(title, 36, h * 0.5)
    ctx.fillStyle = "#ffffff"
    ctx.font = "600 26px Arial"
    ctx.fillText(detail, 36, h * 0.64)
    ctx.fillStyle = "#ffffff"
    let x = 36
    for (let i = 0; i < 48; i += 1) {
      const bar = (i % 4 === 0) ? 7 : 3
      ctx.fillRect(x, h * 0.72, bar, h * 0.12)
      x += bar + 3
    }
  }, 512, 512)
}

/**
 * MD-11F main deck: roller floor, branded ULDs, a scanning laser,
 * and a sort hologram. This is the one freighter interior.
 */
function buildFedexCargo(def, seat) {
  const shell = cabinShell(def, seat)
  const group = new THREE.Group()
  group.name = "cabin"
  const width = Math.min(Math.max(shell.width, def.radius * 1.7), 5.5)
  const height = Math.min(Math.max(shell.height, 2.15), 2.55)
  const { floorY, frontZ, backZ, length } = shell
  const midZ = (frontZ + backZ) * 0.5
  const purple = cabinMat(0x4d148c, 0.45, 0.22, 0x2a0848, 0.18)
  const orange = cabinMat(0xff6600, 0.42, 0.18, 0xff6600, 0.22)
  const dark = cabinMat(0x140c1c, 0.55, 0.35)
  const steel = cabinMat(0x8d97a3, 0.28, 0.82)
  const warn = cabinMat(0x141018, 0.7, 0.1)

  const floorMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#120814"
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = "#3a2450"
    ctx.lineWidth = 2
    for (let x = 0; x < w; x += 28) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    ctx.fillStyle = "#FF6600"
    ctx.fillRect(w * 0.46, 0, w * 0.08, h)
    ctx.fillStyle = "#4D148C"
    ctx.fillRect(0, 0, 18, h)
    ctx.fillRect(w - 18, 0, 18, h)
    ctx.fillStyle = "rgba(255,255,255,0.85)"
    ctx.font = "700 42px Arial"
    ctx.textAlign = "center"
    for (let y = 80; y < h; y += 220) ctx.fillText("WALK  ·  FEDEX", w / 2, y)
  }, 256, 1024)
  floorMap.wrapS = THREE.RepeatWrapping
  floorMap.wrapT = THREE.RepeatWrapping
  floorMap.repeat.set(1, Math.max(2, length / 6))
  const floorMat = cabinMat(0xffffff, 0.35, 0.55)
  floorMat.map = floorMap
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, length), floorMat)
  floor.position.set(0, floorY, midZ)
  group.add(floor)

  const rollers = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.045, 8, 6),
    steel,
    Math.max(8, Math.floor(length / 0.55) * 6)
  )
  const dummy = new THREE.Object3D()
  let roller = 0
  for (let z = frontZ - 0.4; z > backZ + 0.4 && roller < rollers.count; z -= 0.55) {
    for (const x of [-width * 0.28, -width * 0.16, width * 0.16, width * 0.28]) {
      if (roller >= rollers.count) break
      dummy.position.set(x, floorY + 0.06, z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 0.45, 1)
      dummy.updateMatrix()
      rollers.setMatrixAt(roller, dummy.matrix)
      roller += 1
    }
  }
  rollers.count = roller
  rollers.instanceMatrix.needsUpdate = true
  group.add(rollers)

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, height, length), dark)
    sideWall.position.set(side * width * 0.5, floorY + height * 0.5, midZ)
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, length), orange)
    stripe.position.set(side * (width * 0.5 - 0.04), floorY + height * 0.55, midZ)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, length * 0.96), purple)
    rail.position.set(side * width * 0.42, floorY + 0.18, midZ)
    group.add(sideWall, stripe, rail)
  }
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.05, length), cabinMat(0x1a1024, 0.6, 0.2))
  ceiling.position.set(0, floorY + height, midZ)
  const ledL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, length * 0.94), purple)
  ledL.material = cabinMat(0x4d148c, 0.3, 0.1, 0xb44dff, 1.4)
  ledL.position.set(-width * 0.22, floorY + height - 0.03, midZ)
  const ledR = ledL.clone()
  ledR.material = cabinMat(0xff6600, 0.3, 0.1, 0xff6600, 1.15)
  ledR.position.x = width * 0.22
  group.add(ceiling, ledL, ledR)

  const bulkMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#1a0a28"
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "#FF6600"
    ctx.fillRect(0, 0, w, 28)
    ctx.fillStyle = "#ffffff"
    ctx.font = "700 78px Arial"
    ctx.textAlign = "center"
    ctx.fillText("FedEx", w / 2, h * 0.28)
    ctx.fillStyle = "#FF6600"
    ctx.font = "700 36px Arial"
    ctx.fillText("EXPRESS  ·  MAIN DECK", w / 2, h * 0.42)
    ctx.fillStyle = "#d7c4ff"
    ctx.font = "600 28px monospace"
    const lines = ["N601FE   MD-11F", "MEM ✈ WORLD SORT", "AOG   COLD   PRIORITY", "SCAN LANE  LIVE"]
    lines.forEach((line, i) => ctx.fillText(line, w / 2, h * 0.56 + i * 42))
  }, 1024, 512)
  const bulk = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.12, map: bulkMap })
  )
  bulk.position.set(0, floorY + height * 0.5, frontZ)
  const rearMap = canvasTexture((ctx, w, h) => {
    for (let y = 0; y < h; y += 36) {
      ctx.fillStyle = (y / 36) % 2 ? "#FF6600" : "#141018"
      ctx.fillRect(0, y, w, 36)
    }
    ctx.fillStyle = "#ffffff"
    ctx.font = "700 64px Arial"
    ctx.textAlign = "center"
    ctx.fillText("9G BARRIER", w / 2, h * 0.46)
    ctx.font = "700 28px Arial"
    ctx.fillText("DO NOT LOAD AFT OF LINE", w / 2, h * 0.62)
  }, 512, 512)
  const barrier = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.96, height * 0.82, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: rearMap, roughness: 0.55, metalness: 0.1 })
  )
  barrier.position.set(0, floorY + height * 0.42, backZ)
  group.add(bulk, barrier)

  const unitW = Math.min(1.7, width * 0.36)
  const unitH = Math.min(2.05, height * 0.78)
  const unitL = 2.35
  const gap = 0.22
  const sideX = unitW * 0.5 + 0.38
  const cargoRows = THREE.MathUtils.clamp(Math.floor((length - 3.2) / (unitL + gap)), 4, 14)
  const faces = [
    fedexLabel("PRIORITY", "OVERNIGHT  ·  MEM", false),
    fedexLabel("COLD CHAIN", "2–8°C  ·  PHARMA", true),
    fedexLabel("HIGH VALUE", "SEALED  ·  AOG", false),
    fedexLabel("EXPRESS", "SORT  ·  IND", true),
  ]
  const strobes = []
  const firstZ = frontZ - 1.7
  for (let row = 0; row < cargoRows; row += 1) {
    const z = firstZ - row * (unitL + gap)
    if (z - unitL * 0.5 < backZ + 0.8) break
    for (const side of [-1, 1]) {
      const orangeSide = (row + (side < 0 ? 0 : 1)) % 2 === 0
      const open = row === 1 && side > 0
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.4,
        metalness: 0.22,
        emissive: orangeSide ? 0x5a2200 : 0x1a0530,
        emissiveIntensity: 0.18,
        map: faces[(row + (side > 0 ? 1 : 0)) % faces.length],
      })
      const body = new THREE.Mesh(new THREE.BoxGeometry(unitW, unitH, unitL), bodyMat)
      body.position.set(side * sideX, floorY + unitH * 0.5 + 0.08, z)
      group.add(body)
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(unitW + 0.06, 0.06, unitL + 0.04),
        orangeSide ? purple : orange
      )
      frame.position.set(side * sideX, floorY + unitH + 0.1, z)
      group.add(frame)
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.08),
        cabinMat(0xffffff, 0.3, 0.2, orangeSide ? 0xff6600 : 0xd9a6ff, 0.4)
      )
      lamp.position.set(side * sideX, floorY + unitH + 0.16, z + unitL * 0.4)
      group.add(lamp)
      strobes.push(lamp)
      if (open) {
        const cavity = new THREE.Mesh(
          new THREE.BoxGeometry(unitW * 0.8, unitH * 0.72, 0.08),
          cabinMat(0x07060a, 0.8, 0.1, 0x123040, 0.4)
        )
        cavity.position.set(side * sideX, floorY + unitH * 0.48, z + unitL * 0.5 + 0.02)
        group.add(cavity)
        const parcelColors = [0xf4f7fb, 0xffd60a, 0x4cc9f0, 0xff6600, 0xffffff]
        for (let p = 0; p < 8; p += 1) {
          const parcel = new THREE.Mesh(
            new THREE.BoxGeometry(0.28 + (p % 3) * 0.06, 0.18 + (p % 2) * 0.08, 0.22),
            cabinMat(parcelColors[p % parcelColors.length], 0.6, 0.08)
          )
          parcel.position.set(
            side * sideX - 0.35 + (p % 4) * 0.24,
            floorY + 0.2 + Math.floor(p / 4) * 0.28,
            z + 0.15
          )
          group.add(parcel)
        }
      }
    }
  }

  const archZ = frontZ - 1.15
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, height * 0.92, 0.12), purple)
    post.position.set(side * 0.55, floorY + height * 0.46, archZ)
    group.add(post)
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.14), orange)
  beam.position.set(0, floorY + height * 0.9, archZ)
  const laserMat = new THREE.MeshBasicMaterial({
    color: 0x7af6ff,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.7, height * 0.7), laserMat)
  laser.position.set(0, floorY + height * 0.42, archZ)
  group.add(beam, laser)

  const holoMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "rgba(8, 20, 36, 0.92)"
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = "#7af6ff"
    ctx.lineWidth = 6
    ctx.strokeRect(12, 12, w - 24, h - 24)
    ctx.fillStyle = "#7af6ff"
    ctx.font = "700 34px monospace"
    ctx.textAlign = "left"
    ctx.fillText("SORT  A4  ·  LIVE", 36, 70)
    const rows = ["MEM   142   LOADED", "IND    88   SCAN", "CDG    36   COLD", "NRT    21   AOG", "PVG    17   GOLD"]
    ctx.font = "600 28px monospace"
    rows.forEach((line, i) => ctx.fillText(line, 36, 130 + i * 48))
  }, 640, 420)
  const holo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.72),
    new THREE.MeshBasicMaterial({
      map: holoMap,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    })
  )
  holo.position.set(0, floorY + 1.42, frontZ - 2.8)
  holo.rotation.y = Math.PI
  holo.userData.baseY = holo.position.y
  group.add(holo)

  const beltMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#1b1024"
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "#FF6600"
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, h)
      ctx.lineTo(x + 24, 0)
      ctx.lineTo(x + 40, 0)
      ctx.lineTo(x + 16, h)
      ctx.fill()
    }
  }, 256, 64)
  beltMap.wrapS = THREE.RepeatWrapping
  beltMap.repeat.set(8, 1)
  const beltMat = cabinMat(0xffffff, 0.4, 0.3)
  beltMat.map = beltMap
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, Math.min(6, length * 0.35)), beltMat)
  belt.position.set(0, floorY + 0.08, frontZ - Math.min(4.2, length * 0.22))
  group.add(belt)

  const dolly = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 1.1), steel)
  dolly.position.set(-width * 0.22, floorY + 0.16, frontZ - 2.4)
  group.add(dolly)
  for (let i = 0; i < 3; i += 1) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.28, 0.42),
      i === 1 ? orange : purple
    )
    box.position.set(-width * 0.22, floorY + 0.36 + i * 0.3, frontZ - 2.4)
    group.add(box)
  }

  const washP = new THREE.PointLight(0xb44dff, 4, 14, 1.6)
  washP.position.set(-width * 0.2, floorY + height - 0.2, frontZ - 3)
  const washO = new THREE.PointLight(0xff6600, 3.5, 16, 1.6)
  washO.position.set(width * 0.15, floorY + height * 0.6, midZ)
  const washC = new THREE.PointLight(0x7af6ff, 2.2, 8, 1.4)
  washC.position.set(0, floorY + 1.4, archZ)
  group.add(washP, washO, washC)

  const eyeZ = frontZ - 0.7
  return {
    group,
    view: { eye: new THREE.Vector3(0, floorY + 1.58, eyeZ) },
    animate(now) {
      const t = now * 0.001
      laser.position.z = THREE.MathUtils.lerp(frontZ - 1.4, backZ + 1.2, (t * 0.08) % 1)
      laser.material.opacity = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(t * 9))
      strobes.forEach((lamp, i) => {
        lamp.material.emissiveIntensity = Math.sin(t * 6 + i * 0.7) > 0.35 ? 2.6 : 0.2
      })
      beltMap.offset.x = (t * 0.35) % 1
      holo.position.y = holo.userData.baseY + Math.sin(t * 1.6) * 0.05
      holo.rotation.y = Math.PI + Math.sin(t * 0.6) * 0.12
      washC.intensity = 1.4 + 1.6 * (0.5 + 0.5 * Math.sin(t * 9))
    },
  }
}

/** Detailed flight-deck cabin around the pilot seat. */
function buildCockpit(def, mats, seat) {
  const office = new THREE.Group()
  office.name = "cockpit"
  const airliner = ["tube", "jumbo", "biz", "concorde", "herc"].includes(def.profile)
  const fighter = def.profile === "fighter" || def.profile === "aerobat"
  const engineCount = Math.max(1, (def.engines || []).filter((e) => e.kind === "jet" || e.kind === "prop" || !e.kind).length || (def.engines || []).length || 2)
  const wide = airliner ? Math.min(2.65, Math.max(1.85, def.radius * 1.45)) : fighter ? 1.1 : 1.4
  const depth = airliner ? 2.45 : fighter ? 1.4 : 1.75
  const seatX = airliner ? -wide * 0.2 : 0
  const liner = new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.88, metalness: 0.06 })
  const soft = new THREE.MeshStandardMaterial({ color: 0x2c3444, roughness: 0.92 })
  const leather = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.78, metalness: 0.05 })
  const plastic = new THREE.MeshStandardMaterial({ color: 0x0e1218, roughness: 0.48, metalness: 0.28 })
  const bezel = new THREE.MeshStandardMaterial({ color: 0x090c10, roughness: 0.4, metalness: 0.35 })
  const chrome = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.28, metalness: 0.85 })

  // Floor + roof with slight tunnel feel.
  const floor = new THREE.Mesh(new THREE.BoxGeometry(wide, 0.05, depth), soft)
  floor.position.set(0, seat.y - 0.58, seat.z + 0.12)
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(wide * 0.55, 0.01, depth * 0.7),
    new THREE.MeshStandardMaterial({ color: 0x243040, roughness: 1 })
  )
  carpet.position.set(0, seat.y - 0.55, seat.z + 0.05)
  // Roof stops short of the windscreen so the forward view stays open.
  const roof = new THREE.Mesh(new THREE.BoxGeometry(wide * 0.96, 0.05, depth * 0.62), liner)
  roof.position.set(0, seat.y + (fighter ? 0.58 : 0.78), seat.z - 0.08)
  office.add(floor, carpet, roof)

  // Nearly clear cabin glass — milky transmission was blocking the outside view.
  const clearView = new THREE.MeshBasicMaterial({
    color: 0xd5e6f4,
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  })

  for (const side of [-1, 1]) {
    // Side walls leave a window cutout forward of the seat.
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.06, fighter ? 0.9 : 1.05, depth * 0.38), liner)
    wall.position.set(side * wide * 0.49, seat.y + 0.02, seat.z - 0.48)
    office.add(wall)
    // A-pillar / windshield post
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, fighter ? 0.95 : 1.15, 0.1), mats.dark)
    pillar.position.set(side * wide * 0.4, seat.y + 0.28, seat.z + depth * 0.44)
    pillar.rotation.y = side * 0.22
    pillar.rotation.z = side * -0.08
    office.add(pillar)
    // Side window glass
    const sideGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, fighter ? 0.42 : 0.55, 0.7),
      clearView
    )
    sideGlass.position.set(side * wide * 0.485, seat.y + 0.38, seat.z + 0.62)
    sideGlass.renderOrder = 2
    office.add(sideGlass)
  }

  // Center windshield post + multi-pane glass (clear so runway / sky show through).
  const centerPost = new THREE.Mesh(new THREE.BoxGeometry(0.045, fighter ? 0.28 : 0.34, 0.04), mats.dark)
  centerPost.position.set(0, seat.y + 0.78, seat.z + depth * 0.42)
  office.add(centerPost)
  const glassH = fighter ? 0.55 : 0.72
  const paneW = dashWPane(wide, fighter)
  for (const side of [-1, 1]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(paneW, glassH, 0.03), clearView)
    pane.position.set(side * (paneW * 0.52 + 0.04), seat.y + 0.52, seat.z + depth * 0.475)
    pane.rotation.x = -0.12
    pane.rotation.y = side * 0.08
    pane.renderOrder = 2
    office.add(pane)
  }
  // Slim brow — kept high so it does not fill the forward FOV.
  const brow = new THREE.Mesh(new THREE.BoxGeometry(wide * 0.9, 0.06, 0.14), plastic)
  brow.position.set(0, seat.y + (fighter ? 0.82 : 0.96), seat.z + depth * 0.28)
  brow.rotation.x = 0.28
  office.add(brow)

  const seatW = Math.min(0.58, wide * 0.26)
  const makeSeat = (x) => {
    const group = new THREE.Group()
    const base = new THREE.Mesh(new THREE.BoxGeometry(seatW * 1.05, 0.08, 0.52), plastic)
    base.position.set(0, -0.06, 0.02)
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(seatW, 0.12, 0.5), leather)
    const bolsterL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.42), leather)
    bolsterL.position.set(-seatW * 0.48, 0.04, 0)
    const bolsterR = bolsterL.clone()
    bolsterR.position.x = seatW * 0.48
    const back = new THREE.Mesh(new THREE.BoxGeometry(seatW * 1.02, 0.62, 0.1), leather)
    back.position.set(0, 0.32, -0.24)
    back.rotation.x = -0.12
    const head = new THREE.Mesh(new THREE.BoxGeometry(seatW * 0.72, 0.16, 0.08), leather)
    head.position.set(0, 0.72, -0.16)
    const harnessL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.55, 0.02), chrome)
    harnessL.position.set(-seatW * 0.18, 0.32, -0.12)
    harnessL.rotation.z = 0.18
    const harnessR = harnessL.clone()
    harnessR.position.x = seatW * 0.18
    harnessR.rotation.z = -0.18
    const belt = new THREE.Mesh(new THREE.BoxGeometry(seatW * 0.7, 0.03, 0.02), chrome)
    belt.position.set(0, 0.16, 0.22)
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.32), soft)
    armL.position.set(-seatW * 0.58, 0.18, 0.02)
    const armR = armL.clone()
    armR.position.x = seatW * 0.58
    const rails = new THREE.Mesh(new THREE.BoxGeometry(seatW * 0.9, 0.03, 0.7), chrome)
    rails.position.set(0, -0.14, -0.05)
    group.add(base, cushion, bolsterL, bolsterR, back, head, harnessL, harnessR, belt, armL, armR, rails)
    group.position.set(x, seat.y - 0.1, seat.z)
    return group
  }
  office.add(makeSeat(seatX))
  if (airliner) office.add(makeSeat(-seatX))

  const dashW = wide * 0.94
  // Lower glare shield so the horizon stays visible above the panel.
  const glare = new THREE.Mesh(new THREE.BoxGeometry(dashW, 0.035, 0.14), plastic)
  glare.position.set(0, seat.y + 0.5, seat.z + 0.52)
  glare.rotation.x = -0.35
  const glareLip = new THREE.Mesh(new THREE.BoxGeometry(dashW * 1.01, 0.018, 0.028), bezel)
  glareLip.position.set(0, seat.y + 0.52, seat.z + 0.58)
  const dash = new THREE.Mesh(new THREE.BoxGeometry(dashW, 0.22, 0.34), plastic)
  dash.position.set(0, seat.y - 0.32, seat.z + 0.48)
  // MCP mode-control strip under the glare
  const mcpMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#10141a"
    ctx.fillRect(0, 0, w, h)
    const cells = ["SPD", "LNAV", "VNAV", "HDG", "ALT", "V/S", "APP", "LOC"]
    const cw = w / cells.length
    cells.forEach((name, i) => {
      const x = i * cw
      ctx.fillStyle = "#0c141c"
      ctx.fillRect(x + 5, 8, cw - 10, h - 16)
      ctx.strokeStyle = "#314050"
      ctx.strokeRect(x + 5, 8, cw - 10, h - 16)
      ctx.fillStyle = "#35ffd2"
      ctx.font = "700 28px monospace"
      ctx.textAlign = "center"
      ctx.fillText(name, x + cw / 2, h * 0.48)
      ctx.fillStyle = "#7d8fa3"
      ctx.font = "600 16px monospace"
      ctx.fillText("---", x + cw / 2, h * 0.78)
    })
  }, 1024, 128)
  const mcpBoard = new THREE.Mesh(new THREE.BoxGeometry(dashW * 0.9, 0.045, 0.1), bezel)
  mcpBoard.position.set(0, seat.y + 0.4, seat.z + 0.6)
  mcpBoard.rotation.x = -0.5
  const mcpFace = new THREE.Mesh(
    new THREE.PlaneGeometry(dashW * 0.86, 0.085),
    new THREE.MeshBasicMaterial({ map: mcpMap })
  )
  mcpFace.rotation.x = -Math.PI / 2
  mcpFace.position.y = 0.028
  mcpBoard.add(mcpFace)
  office.add(glare, glareLip, dash, mcpBoard)

  const pfd = makePfdTexture()
  const nd = makePfdTexture()
  const eicas = makePanelTexture(640)
  drawPfd(pfd, { bank: 0, pitch: 0, speed: 0, alt: 0, heading: 0 })
  drawNd(nd, { throttle: 0, vsi: 0, gear: "GEAR DN", heading: 0 })
  drawEicas(eicas, { throttle: 0, gear: "GEAR DN", engines: engineCount, flap: 0 })

  const panel = new THREE.Group()
  panel.position.set(0, seat.y + 0.26, seat.z + 0.62)
  panel.rotation.x = -0.46
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(dashW * 0.98, fighter ? 0.42 : 0.62, 0.045),
    plastic
  )
  slab.position.z = -0.03
  panel.add(slab)
  office.add(panel)

  const addScreen = (texPanel, x, y, sw, sh) => {
    const holder = new THREE.Group()
    const frame = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.028, sh + 0.028, 0.016), bezel)
    frame.position.z = -0.01
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(sw, sh),
      new THREE.MeshBasicMaterial({ map: texPanel.texture, side: THREE.DoubleSide, toneMapped: false })
    )
    mesh.rotation.y = Math.PI
    holder.add(frame, mesh)
    holder.position.set(x, y, 0.02)
    panel.add(holder)
  }
  const screenW = fighter ? 0.3 : airliner ? 0.4 : 0.36
  const screenH = screenW * 0.8
  if (fighter) {
    addScreen(pfd, -0.17, 0.04, screenW, screenH)
    addScreen(nd, 0.17, 0.04, screenW, screenH)
  } else if (airliner) {
    addScreen(pfd, -dashW * 0.32, 0.06, screenW, screenH)
    addScreen(nd, -dashW * 0.06, -0.01, screenW * 0.9, screenH * 0.9)
    addScreen(eicas, dashW * 0.16, -0.01, screenW * 0.86, screenH * 0.9)
    addScreen(pfd, dashW * 0.34, 0.06, screenW * 0.96, screenH * 0.96)
  } else {
    addScreen(pfd, -dashW * 0.22, 0.04, screenW, screenH)
    addScreen(eicas, dashW * 0.2, 0.04, screenW * 0.92, screenH)
  }

  const cduMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#07110c"
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = "#35ffd2"
    ctx.strokeRect(8, 8, w - 16, h - 16)
    ctx.fillStyle = "#35ffd2"
    ctx.font = "700 28px monospace"
    ctx.textAlign = "left"
    ctx.fillText("ACT RTE 1", 24, 52)
    ctx.font = "600 22px monospace"
    ctx.fillText(String(def.number || "N----").slice(0, 10), 24, 92)
    ctx.fillText(String(def.name || "DEMI").slice(0, 16), 24, 126)
    ctx.fillText("DEP  ·  RUNWAY", 24, 168)
    ctx.fillText("ARR  ·  RUNWAY", 24, 202)
    ctx.fillStyle = "#ffb703"
    ctx.fillText("<EXEC>", 24, h - 28)
  }, 512, 320)
  const cdu = new THREE.Mesh(
    new THREE.PlaneGeometry(airliner ? 0.32 : 0.24, airliner ? 0.2 : 0.15),
    new THREE.MeshBasicMaterial({ map: cduMap, side: THREE.DoubleSide, toneMapped: false })
  )
  cdu.rotation.x = -1.15
  cdu.position.set(0, seat.y - 0.16, seat.z + 0.02)
  office.add(cdu)

  // Standby analog cluster
  if (!fighter) {
    for (let i = 0; i < 3; i += 1) {
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.025, 18),
        new THREE.MeshStandardMaterial({ color: 0x0c1016, emissive: 0x334455, emissiveIntensity: 0.4 })
      )
      dial.rotation.x = Math.PI / 2
      dial.position.set(-0.22 + i * 0.16, seat.y - 0.02, seat.z + 0.48)
      office.add(dial)
    }
  }

  const warnLights = []
  const warnColors = [0xff2d2d, 0xffb703, 0xff2d2d, 0xff6a00, 0x35ffd2, 0xffb703]
  const warnLabels = ["STALL", "BANK", "OVSPD", "SHEAR", "GEAR", "DOOR"]
  for (let i = 0; i < warnColors.length; i += 1) {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.038, 0.022),
      new THREE.MeshStandardMaterial({ color: warnColors[i], emissive: warnColors[i], emissiveIntensity: 0.05 })
    )
    lamp.position.set(-dashW * 0.34 + i * (dashW * 0.68 / 5), seat.y + 0.4, seat.z + 0.58)
    lamp.userData.warnLabel = warnLabels[i]
    office.add(lamp)
    warnLights.push(lamp)
  }

  const useYoke = !fighter && def.profile !== "biz"
  const controls = new THREE.Group()
  let yoke = null
  let stick = null
  const makeYoke = (x) => {
    const group = new THREE.Group()
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.48, 10), mats.metal)
    column.rotation.x = Math.PI / 2
    column.position.set(0, -0.12, 0.08)
    const wheel = new THREE.Group()
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 12, 28), leather)
    rim.rotation.x = Math.PI / 2
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12), mats.dark)
    hub.rotation.x = Math.PI / 2
    const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.028), mats.dark)
    spokeH.rotation.x = Math.PI / 2
    const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.028), mats.dark)
    spokeV.rotation.x = Math.PI / 2
    const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 8), chrome)
    gripL.rotation.z = Math.PI / 2
    gripL.position.x = -0.13
    const gripR = gripL.clone()
    gripR.position.x = 0.13
    wheel.add(rim, hub, spokeH, spokeV, gripL, gripR)
    wheel.position.set(0, 0.02, 0)
    group.add(column, wheel)
    group.position.set(x, seat.y + 0.02, seat.z + 0.42)
    group.userData.wheel = wheel
    return group
  }
  if (useYoke) {
    yoke = makeYoke(seatX)
    controls.add(yoke)
    if (airliner) controls.add(makeYoke(-seatX))
  } else {
    stick = new THREE.Group()
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.34, 10), leather)
    grip.position.y = 0.14
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), mats.dark)
    top.position.y = 0.3
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mats.metal)
    stick.add(base, grip, top)
    stick.position.set(fighter ? 0.2 : 0.24, seat.y - 0.18, seat.z + 0.38)
    controls.add(stick)
  }

  // Rudder pedals
  for (const sx of airliner ? [seatX - 0.12, seatX + 0.12, -seatX - 0.12, -seatX + 0.12] : [-0.14, 0.14]) {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.2), mats.dark)
    pedal.position.set(sx, seat.y - 0.45, seat.z + 0.58)
    pedal.rotation.x = -0.25
    controls.add(pedal)
  }

  // Center pedestal + throttle quadrant
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(airliner ? 0.38 : 0.3, 0.26, 0.7), plastic)
  pedestal.position.set(0, seat.y - 0.3, seat.z + 0.18)
  const pedestalTop = new THREE.Mesh(new THREE.BoxGeometry(airliner ? 0.42 : 0.34, 0.045, 0.72), bezel)
  pedestalTop.position.set(0, seat.y - 0.15, seat.z + 0.2)
  controls.add(pedestal, pedestalTop)

  const throttleLevers = []
  const leverCount = airliner ? Math.min(4, Math.max(2, engineCount)) : 2
  const leverSpan = leverCount <= 2 ? 0.08 : 0.055
  for (let i = 0; i < leverCount; i += 1) {
    const lever = new THREE.Group()
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.028), mats.accent)
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), chrome)
    knob.position.y = 0.1
    lever.add(shaft, knob)
    const x = -((leverCount - 1) * leverSpan) / 2 + i * leverSpan
    lever.position.set(x, seat.y - 0.08, seat.z + 0.12)
    controls.add(lever)
    throttleLevers.push(lever)
  }
  const speedBrake = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.03), mats.dark)
  speedBrake.position.set(0.14, seat.y - 0.1, seat.z + 0.28)
  const flapLever = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.03), new THREE.MeshStandardMaterial({ color: 0x35ffd2, roughness: 0.4 }))
  flapLever.position.set(-0.14, seat.y - 0.1, seat.z + 0.3)
  controls.add(speedBrake, flapLever)
  office.add(controls)

  const throttleLever = throttleLevers[0]
  const throttleLever2 = throttleLevers[1] || null

  // Overhead + side consoles
  const overhead = new THREE.Mesh(new THREE.BoxGeometry(wide * 0.9, 0.06, 0.82), plastic)
  overhead.position.set(0, seat.y + (fighter ? 0.52 : 0.7), seat.z + 0.08)
  overhead.rotation.x = 0.55
  office.add(overhead)
  for (const side of [-1, 1]) {
    const console = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.78), plastic)
    console.position.set(side * wide * 0.43, seat.y - 0.02, seat.z + 0.22)
    office.add(console)
  }

  const labelCache = new Map()
  const makeBtnLabel = (text) => {
    if (labelCache.has(text)) return labelCache.get(text)
    const tex = canvasTexture((ctx, w, h) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = "rgba(8, 12, 18, 0.92)"
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = "rgba(246, 241, 228, 0.35)"
      ctx.strokeRect(1, 1, w - 2, h - 2)
      ctx.fillStyle = "#f6f1e4"
      ctx.font = "bold 20px sans-serif"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(String(text).slice(0, 10), w / 2, h / 2 + 1)
    }, 128, 36)
    tex.colorSpace = THREE.SRGBColorSpace
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    labelCache.set(text, mat)
    return mat
  }

  const switches = []
  const placeSwitch = (btn, x, y, z, face) => {
    let color = 0xe8e8e8
    let emissive = 0x555555
    if (btn.danger) {
      color = 0xff2d2d
      emissive = 0xaa1515
    } else if (btn.warn) {
      color = 0xffb703
      emissive = 0xaa7700
    } else if (btn.start) {
      color = 0x35ffd2
      emissive = 0x1a6b55
    }
    const sw = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.016, 0.028),
      new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.35 })
    )
    sw.position.set(x, y, z)
    sw.userData.sys = btn.id
    sw.userData.baseY = y
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.02), makeBtnLabel(btn.label))
    if (face === "down") {
      label.rotation.x = Math.PI / 2 - 0.65
      label.rotation.z = Math.PI
      label.position.set(0, -0.014, 0.022)
    } else if (face === "up") {
      label.rotation.x = -Math.PI / 2 + 0.35
      label.rotation.z = Math.PI
      label.position.set(0, 0.014, -0.01)
    } else if (face === "left") {
      label.rotation.y = Math.PI / 2
      label.position.set(0.022, 0.012, 0)
    } else if (face === "right") {
      label.rotation.y = -Math.PI / 2
      label.position.set(-0.022, 0.012, 0)
    } else {
      label.rotation.y = Math.PI
      label.position.set(0, 0.02, -0.02)
    }
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.04, 0.04),
      new THREE.MeshBasicMaterial({ visible: false })
    )
    hit.userData.sys = btn.id
    sw.add(hit)
    sw.add(label)
    office.add(sw)
    switches.push(sw)
  }

  const buttons = COCKPIT_BUTTONS
  let bi = 0
  const glareCount = Math.min(buttons.length, fighter ? 8 : 12)
  for (let i = 0; i < glareCount; i += 1) {
    const x = -dashW * 0.4 + (i + 0.5) * ((dashW * 0.8) / glareCount)
    placeSwitch(buttons[bi], x, seat.y + (fighter ? 0.24 : 0.3), seat.z + 0.66, "pilot")
    bi += 1
  }
  const ohCols = fighter ? 8 : 10
  const ohRows = fighter ? 4 : 6
  const ohSpan = wide * 0.78
  const ohY = seat.y + (fighter ? 0.58 : 0.82)
  for (let row = 0; row < ohRows && bi < buttons.length; row += 1) {
    for (let col = 0; col < ohCols && bi < buttons.length; col += 1) {
      const x = -ohSpan * 0.5 + (col + 0.5) * (ohSpan / ohCols)
      const z = seat.z - 0.08 - row * 0.06
      placeSwitch(buttons[bi], x, ohY, z, "down")
      bi += 1
    }
  }
  const sideRows = fighter ? 6 : 8
  for (const side of [-1, 1]) {
    for (let row = 0; row < sideRows && bi < buttons.length; row += 1) {
      for (let col = 0; col < 2 && bi < buttons.length; col += 1) {
        const x = side * (wide * 0.38 + col * 0.075)
        const y = seat.y + 0.2 - row * 0.072
        placeSwitch(buttons[bi], x, y, seat.z + 0.28, side < 0 ? "left" : "right")
        bi += 1
      }
    }
  }
  let ped = 0
  while (bi < buttons.length) {
    const col = ped % 4
    const row = Math.floor(ped / 4)
    placeSwitch(
      buttons[bi],
      -0.15 + col * 0.1,
      seat.y - 0.18,
      seat.z + 0.42 - row * 0.05,
      "up"
    )
    bi += 1
    ped += 1
  }

  const dashLight = new THREE.PointLight(0x88b4d8, 0.7, 5)
  dashLight.position.set(seatX, seat.y + 0.4, seat.z + 0.45)
  const screenGlow = new THREE.PointLight(0x7ec8ff, 1.1, 2.4, 1.4)
  screenGlow.position.set(seatX || 0, seat.y + 0.22, seat.z + 0.55)
  const overheadLight = new THREE.PointLight(0xffe6c8, 0.25, 4)
  overheadLight.position.set(0, seat.y + 0.55, seat.z)
  office.add(dashLight, screenGlow, overheadLight)

  return {
    office,
    warnLights,
    yoke: yoke?.userData?.wheel || yoke,
    stick,
    throttleLever,
    throttleLever2,
    throttleLevers,
    flapLever,
    speedBrake,
    pfd,
    nd,
    eicas,
    screens: { pfd, nd, eicas },
    switches,
    // Sit the eye up and forward so the clear windscreen frames the outside world.
    eyeOffset: new THREE.Vector3(seatX, 0.64, 0.02),
    engineCount,
  }
}

function dashWPane(wide, fighter) {
  return fighter ? wide * 0.38 : wide * 0.42
}

function addStrut(root, material, a, b) {
  const dir = new THREE.Vector3().subVectors(b, a)
  const length = dir.length()
  if (length < 0.2) return
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, length, 6), material)
  mesh.position.copy(a).add(b).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  mesh.castShadow = true
  root.add(mesh)
}

function addSwingDoor(root, parts, mats, { x, y, z, w, h, delay, subtle = false }) {
  const hinge = new THREE.Group()
  hinge.position.set(x, y, z + w * 0.5)
  hinge.userData.group = "doors"
  // Flush body-colored doors — accent blue slabs read as broken geometry.
  const doorMat = mats.paint.clone()
  if (subtle) {
    doorMat.transparent = true
    doorMat.opacity = 0.08
    doorMat.depthWrite = false
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(subtle ? 0.03 : 0.045, h, w), doorMat)
  door.position.set(Math.sign(x) * 0.04, 0, -w * 0.5)
  door.castShadow = !subtle
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.03, h * 1.02, w * 1.02), mats.dark)
  frame.position.set(Math.sign(x) * 0.02, 0, -w * 0.5)
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.02, h * 0.28, w * 0.32), mats.glass)
  win.position.set(Math.sign(x) * 0.06, h * 0.18, -w * 0.5)
  hinge.add(frame, door, win)
  root.add(hinge)
  const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.84, w * 0.84), mats.interior)
  cavity.position.set(Math.sign(x) * (Math.abs(x) - 0.01), y, z)
  cavity.visible = false
  root.add(cavity)
  const angle = -Math.sign(x) * 1.45
  parts.push(makePart("doors", (t) => {
    hinge.rotation.y = angle * t
    cavity.visible = t > 0.12
    if (subtle) doorMat.opacity = 0.08 + t * 0.75
  }, { delay, lambda: 5 }))
}

function addDropPanel(root, parts, material, { x, y, z, width, depth, angle, delay }) {
  const hinge = new THREE.Group()
  hinge.position.set(x, y, z)
  hinge.userData.group = "cargo"
  const door = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, depth), material)
  door.position.set(0, -0.02, -depth / 2)
  door.castShadow = true
  hinge.add(door)
  root.add(hinge)
  const cavity = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.86, depth * 0.45, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x101216 })
  )
  cavity.position.set(x, y + 0.05, z - depth * 0.35)
  root.add(cavity)
  parts.push(makePart("cargo", (t) => {
    hinge.rotation.x = angle * t
  }, { delay, lambda: 2.6 }))
}

export function createAircraft(rawDef) {
  // Clone + type silhouette so C-130 ≠ A380 and Cub ≠ jet.
  const def = applyTypeLook({
    ...rawDef,
    wing: { ...rawDef.wing },
    gear: { ...rawDef.gear },
    tail: { ...(rawDef.tail || {}) },
    engines: (rawDef.engines || []).map((engine) => ({ ...engine })),
  })
  const mats = makeMaterials(def)
  const root = new THREE.Group()
  const skin = new THREE.Group()
  root.add(skin)
  const parts = []
  const gearDoors = []
  const wheels = []
  const props = []
  const jets = []
  const engineFires = []
  const ailerons = []
  const elevators = []
  root.name = def.id

  const real = hasRealModel(def.id) ? prepareRealModel(def) : null
  const useReal = Boolean(real)
  if (useReal) {
    skin.add(real.root)
    for (const node of real.spinNodes) props.push({ spin: node, disc: { material: { opacity: 0 } } })
  }

  const fuseLength = def.droop ? def.length * (def.profile === "concorde" ? 0.78 : 0.84) : def.length
  let rudder = new THREE.Group()
  if (!useReal) {
  const fuselage = new THREE.Mesh(fuselageGeometry(def, fuseLength), mats.paint)
  fuselage.castShadow = true
  fuselage.receiveShadow = true
  skin.add(fuselage)

  // Cockpit windshield — the silhouette cue that reads “airplane.”
  // MD-11 gets a multi-pane Douglas windshield in addMd11Airframe.
  if (def.id !== "md11" && ["tube", "jumbo", "biz", "herc", "twin", "light", "warbird"].includes(def.profile)) {
    const screen = new THREE.Mesh(
      new THREE.SphereGeometry(def.radius * 0.92, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
      mats.glass
    )
    screen.scale.set(0.95, 0.72, 1.15)
    screen.position.set(0, def.radius * 0.42, def.length * (def.profile === "light" || def.profile === "warbird" ? 0.22 : 0.32))
    screen.castShadow = true
    skin.add(screen)
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(def.radius * 0.55, def.radius * 0.04, 6, 18, Math.PI),
      mats.dark
    )
    brow.rotation.x = Math.PI / 2
    brow.rotation.z = Math.PI
    brow.position.set(0, def.radius * 0.55, def.length * (def.profile === "light" || def.profile === "warbird" ? 0.18 : 0.28))
    skin.add(brow)
  } else if (def.profile === "fighter" || def.profile === "aerobat") {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(def.radius * 0.85, 12, 10), mats.glass)
    bubble.scale.set(0.85, 0.7, 1.35)
    bubble.position.set(0, def.radius * 0.55, def.length * 0.08)
    bubble.castShadow = true
    skin.add(bubble)
  }

  if (def.id === "b747") {
    addQueen747Airframe(skin, def, mats)
  } else if (def.id === "md11") {
    addMd11Airframe(skin, def, mats)
  } else if (def.hump === "front") {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(def.radius * 0.78, 20, 14), mats.paint)
    hump.scale.set(0.92, 0.78, 2.35)
    hump.position.set(0, def.radius * 0.7, def.length * 0.16)
    hump.castShadow = true
    skin.add(hump)
  } else if (def.hump === "full") {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(def.radius * 0.78, 18, 12), mats.paint)
    hump.scale.set(0.9, 0.62, 2.35)
    hump.position.set(0, def.radius * 0.72, def.length * 0.02)
    hump.castShadow = true
    skin.add(hump)
  }

  const skipGenericLivery = def.id === "b747" || def.id === "md11"
  const isFedex = def.brand === "fedex" || def.lockedLivery === "fedex"
  if (!skipGenericLivery) {
  for (const side of [-1, 1]) {
    const stripeLen = def.profile === "concorde" ? fuseLength * 0.48 : fuseLength * 0.62
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(
        0.04,
        Math.min(0.22, def.radius * 0.16),
        stripeLen
      ),
      mats.accent
    )
    stripe.position.set(
      side * (def.radius + 0.02),
      def.radius * 0.18,
      def.profile === "concorde" ? -fuseLength * 0.02 : fuseLength * 0.02
    )
    skin.add(stripe)
    if (def.profile !== "concorde") {
      const belly = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, Math.min(0.18, def.radius * 0.14), fuseLength * 0.55),
        mats.dark
      )
      belly.position.set(side * (def.radius * 0.55), -def.radius * 0.72, fuseLength * 0.02)
      skin.add(belly)
    }
  }
  }

  if (def.profile !== "concorde" && !skipGenericLivery) {
    for (let i = 0; i < 5; i += 1) {
      const seam = new THREE.Mesh(
        new THREE.BoxGeometry(def.radius * 1.95, 0.012, 0.02),
        mats.dark
      )
      seam.position.set(0, def.radius * (0.35 - i * 0.12), -fuseLength * 0.08 + i * fuseLength * 0.12)
      skin.add(seam)
    }
  }

  if (!skipGenericLivery && ["tube", "jumbo", "biz", "herc", "concorde"].includes(def.profile)) {
    const freighter = def.freighter || isFedex
    const count = freighter
      ? 4
      : Math.max(8, Math.floor(def.length / (def.profile === "concorde" ? 2.6 : 2.1)))
    for (let i = 0; i < count; i += 1) {
      // Keep cabin windows off the droop-nose / cockpit area.
      const z0 = freighter
        ? def.length * 0.18
        : def.profile === "concorde" ? -def.length * 0.2 : -def.length * 0.22
      const zSpan = freighter
        ? def.length * 0.08
        : def.profile === "concorde" ? def.length * 0.32 : def.length * 0.42
      const z = z0 + (count === 1 ? 0 : (i / (count - 1)) * zSpan)
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(
            0.05,
            Math.min(def.profile === "concorde" ? 0.32 : 0.48, def.radius * 0.22),
            Math.min(def.profile === "concorde" ? 0.38 : 0.62, def.radius * 0.28)
          ),
          mats.dark
        )
        frame.position.set(side * (def.radius + 0.01), def.radius * 0.22, z)
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, Math.min(0.38, def.radius * 0.2), Math.min(0.48, def.radius * 0.24)),
          mats.glass
        )
        win.position.set(side * (def.radius + 0.035), def.radius * 0.22, z)
        skin.add(frame, win)
      }
    }
  } else if (!skipGenericLivery) {
    for (const side of [-1, 1]) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, Math.min(0.36, def.radius * 0.38), Math.min(0.7, def.radius * 0.7)),
        mats.glass
      )
      win.position.set(side * (def.radius + 0.03), def.radius * 0.28, fuseLength * 0.08)
      skin.add(win)
    }
  }

  const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, Math.max(0.35, def.radius * 0.45), 6), mats.metal)
  pitot.rotation.x = Math.PI / 2
  pitot.position.set(def.radius * 0.35, def.wing.y * 0.15, def.length * 0.28)
  skin.add(pitot)

  if (def.intake === "belly" || def.intake === "scoop") {
    const scoop = new THREE.Mesh(
      new THREE.BoxGeometry(def.radius * (def.intake === "belly" ? 0.85 : 0.45), def.radius * 0.32, def.length * (def.intake === "belly" ? 0.16 : 0.1)),
      mats.dark
    )
    scoop.position.set(0, -def.radius * 0.78, def.length * (def.intake === "belly" ? 0.02 : -0.05))
    skin.add(scoop)
  }

  if (["light", "aerobat", "twin"].includes(def.profile)) {
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 4), mats.dark)
    antenna.position.set(0, def.radius + 0.22, -def.length * 0.02)
    skin.add(antenna)
  }

  const isDelta = def.profile === "concorde" || def.delta
  const wingThickness = Math.max(0.05, Math.min(isDelta ? 1.25 : 0.85, def.wing.root * (isDelta ? 0.048 : 0.07)))
  for (const side of [1, -1]) {
    const halfSpan = def.wing.span / 2
    const pivot = new THREE.Group()
    pivot.position.set(0, def.wing.y, def.wing.z)
    pivot.rotation.z = side * (def.wing.dihedral || 0)
    const wing = new THREE.Mesh(
      (isDelta ? deltaWingGeometry : taperedWingGeometry)(
        side,
        halfSpan,
        def.wing.root,
        def.wing.tip,
        def.wing.sweep,
        wingThickness
      ),
      mats.wing
    )
    wing.castShadow = true
    wing.receiveShadow = true
    pivot.add(wing)

    if (isDelta) {
      // Root fairing blends the ogive into the tube.
      const fairing = new THREE.Mesh(
        new THREE.SphereGeometry(def.radius * 0.95, 12, 10),
        mats.paint
      )
      fairing.scale.set(0.55, 0.35, def.wing.root * 0.22)
      fairing.position.set(side * def.radius * 0.35, 0.05, def.wing.root * 0.05)
      fairing.castShadow = true
      pivot.add(fairing)
    } else {
      const fairing = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(0.18, def.wing.root * 0.18), 10, 8),
        mats.paint
      )
      fairing.scale.set(0.55, 0.42, 1.1)
      fairing.position.set(side * Math.min(halfSpan * 0.08, def.radius * 0.9), 0, 0)
      fairing.castShadow = true
      pivot.add(fairing)
    }

    if (def.wingtips) {
      // Sharklet: angled plate, not a vertical stick.
      const tipH = Math.max(0.85, def.radius * 0.65)
      const tip = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, tipH, Math.max(0.55, def.wing.tip * 1.1)),
        mats.paint
      )
      tip.position.set(side * halfSpan * 0.98, tipH * 0.28, -def.wing.sweep * 0.75)
      tip.rotation.z = side * -0.45
      tip.rotation.y = side * 0.12
      tip.castShadow = true
      pivot.add(tip)
    }

    if (def.decal) {
      const decal = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.max(0.7, def.wing.span * 0.08), Math.max(0.7, def.wing.span * 0.08)),
        new THREE.MeshBasicMaterial({ map: decalTexture(def.decal), transparent: true, depthWrite: false, side: THREE.DoubleSide })
      )
      decal.material.map.userData.shared = false
      decal.rotation.x = -Math.PI / 2
      decal.position.set(side * halfSpan * 0.55, wingThickness * 0.7, -def.wing.sweep * 0.25)
      pivot.add(decal)
    }

    const trailAt = (fraction) => {
      const teRoot = -def.wing.root / 2
      const teTip = -def.wing.tip / 2 - def.wing.sweep
      return THREE.MathUtils.lerp(teRoot, teTip, fraction)
    }

    if (def.flaps) {
      const flapSpan = def.wing.span * 0.2
      const flapChord = Math.max(0.22, def.wing.root * 0.2)
      const hinge = new THREE.Group()
      hinge.userData.group = "flaps"
      const flap = new THREE.Mesh(new THREE.BoxGeometry(flapSpan, 0.05, flapChord), mats.accent)
      flap.position.set(0, 0, -flapChord / 2)
      hinge.add(flap)
      hinge.position.set(side * halfSpan * 0.42, 0, trailAt(0.42))
      pivot.add(hinge)
      parts.push(makePart("flaps", (t) => {
        hinge.rotation.x = 0.72 * t
      }, { lambda: 3.4 }))
    }

    const aileronSpan = def.wing.span * (isDelta ? 0.16 : 0.13)
    const aileronChord = Math.max(0.18, def.wing.root * (isDelta ? 0.055 : 0.16))
    const aileron = new THREE.Group()
    // Elevons match wing paint — accent blue read as broken geometry on Concorde.
    const aileronMesh = new THREE.Mesh(
      new THREE.BoxGeometry(aileronSpan, isDelta ? 0.035 : 0.045, aileronChord),
      isDelta ? mats.wing : mats.accent
    )
    aileronMesh.position.set(0, 0, -aileronChord / 2)
    aileron.add(aileronMesh)
    if (isDelta) aileron.position.set(side * halfSpan * 0.62, 0.01, -def.wing.root * 0.42)
    else aileron.position.set(side * halfSpan * 0.78, 0, trailAt(0.78))
    pivot.add(aileron)
    ailerons.push({ hinge: aileron, side })
    if (isDelta) elevators.push(aileron)

    if (def.spoilers && def.profile !== "fighter") {
      const spoilerSpan = def.wing.span * 0.16
      const spoilerChord = Math.max(0.25, def.wing.root * 0.18)
      const hinge = new THREE.Group()
      hinge.userData.group = "spoilers"
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(spoilerSpan, 0.04, spoilerChord), mats.dark)
      spoiler.position.set(0, 0.02, -spoilerChord / 2)
      hinge.add(spoiler)
      hinge.position.set(side * halfSpan * 0.38, wingThickness * 0.55, trailAt(0.38) + spoilerChord + def.wing.root * 0.15)
      pivot.add(hinge)
      parts.push(makePart("spoilers", (t) => {
        hinge.rotation.x = -1.05 * t
      }, { lambda: 6 }))
    }

    root.add(pivot)
  }

  if (def.struts) {
    for (const side of [-1, 1]) {
      addStrut(
        root,
        mats.dark,
        new THREE.Vector3(side * def.wing.span * 0.28, def.wing.y - 0.05, def.wing.z),
        new THREE.Vector3(side * def.radius * 0.35, -def.radius * 0.45, def.wing.z + 0.4)
      )
    }
  }

  // Biplane upper wing (Pitts).
  if (def.biplane) {
    for (const side of [1, -1]) {
      const upper = new THREE.Mesh(
        taperedWingGeometry(side, def.wing.span * 0.48, def.wing.root * 0.85, def.wing.tip, def.wing.sweep * 0.5, 0.06),
        mats.wing
      )
      upper.position.set(0, def.radius * 1.1, def.wing.z + 0.15)
      upper.castShadow = true
      root.add(upper)
      addStrut(
        root,
        mats.dark,
        new THREE.Vector3(side * def.wing.span * 0.28, def.wing.y, def.wing.z),
        new THREE.Vector3(side * def.wing.span * 0.28, def.radius * 1.05, def.wing.z + 0.15)
      )
    }
  }

  // Canards (Rafale / Typhoon).
  if (def.canards) {
    for (const side of [1, -1]) {
      const canard = new THREE.Mesh(
        taperedWingGeometry(side, def.wing.span * 0.14, def.wing.root * 0.35, def.wing.tip * 0.6, 0.15, 0.05),
        mats.wing
      )
      canard.position.set(0, def.radius * 0.15, def.length * 0.28)
      canard.castShadow = true
      root.add(canard)
    }
  }

  // Flying-boat hull keel.
  if (def.flyingBoat) {
    const keel = new THREE.Mesh(
      new THREE.BoxGeometry(def.radius * 1.35, def.radius * 0.55, def.length * 0.72),
      mats.paint
    )
    keel.position.set(0, -def.radius * 0.55, -def.length * 0.02)
    keel.castShadow = true
    root.add(keel)
    for (const side of [-1, 1]) {
      const sponson = new THREE.Mesh(new THREE.SphereGeometry(def.radius * 0.35, 10, 8), mats.paint)
      sponson.scale.set(1.2, 0.55, 2.2)
      sponson.position.set(side * def.wing.span * 0.32, -def.radius * 0.15, def.wing.z)
      root.add(sponson)
    }
  }

  // SR-71 chines / gun hog nose.
  if (def.chines) {
    for (const side of [-1, 1]) {
      const chine = new THREE.Mesh(
        new THREE.BoxGeometry(def.radius * 1.4, 0.08, def.length * 0.55),
        mats.paint
      )
      chine.position.set(side * def.radius * 0.85, -def.radius * 0.15, def.length * 0.05)
      chine.rotation.z = side * 0.12
      root.add(chine)
    }
  }
  if (def.gunNose) {
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, def.length * 0.18, 8), mats.dark)
    snout.rotation.x = Math.PI / 2
    snout.position.set(0, -def.radius * 0.15, def.length * 0.42)
    root.add(snout)
  }

  const finH = isDelta
    ? def.length * 0.145
    : def.id === "md11"
      ? def.length * 0.195
      : ["jumbo"].includes(def.profile)
        ? def.length * 0.18
        : Math.max(def.radius * 1.65, def.length * 0.14)
  const finChord = isDelta
    ? def.length * 0.145
    : def.id === "md11"
      ? Math.max(def.radius * 1.25, def.length * 0.1)
      : Math.max(def.radius * 1.1, def.length * 0.085)
  const finZ = -def.length * (isDelta ? 0.38 : def.id === "md11" ? 0.42 : 0.4)
  const finXs = def.tripleTail
    ? [-def.radius * 1.1, 0, def.radius * 1.1]
    : def.twinFin
      ? [-def.radius * 0.85, def.radius * 0.85]
      : [0]
  finXs.forEach((fx, fi) => {
    const fin = new THREE.Mesh(
      verticalFinGeometry(finH * (fx === 0 && def.tripleTail ? 1.05 : 1), finChord, finChord * 0.38, finChord * 0.42),
      mats.paint
    )
    fin.position.set(fx, def.radius * 0.55, finZ)
    fin.castShadow = true
    root.add(fin)
    const finFlash = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, finH * 0.16, finChord * 0.2),
      mats.accent
    )
    finFlash.position.set(fx, def.radius * 0.55 + finH * 0.8, finZ - finChord * 0.05)
    root.add(finFlash)
    if (fi === 0) {
      const rudderMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, finH * (isDelta ? 0.5 : 0.55), finChord * (isDelta ? 0.16 : 0.2)),
        mats.paint
      )
      rudderMesh.position.z = -finChord * (isDelta ? 0.22 : 0.18)
      rudder.add(rudderMesh)
      rudder.position.set(
        fx,
        def.radius * 0.55 + finH * 0.35,
        finZ - finChord * (isDelta ? 0.18 : 0.28)
      )
      root.add(rudder)
    }
  })

  const skipStab = def.tail?.type === "none" || isDelta || def.tail?.type === "v"
  const tailSpan = def.tail?.span || def.wing.span * 0.34
  const tailChord = def.tail?.chord || Math.max(0.8, def.length * 0.075)
  const stabY = def.tail?.type === "t" ? def.radius * 0.55 + finH * 0.88 : Math.max(0.25, def.radius * 0.2)
  if (def.tail?.type === "v") {
    for (const side of [-1, 1]) {
      const vPanel = new THREE.Mesh(
        taperedWingGeometry(side, tailSpan * 0.42, tailChord, tailChord * 0.4, tailChord * 0.15, 0.07),
        mats.paint
      )
      vPanel.position.set(0, def.radius * 0.35, -def.length * 0.4)
      vPanel.rotation.z = side * 0.55
      vPanel.castShadow = true
      root.add(vPanel)
    }
  } else if (!skipStab) {
    const stabZ = def.id === "md11" ? finZ : -def.length * 0.4
    for (const side of [-1, 1]) {
      const stab = new THREE.Mesh(
        taperedWingGeometry(side, tailSpan * 0.5, tailChord, tailChord * 0.45, tailChord * 0.2, 0.08),
        mats.paint
      )
      stab.position.set(0, stabY, stabZ)
      stab.castShadow = true
      root.add(stab)
    }
    for (const side of [-1, 1]) {
      const elevator = new THREE.Group()
      const elevatorMesh = new THREE.Mesh(new THREE.BoxGeometry(tailSpan * 0.38, 0.05, tailChord * 0.24), mats.paint)
      elevatorMesh.position.z = -tailChord * 0.12
      elevator.add(elevatorMesh)
      elevator.position.set(side * tailSpan * 0.22, stabY, stabZ - tailChord * 0.28)
      root.add(elevator)
      elevators.push(elevator)
    }
  }

  if (def.id !== "md11") {
    const numberTex = labelTexture(def.number, def.ink || "#171717")
    const number = new THREE.Mesh(
      new THREE.PlaneGeometry(finH * 0.55, finH * 0.2),
      new THREE.MeshBasicMaterial({ map: numberTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    )
    number.rotation.y = Math.PI / 2
    number.position.set(0.1, def.radius * 0.55 + finH * 0.48, finZ)
    root.add(number)
  }

  for (let engIndex = 0; engIndex < def.engines.length; engIndex += 1) {
    const engine = def.engines[engIndex]
    const mount = new THREE.Group()
    mount.position.set(engine.x, engine.y, engine.z)
    if (engine.kind === "jet") {
      if (engine.buried) {
        // Paired underwing nacelle pack (Concorde-style).
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(engine.r * 2.2, engine.r * 1.35, engine.r * 6.2),
          mats.paint
        )
        box.position.set(0, engine.r * 0.1, -engine.r * 0.2)
        box.castShadow = true
        const fair = new THREE.Mesh(
          new THREE.CylinderGeometry(engine.r * 1.05, engine.r * 0.9, engine.r * 5.8, 14),
          mats.paint
        )
        fair.rotation.x = Math.PI / 2
        fair.position.y = -engine.r * 0.05
        fair.castShadow = true
        const intake = new THREE.Mesh(new THREE.BoxGeometry(engine.r * 1.85, engine.r * 1.05, 0.1), mats.dark)
        intake.position.z = engine.r * 2.7
        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(engine.r * 0.72, engine.r * 0.85, engine.r * 0.8, 12),
          mats.metal
        )
        nozzle.rotation.x = Math.PI / 2
        nozzle.position.z = -engine.r * 3.1
        mount.add(box, fair, intake, nozzle)
      } else if (def.id === "md11" && Math.abs(engine.x) < 0.5) {
        const tail = makeMd11TailEngine(engine, mats)
        while (tail.children.length) mount.add(tail.children[0])
      } else if (def.id === "md11") {
        const fan = makeMd11Turbofan(engine, mats)
        while (fan.children.length) mount.add(fan.children[0])
      } else if (def.id === "b747") {
        const queen = makeQueenTurbofan(engine, mats)
        while (queen.children.length) mount.add(queen.children[0])
      } else if (!engine.buried) {
        const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(engine.r, engine.r * 0.78, engine.r * 3.4, 18), mats.paint)
        nacelle.rotation.x = Math.PI / 2
        nacelle.castShadow = true
        const intake = new THREE.Mesh(new THREE.CircleGeometry(engine.r * 0.72, 18), mats.dark)
        intake.position.z = engine.r * 1.72
        const lip = new THREE.Mesh(new THREE.TorusGeometry(engine.r * 0.78, engine.r * 0.08, 8, 18), mats.metal)
        lip.position.z = engine.r * 1.55
        const core = new THREE.Mesh(new THREE.CylinderGeometry(engine.r * 0.35, engine.r * 0.42, engine.r * 0.5, 12), mats.metal)
        core.rotation.x = Math.PI / 2
        core.position.z = -engine.r * 1.55
        mount.add(nacelle, intake, lip, core)
        if (engine.pylon) {
          const pylon = new THREE.Mesh(
            new THREE.BoxGeometry(engine.r * 0.35, Math.max(0.35, Math.abs(engine.y) * 0.55 + engine.r * 0.4), engine.r * 1.6),
            mats.paint
          )
          pylon.position.set(0, Math.abs(engine.y) * 0.35 + engine.r * 0.15, engine.r * 0.1)
          pylon.castShadow = true
          mount.add(pylon)
        }
      }
      const hot = new THREE.MeshBasicMaterial({ color: 0xff6a00, transparent: true, opacity: 0.9 })
      const flame = new THREE.Mesh(new THREE.ConeGeometry(engine.r * 0.45, engine.r * 1.5, 12), hot)
      flame.rotation.x = Math.PI / 2
      flame.position.z = engine.buried
        ? -engine.r * 2.8
        : def.id === "b747" || def.id === "md11"
          ? -engine.r * 2.55
          : -engine.r * 2.1
      const light = new THREE.PointLight(0xff7a2a, 0, engine.r * 8)
      light.position.copy(flame.position)
      mount.add(flame, light)
      jets.push({ flame, mat: hot, light, engIndex })
    } else {
      if (Math.abs(engine.x) > 0.2) {
        const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(engine.r * 0.28, engine.r * 0.24, engine.r * 1.5, 12), mats.paint)
        nacelle.rotation.x = Math.PI / 2
        nacelle.castShadow = true
        mount.add(nacelle)
      }
      const spinner = new THREE.Mesh(new THREE.ConeGeometry(engine.r * 0.16, engine.r * 0.42, 12), mats.accent)
      spinner.rotation.x = Math.PI / 2
      spinner.position.z = engine.r * 0.15
      const spin = new THREE.Group()
      // Airfoil-ish tapered blades read more like a real prop than flat boxes.
      const bladeShape = new THREE.Shape()
      bladeShape.moveTo(0, 0)
      bladeShape.quadraticCurveTo(engine.r * 0.045, engine.r * 0.18, engine.r * 0.03, engine.r * 0.55)
      bladeShape.lineTo(-engine.r * 0.012, engine.r * 0.92)
      bladeShape.quadraticCurveTo(-engine.r * 0.05, engine.r * 0.5, -engine.r * 0.02, 0)
      bladeShape.closePath()
      const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.03, bevelEnabled: false })
      bladeGeo.translate(0, 0, -0.015)
      for (let i = 0; i < 3; i += 1) {
        const pivot = new THREE.Group()
        pivot.rotation.z = (i / 3) * Math.PI * 2
        const blade = new THREE.Mesh(bladeGeo, mats.dark)
        blade.rotation.y = 0.18
        pivot.add(blade)
        spin.add(pivot)
      }
      spin.add(spinner)
      spin.position.z = engine.r * 0.55
      const discMat = new THREE.MeshBasicMaterial({
        color: 0xd5d8dc,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const disc = new THREE.Mesh(new THREE.CircleGeometry(engine.r * 0.92, 18), discMat)
      disc.position.z = engine.r * 0.5
      mount.add(spin, disc)
      props.push({ spin, disc })
      const exhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(engine.r * 0.05, engine.r * 0.06, engine.r * 0.55, 8),
        mats.metal
      )
      exhaust.rotation.x = Math.PI / 2
      exhaust.position.set(engine.r * 0.12, -engine.r * 0.08, engine.r * 0.05)
      mount.add(exhaust)
    }
    root.add(mount)
    if (engine.pylon) {
      const height = Math.abs(engine.y - def.wing.y)
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.14, Math.max(0.4, height), engine.r * 1.5), mats.paint)
      pylon.position.set(engine.x, (engine.y + def.wing.y) / 2, engine.z)
      pylon.castShadow = true
      root.add(pylon)
    }
  }
  } else {
    // Real GLBs already include engines and surfaces; gear may be a FG kit.
    root.add(rudder)
    if (real.hasBakedGear && real.gearMeshes.length > 0 && def.gear.mode === "retract") {
      // Separate gear meshes (when named) tuck away; fused meshes stay visible.
      for (const mesh of real.gearMeshes) {
        mesh.userData.gearHome = {
          pos: mesh.position.clone(),
          rot: mesh.rotation.clone(),
          visible: mesh.visible,
        }
      }
      parts.push(makePart("gear", (t) => {
        for (const mesh of real.gearMeshes) {
          const show = t > 0.18
          mesh.visible = show
          // Slight tuck so retract reads even on coarse named parts.
          if (mesh.userData.gearHome) {
            mesh.position.y = mesh.userData.gearHome.pos.y + (1 - t) * Math.min(1.2, def.radius * 0.35)
          }
        }
      }, { lambda: 2.3, start: 1 }))
    }
  }

  // Prefer FlightGear gear kits on hangar GLBs that lack real legs.
  // If a kit is missing/failed, fall back to procedural stilts so planes aren't bare.
  const bakedGear = useReal && real.hasBakedGear
  let fittedGearHeight = useReal ? (real.restClearance ?? 0.04) : def.gear.height
  let usedGearKit = false
  if (useReal && real.needsGearKit) {
    // Measure belly + floor in craft-root space after the GLB is parented.
    // Drop must match belly→floor (not catalog gear.height) or stilts lift the jet.
    root.updateMatrixWorld(true)
    const floorBox = new THREE.Box3().setFromObject(real.root)
    const floorMin = floorBox.min.clone()
    const floorMax = floorBox.max.clone()
    root.worldToLocal(floorMin)
    root.worldToLocal(floorMax)
    const floorY = Math.min(floorMin.y, floorMax.y)
    const bellyY = measureGearAttachY(root, real.root)
    const kit = buildGearKitGroup(def, bellyY, { floorY })
    if (kit) {
      usedGearKit = true
      root.add(kit.group)
      for (const wheel of kit.wheels) wheels.push(wheel)
      if (def.gear.mode === "retract" && !kit.skids) {
        parts.push(makePart("gear", (t) => {
          for (const leg of kit.retractRoots) {
            const home = leg.userData.gearHome
            if (!home) continue
            const show = t > 0.18
            leg.visible = show
            leg.position.y = home.pos.y + (1 - t) * Math.min(1.6, def.radius * 0.45)
            // Fold mains slightly inward for a readable retract.
            const side = Math.sign(home.pos.x) || 0
            leg.rotation.z = home.rot.z + (1 - t) * side * -1.15
            if (Math.abs(side) < 0.1) leg.rotation.x = home.rot.x + (1 - t) * -1.35
          }
        }, { lambda: 2.3, start: 1 }))
      }
      root.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(root)
      // Sit on tire bottoms; keep a small pad so engines aren't buried.
      fittedGearHeight = Math.max(0.35, -box.min.y + 0.02)
    }
  }
  if (!bakedGear && !usedGearKit) {
    const wheelR = THREE.MathUtils.clamp(
      def.radius * (useReal ? 0.1 : 0.18),
      useReal ? 0.22 : 0.16,
      useReal ? 0.42 : 0.65
    )
    // Real airliner mains sit close under the wing root — keep track tight.
    const track = def.wing.span * (def.gear.track || (useReal ? 0.08 : 0.16))
    // Attach at belly/wing; tire bottoms define sit height.
    // Convention: tire bottoms at local y = -fittedGearHeight; strutLen = pivotY + fittedGearHeight - wheelR.
    let attachY = -def.radius * 0.98
    const maxStrut = def.profile === "concorde" ? 2.4 : Math.min(1.15, def.radius * 0.55)
    let strutLen = THREE.MathUtils.clamp(attachY - (-def.gear.height + wheelR), 0.28, maxStrut)
    if (useReal) {
      // measureCenterBelly is in GLB local space; gear pivots live on craft root — convert.
      const bellyLocal = new THREE.Vector3(0, measureCenterBelly(real.root), 0)
      real.root.updateMatrixWorld(true)
      real.root.localToWorld(bellyLocal)
      root.updateMatrixWorld(true)
      root.worldToLocal(bellyLocal)
      // Nudge slightly into the belly so struts read attached, not floating.
      attachY = bellyLocal.y + Math.min(0.08, def.radius * 0.04)
      const jumbo = def.radius >= 2.6 || def.length >= 55
      strutLen = THREE.MathUtils.clamp(
        jumbo ? def.radius * 0.28 : def.radius * 0.2,
        jumbo ? 0.55 : 0.38,
        jumbo ? 1.05 : 0.72
      )
      fittedGearHeight = Math.max(0.35, -(attachY - strutLen - wheelR))
    } else if (def.profile === "concorde") {
      // Tall mains from wing/belly line so struts read as attached to the airframe.
      const wingT = Math.max(0.08, Math.min(1.25, def.wing.root * 0.048))
      const wingBot = def.wing.y - wingT * 0.5
      const belly = -def.radius * 0.98
      attachY = Math.min(wingBot, belly + 0.08)
      strutLen = THREE.MathUtils.clamp(def.gear.height + attachY - wheelR, 1.8, maxStrut)
      fittedGearHeight = -(attachY - strutLen - wheelR)
    } else {
      attachY = -def.radius * 0.98
      strutLen = THREE.MathUtils.clamp(
        def.gear.height - def.radius * 0.98 - wheelR,
        0.28,
        maxStrut
      )
      fittedGearHeight = -(attachY - strutLen - wheelR)
    }
    const mainZ = def.profile === "concorde" ? -def.length * 0.1 : useReal ? -def.length * 0.04 : -def.length * 0.02
    const noseZ = def.profile === "concorde" ? def.length * 0.18 : def.length * (useReal ? 0.22 : 0.3)
    const gearLegs = def.gear.style === "taildragger"
      ? [
          { x: -track / 2, z: def.length * 0.08, nose: false, tail: false, radius: wheelR, y: attachY },
          { x: track / 2, z: def.length * 0.08, nose: false, tail: false, radius: wheelR, y: attachY },
          { x: 0, z: -def.length * 0.42, nose: false, tail: true, radius: wheelR * 0.45, y: attachY },
        ]
      : [
          {
            x: 0,
            z: noseZ,
            nose: true,
            tail: false,
            radius: wheelR * (def.profile === "concorde" ? 0.85 : 0.72),
            y: attachY,
            bogie: def.profile === "concorde" ? 2 : 1,
          },
          {
            x: -track / 2,
            z: mainZ,
            nose: false,
            tail: false,
            radius: wheelR * (def.profile === "concorde" ? 1.05 : 1),
            y: attachY,
            bogie: def.profile === "concorde" ? 4 : 1,
          },
          {
            x: track / 2,
            z: mainZ,
            nose: false,
            tail: false,
            radius: wheelR * (def.profile === "concorde" ? 1.05 : 1),
            y: attachY,
            bogie: def.profile === "concorde" ? 4 : 1,
          },
        ]

    const tireMat = mats.rubber.clone()
    tireMat.color.set(0x1a1a1a)
    tireMat.roughness = 0.95

    for (const leg of gearLegs) {
      const pivotY = leg.y ?? attachY
      // Keep strut length = designed oleo; never invent a second offset from fittedGearHeight.
      const legStrut = Math.max(0.22, strutLen * (leg.nose ? 0.85 : 1))
      const pivot = new THREE.Group()
      pivot.position.set(leg.x, pivotY, leg.z)
      const strutR = useReal ? 0.055 : def.profile === "concorde" ? 0.2 : 0.08
      const strutMat = def.profile === "concorde"
        ? new THREE.MeshStandardMaterial({ color: 0x2a2e33, metalness: 0.55, roughness: 0.45 })
        : mats.metal
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(strutR * 0.75, strutR, legStrut, 10),
        strutMat
      )
      strut.position.y = -legStrut / 2
      strut.castShadow = true
      const spin = new THREE.Group()
      const tireW = Math.max(0.2, leg.radius * 0.55)
      const bogie = leg.bogie || 1
      if (bogie >= 4) {
        // Twin-axle main bogie.
        for (const dz of [-leg.radius * 1.15, leg.radius * 1.15]) {
          for (const dx of [-tireW * 0.85, tireW * 0.85]) {
            const tire = new THREE.Mesh(
              new THREE.CylinderGeometry(leg.radius, leg.radius, tireW * 0.85, 14),
              tireMat
            )
            tire.rotation.z = Math.PI / 2
            tire.position.set(dx, 0, dz)
            tire.castShadow = true
            spin.add(tire)
          }
        }
      } else if (bogie === 2) {
        for (const dx of [-tireW * 0.7, tireW * 0.7]) {
          const tire = new THREE.Mesh(
            new THREE.CylinderGeometry(leg.radius, leg.radius, tireW * 0.85, 14),
            tireMat
          )
          tire.rotation.z = Math.PI / 2
          tire.position.x = dx
          tire.castShadow = true
          spin.add(tire)
        }
      } else {
        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(leg.radius, leg.radius, Math.max(0.22, leg.radius * 0.7), 16),
          tireMat
        )
        tire.rotation.z = Math.PI / 2
        tire.castShadow = true
        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(leg.radius * 0.35, leg.radius * 0.35, tireW * 1.15, 12),
          mats.metal
        )
        hub.rotation.z = Math.PI / 2
        spin.add(tire, hub)
      }
      spin.position.y = -legStrut
      pivot.add(strut, spin)
      root.add(pivot)
      wheels.push({ spin, radius: leg.radius })

      if (def.gear.mode === "retract") {
        pivot.userData.group = "gear"
        let axis = "z"
        let retracted = 0
        if (leg.nose) {
          axis = "x"
          retracted = -1.5
        } else if (leg.tail) {
          axis = "x"
          retracted = 1.35
        } else {
          const inward = def.gear.fold !== "out"
          const sign = leg.x >= 0 ? 1 : -1
          retracted = (inward ? -1 : 1) * sign * 1.4
        }
        parts.push(makePart("gear", (t) => {
          pivot.rotation[axis] = retracted * (1 - t)
        }, { lambda: 2.3, start: 1 }))

        // Skip gear-door panels on real models and Concorde — they read as floating stilts.
        if (!useReal && def.profile !== "concorde") {
          const door = new THREE.Group()
          const panelW = Math.max(0.35, leg.radius * 1.3)
          const panel = new THREE.Mesh(
            new THREE.BoxGeometry(panelW, 0.05, Math.max(0.45, leg.radius * 2.1)),
            mats.dark
          )
          panel.position.y = -0.03
          door.add(panel)
          door.position.set(leg.x, -def.radius - 0.04, leg.z)
          root.add(door)
          const swing = leg.x === 0 ? 1.2 : Math.sign(leg.x) * 1.15
          gearDoors.push({ obj: door, axis: leg.x === 0 ? "x" : "z", swing })
        }
      }
    }
  }

  if (!useReal && def.openings === "doors") {
    const doorMats = mats
    const h = THREE.MathUtils.clamp(def.radius * (def.profile === "concorde" ? 1.35 : 1.7), 1.0, 2.4)
    const w = THREE.MathUtils.clamp(def.radius * (def.profile === "concorde" ? 0.7 : 0.95), 0.7, 1.35)
    const rows = def.doorCount >= 6 ? 3 : def.doorCount >= 4 ? 2 : 1
    const zs = def.profile === "concorde"
      ? [def.length * 0.2, -def.length * 0.05]
      : rows === 1
        ? [def.length * 0.08]
        : rows === 2
          ? [def.length * 0.16, -def.length * 0.06]
          : [def.length * 0.22, def.length * 0.04, -def.length * 0.14]
    const sides = def.doorCount === 1 ? [-1] : [-1, 1]
    let delay = 0
    for (const z of zs) {
      for (const side of sides) {
        addSwingDoor(root, parts, doorMats, {
          subtle: def.profile === "concorde",
          x: side * (def.radius + 0.02),
          y: def.radius * 0.02,
          z,
          w,
          h,
          delay,
        })
        delay += 0.07
      }
    }
    if (def.hump) {
      addSwingDoor(root, parts, doorMats, {
        subtle: false,
        x: -(def.radius + 0.02),
        y: def.radius * 1.05,
        z: def.length * (def.hump === "front" ? 0.2 : 0.08),
        w: w * 0.9,
        h: h * 0.85,
        delay,
      })
    }
  } else if (useReal && def.openings === "doors") {
    parts.push(makePart("doors", () => {}, { lambda: 3.5 }))
  }

  if (!useReal && def.cargo === "belly") {
    addDropPanel(root, parts, mats.accent, {
      x: 0,
      y: -def.radius * 0.9,
      z: -def.length * 0.02,
      width: def.radius * 1.1,
      depth: Math.min(3.2, def.length * 0.12),
      angle: 1.25,
      delay: 0,
    })
  } else if (!useReal && def.cargo === "ramp") {
    addDropPanel(root, parts, mats.accent, {
      x: 0,
      y: -def.radius * 0.35,
      z: -def.length * 0.46,
      width: def.radius * 1.55,
      depth: def.length * 0.16,
      angle: 1.15,
      delay: 0,
    })
  }

  if (!useReal && def.droop) {
    const pivot = new THREE.Group()
    const noseLen = Math.max(2.5, def.length - fuseLength)
    pivot.userData.group = "nose"
    if (def.profile === "concorde") {
      // Lathe tip continuing the fuse taper — seamless when raised.
      const baseR = def.radius * 0.7
      const tipPoints = [
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(baseR * 0.25, noseLen * 0.22),
        new THREE.Vector2(baseR * 0.55, noseLen * 0.48),
        new THREE.Vector2(baseR * 0.85, noseLen * 0.75),
        new THREE.Vector2(baseR, noseLen),
      ]
      const tipGeo = new THREE.LatheGeometry(tipPoints, 24)
      tipGeo.rotateX(-Math.PI / 2)
      tipGeo.translate(0, 0, 0)
      const embed = noseLen * 0.12
      pivot.position.set(0, 0, fuseLength / 2 - embed)
      const tip = new THREE.Mesh(tipGeo, mats.paint)
      tip.position.z = embed
      tip.castShadow = true
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(baseR * 1.35, baseR * 0.55, noseLen * 0.28),
        mats.glass
      )
      visor.position.set(0, baseR * 0.55, embed + noseLen * 0.55)
      visor.rotation.x = -0.18
      pivot.add(tip, visor)
    } else {
      const tipR = def.radius * 0.9
      const embed = Math.min(noseLen * 0.38, def.radius * 1.6)
      pivot.position.set(0, 0, fuseLength / 2 - embed)
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(tipR * 1.02, tipR * 0.92, embed * 0.9, 22),
        mats.paint
      )
      collar.rotation.x = Math.PI / 2
      collar.position.z = embed * 0.35
      collar.castShadow = true
      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(tipR * 0.92, noseLen * 0.92, 22),
        mats.paint
      )
      nose.rotation.x = Math.PI / 2
      nose.position.z = embed * 0.55 + noseLen * 0.42
      nose.castShadow = true
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(tipR * 1.15, tipR * 0.42, noseLen * 0.32),
        mats.glass
      )
      visor.position.set(0, tipR * 0.22, embed * 0.7 + noseLen * 0.12)
      pivot.add(collar, nose, visor)
    }
    root.add(pivot)
    parts.push(makePart("nose", (t) => {
      pivot.rotation.x = 0.55 * t
    }, { lambda: 2.2 }))
  }

  const seat = seatPoint(def, real)
  if (!useReal && def.openings === "canopy") {
    const bubbleR = Math.max(0.32, def.radius * 0.55)
    if (def.canopy === "slide") {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(bubbleR, 16, 12), mats.glass)
      bubble.scale.set(0.85, 0.55, 1.2)
      bubble.position.set(0, def.radius + bubbleR * 0.22, seat.z)
      bubble.userData.group = "doors"
      root.add(bubble)
      const baseZ = bubble.position.z
      parts.push(makePart("doors", (t) => {
        bubble.position.z = baseZ - t * Math.max(0.7, def.radius * 1.5)
      }, { lambda: 4 }))
    } else {
      const hinge = new THREE.Group()
      hinge.position.set(0, def.radius + 0.02, seat.z + bubbleR * 0.15)
      hinge.userData.group = "doors"
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(bubbleR, 16, 12), mats.glass)
      bubble.scale.set(0.9, 0.48, 1.15)
      bubble.position.set(0, bubbleR * 0.28, -bubbleR * 0.15)
      hinge.add(bubble)
      root.add(hinge)
      parts.push(makePart("doors", (t) => {
        hinge.rotation.x = 1.2 * t
      }, { lambda: 4 }))
    }
  }

  const cockpit = buildCockpit(def, mats, seat)
  const office = cockpit.office
  const warnLights = cockpit.warnLights
  // Always build a usable flight deck. GLB exteriors hide it until cockpit cam
  // so the cabin doesn't poke through the mesh in chase/hangar views.
  office.visible = !useReal
  office.traverse((node) => {
    if (node.isMesh) node.frustumCulled = false
  })
  root.add(office)

  const cabinBuilt = def.id === "md11" ? buildFedexCargo(def, seat) : buildPassengerCabin(def, seat)
  const cabin = cabinBuilt.group
  cabin.visible = !useReal
  cabin.traverse((node) => {
    if (node.isMesh) node.frustumCulled = false
  })
  root.add(cabin)

  if (!useReal && def.spoilers && def.profile === "fighter") {
    const hinge = new THREE.Group()
    hinge.position.set(0, def.radius * 0.72, -def.length * 0.18)
    hinge.userData.group = "spoilers"
    const panel = new THREE.Mesh(new THREE.BoxGeometry(def.radius * 0.9, 0.05, def.length * 0.07), mats.accent)
    panel.position.z = -def.length * 0.035
    hinge.add(panel)
    root.add(hinge)
    parts.push(makePart("spoilers", (t) => {
      hinge.rotation.x = -0.95 * t
    }, { lambda: 6 }))
  }

  const bulbs = []
  const spots = []
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xff2d2d, emissive: 0xff1d1d, emissiveIntensity: 0.2 })
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.06, def.radius * 0.06), 8, 8), beaconMat)
  if (useReal) {
    // Sit the beacon on the fin tip (top-aft). Using full height at mid-fuselage
    // left it floating far above the cabin roof.
    real.root.updateMatrixWorld(true)
    const airBox = new THREE.Box3().setFromObject(real.root)
    const finZ = THREE.MathUtils.lerp(airBox.min.z, airBox.max.z, 0.08)
    beacon.position.set(0, airBox.max.y + 0.06, finZ)
    skin.add(beacon)
    const wingY = Math.min(def.radius * 0.4, airBox.max.y * 0.25)
    const spot = new THREE.SpotLight(0xfff3cf, 0, Math.max(40, def.length * 3), 0.55, 0.45, 1)
    spot.position.set(0, wingY, def.length * 0.42)
    spot.target.position.set(0, -2, def.length * 0.42 + 30)
    spot.castShadow = false
    root.add(spot, spot.target)
    spots.push(spot)
  } else {
    for (const side of [-1, 1]) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(0.08, Math.min(0.28, def.radius * 0.08)), 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfff4d2, emissive: 0xfff1c4, emissiveIntensity: 0 })
      )
      bulb.position.set(side * Math.min(def.wing.span * 0.18, def.radius * 1.4), def.wing.y - 0.05, def.wing.z + def.wing.root * 0.2)
      bulb.userData.group = "lights"
      root.add(bulb)
      bulbs.push(bulb)
    }
    const spot = new THREE.SpotLight(0xfff3cf, 0, Math.max(40, def.length * 3), 0.55, 0.45, 1)
    spot.position.set(0, -def.radius * 0.2, def.length * 0.35)
    spot.target.position.set(0, -2, def.length * 0.35 + 30)
    spot.castShadow = false
    root.add(spot, spot.target)
    spots.push(spot)

    beacon.position.set(0, def.radius + 0.08, -def.length * 0.05)
    skin.add(beacon)

    const navSize = Math.max(0.07, Math.min(0.3, def.radius * 0.07))
    const tipX = def.wing.span / 2
    const leftNav = new THREE.Mesh(
      new THREE.SphereGeometry(navSize, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 2 })
    )
    leftNav.position.set(-tipX, def.wing.y, def.wing.z)
    const rightNav = new THREE.Mesh(
      new THREE.SphereGeometry(navSize, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x39e06d, emissive: 0x20c85a, emissiveIntensity: 2 })
    )
    rightNav.position.set(tipX, def.wing.y, def.wing.z)
    root.add(leftNav, rightNav)
  }

  // Engine-fire FX at each nacelle / prop (procedural + real GLB layouts).
  for (const engine of def.engines || []) {
    const r = Math.max(0.18, engine.r || def.radius * 0.35)
    const fx = makeEngineFire(r)
    const aft = engine.kind === "jet"
      ? (engine.buried ? r * 2.8 : def.id === "b747" ? r * 2.5 : r * 2.05)
      : r * 0.5
    fx.group.position.set(engine.x, engine.y + r * 0.15, engine.z - aft)
    root.add(fx.group)
    engineFires.push(fx)
  }

  let fedexBrand = null
  if (!useReal && (def.brand === "fedex" || def.lockedLivery === "fedex" || def.id === "md11")) {
    fedexBrand = addFedexMd11Brand(root, def, mats)
  }

  const api = {
    def,
    root,
    skin,
    mats,
    fedexBrand,
    parts,
    gearDoors,
    wheels,
    props,
    jets,
    engineFires,
    ailerons,
    elevators,
    rudder,
    beacon,
    bulbs,
    spots,
    warnLights,
    seat,
    cockpit,
    cabin,
    cabinView: cabinBuilt.view,
    cabinAnim: cabinBuilt.animate,
    useReal,
    // Real GLB + kit: tire bottoms set fittedGearHeight; gear-up sits on airframe
    // (engines/belly near y≈0 after settle), not on the belly's mesh Y coordinate.
    modelClearance: bakedGear
      ? (real.restClearance ?? 0.04)
      : fittedGearHeight,
    modelBellyClearance: bakedGear
      ? (real.bellyClearance ?? Math.max(0.45, def.radius * 0.55))
      : usedGearKit
        ? Math.max(0.4, real.restClearance ?? 0.04, def.radius * 0.2)
        : useReal
          ? Math.max(fittedGearHeight, def.radius * 0.35)
          : def.radius * 0.98,
    gearT: 1,
    flapT: 0,
    doorT: 0,
    spoilerT: 0,
    cargoT: 0,
    noseT: 0,
    controls: { gear: 1, flapStep: 0, spoilers: 0, doors: 0, cargo: 0, nose: 0, lights: 0 },
    setCockpit(on) {
      // Show the flight deck and cabin; hide only the near fuselage shell that
      // would plug the windshield. Keep wings / engines / gear so you still
      // read the plane against the outside world.
      office.visible = on || !useReal
      cabin.visible = office.visible
      skin.visible = !on
      for (const child of root.children) {
        if (child === office || child === skin || child === cabin) continue
        if (child.userData?.engineFire) continue
        if (child.isLight) {
          child.visible = true
          continue
        }
        // Keep external bits (wings, gear, engines) visible in cockpit cam.
        child.visible = true
      }
      for (const prop of props) {
        if (prop.spin) prop.spin.visible = true
        if (prop.disc) prop.disc.visible = true
      }
      for (const jet of jets) {
        if (jet.flame) jet.flame.visible = true
      }
      if (!on) {
        skin.visible = true
        for (const child of root.children) {
          if (child === office || child === cabin) continue
          if (child.userData?.engineFire) continue
          child.visible = true
        }
        office.visible = !useReal
        cabin.visible = !useReal
        for (const part of parts) part.apply(part.t)
      }
    },
    setLights(on) {
      for (const bulb of bulbs) bulb.material.emissiveIntensity = on ? 4 : 0
      for (const lamp of spots) lamp.intensity = on ? 8 : 0
    },
  }
  root.traverse((node) => {
    if (node.userData.group) node.userData.craft = api
  })
  applyDemiAirline(api)
  return api
}

function groupValue(craft, group, fallback) {
  const items = craft.parts.filter((part) => part.group === group)
  if (!items.length) return fallback
  return items.reduce((sum, part) => sum + part.t, 0) / items.length
}

export function updateAircraft(craft, dt, input) {
  for (const part of craft.parts) {
    const next = input.targets[part.group] ?? 0
    if (part.dest !== next) {
      part.dest = next
      part.wait = part.delay || 0
    }
    if (part.wait > 0) part.wait -= dt
    else part.t = THREE.MathUtils.damp(part.t, part.dest, part.lambda, dt)
    part.apply(part.t)
  }
  craft.gearT = groupValue(craft, "gear", 1)
  craft.flapT = groupValue(craft, "flaps", 0)
  craft.doorT = groupValue(craft, "doors", 0)
  craft.spoilerT = groupValue(craft, "spoilers", 0)
  craft.cargoT = groupValue(craft, "cargo", 0)
  craft.noseT = groupValue(craft, "nose", 0)
  for (const door of craft.gearDoors) {
    door.obj.rotation[door.axis] = door.swing * craft.gearT
  }
  const rpm = input.throttle * 95 + Math.min(40, input.speed * 0.15)
  for (const prop of craft.props) {
    prop.spin.rotation.z += rpm * dt
    prop.disc.material.opacity = Math.min(0.45, rpm / 160)
  }
  const fireMask = input.engineFire || []
  for (let i = 0; i < craft.jets.length; i += 1) {
    const jet = craft.jets[i]
    const engKey = jet.engIndex ?? i
    const burning = !!fireMask[engKey]
    if (burning) {
      jet.mat.color.setHex(0xff2200)
      jet.mat.opacity = 0.95
      const pulse = 1.6 + 0.55 * Math.sin(performance.now() * 0.028 + i)
      jet.flame.scale.set(pulse, pulse, 2.8 + 1.2 * Math.sin(performance.now() * 0.04 + i))
      jet.light.intensity = 5.5 + 2.5 * Math.sin(performance.now() * 0.035 + i)
    } else {
      jet.mat.color.setHex(0xff6a00)
      jet.mat.opacity = 0.25 + input.throttle * 0.7
      const scale = 0.45 + input.throttle * 1.8
      jet.flame.scale.set(scale, scale, 0.4 + input.throttle * 2)
      jet.light.intensity = input.throttle * 4
    }
  }
  for (let i = 0; i < (craft.engineFires || []).length; i += 1) {
    const fx = craft.engineFires[i]
    const on = !!fireMask[i]
    fx.group.visible = on
    if (!on) {
      fx.light.intensity = 0
      continue
    }
    const t = performance.now() * 0.022
    for (let j = 0; j < fx.layers.length; j += 1) {
      const layer = fx.layers[j]
      const phase = t * (2.1 + j * 0.55) + i * 1.9 + j * 0.7
      const flicker = 0.72 + 0.38 * Math.sin(phase)
      const lengthen = 0.88 + 0.42 * Math.sin(t * (1.7 + j * 0.35) + j)
      if (layer.kind === "smoke") {
        const swell = 0.95 + 0.55 * Math.sin(t * 1.15 + j)
        layer.mesh.scale.set(swell, swell * (0.9 + 0.3 * flicker), swell * lengthen)
        layer.mesh.position.x = layer.baseX + Math.sin(t * 0.9 + j) * 0.06
        layer.mesh.position.y = layer.baseY + Math.sin(t * 1.4 + j) * 0.12 * layer.lift
        layer.mesh.position.z = layer.baseZ - (0.05 + 0.12 * Math.sin(t * 1.1 + j))
      } else {
        // Cone local Y is the length axis (faces aft after rotX), so stretch Y for plume length.
        const width = flicker * (layer.kind === "lick" ? 0.95 : 1)
        layer.mesh.scale.set(width, lengthen * (layer.kind === "up" ? 1.05 : 1.15), width)
        layer.mesh.position.x = layer.baseX + Math.sin(t * 2.6 + j) * 0.03
        layer.mesh.position.y = layer.baseY + Math.sin(t * 3.1 + j + i) * 0.05 * (layer.lift || 0.1)
        layer.mesh.position.z = layer.baseZ - Math.sin(t * 2.2 + j) * 0.04
      }
      layer.mat.opacity = (layer.mat.userData.baseOp || 0.7) * (0.62 + 0.48 * flicker)
    }
    fx.light.intensity = 5 + 3.5 * Math.sin(t * 3.6 + i)
  }
  const blink = Math.sin(performance.now() * 0.012) > 0.15
  craft.beacon.material.emissiveIntensity = blink ? 3.2 : 0.04
  const pedal = input.stick.yaw + (input.grounded ? input.stick.roll : 0)
  craft.rudder.rotation.y = THREE.MathUtils.clamp(pedal, -1, 1) * 0.4
  for (const elevator of craft.elevators) elevator.rotation.x = -input.stick.pitch * 0.4
  for (const aileron of craft.ailerons) aileron.hinge.rotation.x = -aileron.side * input.stick.roll * 0.45
  if (input.grounded) {
    for (const wheel of craft.wheels) wheel.spin.rotation.x -= (input.speed * dt) / wheel.radius
  }
  craft.setLights(input.lights > 0.5)
  if (craft.cabin?.visible && craft.cabinAnim) craft.cabinAnim(performance.now())
  if (craft.warnLights) {
    const active = input.warnings || []
    const map = ["stall", "bank", "overspeed", "windshear", "gear", "door"]
    for (let i = 0; i < craft.warnLights.length; i += 1) {
      const key = map[i]
      const lit = key ? active.includes(key) : false
      const blink = lit && Math.sin(performance.now() * 0.025 + i) > 0
      craft.warnLights[i].material.emissiveIntensity = lit ? (blink ? 2.8 : 0.55) : 0.05
    }
  }
  const pit = craft.cockpit
  if (pit) {
    if (pit.yoke) {
      pit.yoke.rotation.z = -input.stick.roll * 0.45
      pit.yoke.rotation.x = -input.stick.pitch * 0.35
    }
    if (pit.stick) {
      pit.stick.rotation.z = -input.stick.roll * 0.4
      pit.stick.rotation.x = -input.stick.pitch * 0.45
    }
    const thrZ = craft.seat.z + 0.05 + input.throttle * 0.22
    if (pit.throttleLevers?.length) {
      for (const lever of pit.throttleLevers) lever.position.z = thrZ
    } else if (pit.throttleLever) {
      pit.throttleLever.position.z = thrZ
      if (pit.throttleLever2) pit.throttleLever2.position.z = thrZ
    }
    if (pit.flapLever) {
      pit.flapLever.rotation.x = -craft.flapT * 0.7
    }
    if (pit.speedBrake) {
      pit.speedBrake.rotation.x = -craft.spoilerT * 0.9
    }
    if (pit.pfd && input.instruments) {
      drawPfd(pit.pfd, input.instruments)
      drawNd(pit.nd, input.instruments)
      if (pit.eicas) drawEicas(pit.eicas, input.instruments)
    }
  }
}

export function disposeCraft(craft) {
  const geometries = new Set()
  const materials = new Set()
  const textures = new Set()
  craft.root.traverse((node) => {
    if (node.geometry && !geometries.has(node.geometry)) {
      geometries.add(node.geometry)
      node.geometry.dispose()
    }
    const list = node.material ? [].concat(node.material) : []
    for (const material of list) {
      if (!material || materials.has(material)) continue
      materials.add(material)
      for (const key of ["map", "alphaMap", "emissiveMap"]) {
        const texture = material[key]
        if (texture && texture.isTexture && !texture.userData.shared && !textures.has(texture)) {
          textures.add(texture)
          texture.dispose()
        }
      }
      material.dispose()
    }
  })
}
