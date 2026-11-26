/** Fifty more phone and iPad apps and games. Each one opens and can be used. */

export const extraApps = [
  { id: "cloudrun", name: "Cloud Run", tint: "#4cc9f0" },
  { id: "landing", name: "Landing", tint: "#2d6a4f" },
  { id: "paper", name: "Paper Plane", tint: "#90e0ef" },
  { id: "fuelrun", name: "Fuel Run", tint: "#f4d35e" },
  { id: "takeoff", name: "Takeoff", tint: "#ef7d00" },
  { id: "jetlanes", name: "Jet Dodge", tint: "#1d3557" },
  { id: "cargo", name: "Cargo Drop", tint: "#bc6c25" },
  { id: "hoops", name: "Hoops", tint: "#ffb703" },
  { id: "timer", name: "Timer", tint: "#c44536" },
  { id: "stopwatch", name: "Stopwatch", tint: "#9b2226" },
  { id: "calendar", name: "Calendar", tint: "#1d4e89" },
  { id: "world", name: "World Clock", tint: "#1b4332" },
  { id: "flashlight", name: "Flashlight", tint: "#f4d35e" },
  { id: "dice", name: "Dice", tint: "#6d597a" },
  { id: "coin", name: "Coin", tint: "#bc6c25" },
  { id: "convert", name: "Convert", tint: "#457b9d" },
  { id: "tip", name: "Tip Split", tint: "#2a9d8f" },
  { id: "checklist", name: "Checklist", tint: "#588157" },
  { id: "shop", name: "Shopping", tint: "#e76f51" },
  { id: "contacts", name: "Contacts", tint: "#3d5a80" },
  { id: "piano", name: "Piano", tint: "#22223b" },
  { id: "paint", name: "Paint", tint: "#e63946" },
  { id: "morse", name: "Morse", tint: "#495057" },
  { id: "password", name: "Passwords", tint: "#343a40" },
  { id: "colors", name: "Colors", tint: "#9b5de5" },
  { id: "breathe", name: "Breathe", tint: "#48cae4" },
  { id: "jokes", name: "Jokes", tint: "#f4a261" },
  { id: "riddles", name: "Riddles", tint: "#e9c46a" },
  { id: "facts", name: "Facts", tint: "#2a9d8f" },
  { id: "glossary", name: "Flight Words", tint: "#1d3557" },
  { id: "fortune", name: "Fortune", tint: "#7b2cbf" },
  { id: "radio", name: "Radio", tint: "#d00000" },
  { id: "level", name: "Level", tint: "#4895ef" },
  { id: "react", name: "Reaction", tint: "#e63946" },
  { id: "higher", name: "Higher Lower", tint: "#f77f00" },
  { id: "rps", name: "Rock Paper", tint: "#6a4c93" },
  { id: "hangman", name: "Hangman", tint: "#3a5a40" },
  { id: "guess", name: "Guess It", tint: "#0077b6" },
  { id: "mathquiz", name: "Math Quiz", tint: "#9b2226" },
  { id: "simon", name: "Simon", tint: "#52b788" },
  { id: "whack", name: "Whack", tint: "#bc4749" },
  { id: "pong", name: "Pong", tint: "#212529" },
  { id: "breakout", name: "Breakout", tint: "#fb8500" },
  { id: "lights", name: "Lights Out", tint: "#ffb703" },
  { id: "slide", name: "Slide", tint: "#219ebc" },
  { id: "connect4", name: "Connect 4", tint: "#003049" },
  { id: "blackjack", name: "Blackjack", tint: "#1b4332" },
  { id: "slots", name: "Slots", tint: "#9d0208" },
  { id: "aim", name: "Aim", tint: "#d62828" },
  { id: "dodge", name: "Dodge", tint: "#540b0e" },
  { id: "scramble", name: "Scramble", tint: "#6f1d1b" },
  { id: "trivia", name: "Trivia", tint: "#1d3557" },
  { id: "stacker", name: "Stacker", tint: "#e85d04" },
  { id: "catcher", name: "Catch", tint: "#2d6a4f" },
  { id: "dots", name: "Dots", tint: "#7b2cbf" },
  { id: "mines", name: "Mines", tint: "#6c757d" },
  { id: "typing", name: "Typing", tint: "#495057" },
  { id: "balloons", name: "Balloons", tint: "#c9184a" },
]

const mounts = {
  cloudrun: mountCloudRun,
  landing: mountLanding,
  paper: mountPaper,
  fuelrun: mountFuelRun,
  takeoff: mountTakeoff,
  jetlanes: mountJetLanes,
  cargo: mountCargo,
  hoops: mountHoops,
  timer: mountTimer,
  stopwatch: mountStopwatch,
  calendar: mountCalendar,
  world: mountWorld,
  flashlight: mountFlashlight,
  dice: mountDice,
  coin: mountCoin,
  convert: mountConvert,
  tip: mountTip,
  checklist: mountList,
  shop: mountList,
  contacts: mountList,
  piano: mountPiano,
  paint: mountPaint,
  morse: mountMorse,
  password: mountPassword,
  colors: mountColors,
  breathe: mountBreathe,
  jokes: mountPicker,
  riddles: mountPicker,
  facts: mountPicker,
  glossary: mountGlossary,
  fortune: mountPicker,
  radio: mountRadio,
  level: mountLevel,
  react: mountReaction,
  higher: mountHigher,
  rps: mountRps,
  hangman: mountHangman,
  guess: mountGuess,
  mathquiz: mountMath,
  simon: mountSimon,
  whack: mountWhack,
  pong: mountPong,
  breakout: mountBreakout,
  lights: mountLights,
  slide: mountSlide,
  connect4: mountConnect,
  blackjack: mountBlackjack,
  slots: mountSlots,
  aim: mountAim,
  dodge: mountDodge,
  scramble: mountScramble,
  trivia: mountTrivia,
  stacker: mountStacker,
  catcher: mountCatch,
  dots: mountDots,
  mines: mountMines,
  typing: mountTyping,
  balloons: mountBalloons,
}

export function mountExtra(id, host) {
  const mount = mounts[id]
  if (!mount) return undefined
  return mount(host, id) ?? null
}

function line(host, text, className = "pocket-score") {
  const el = document.createElement("p")
  el.className = className
  el.textContent = text
  host.appendChild(el)
  return el
}

function press(host, label, onClick) {
  const button = document.createElement("button")
  button.type = "button"
  button.textContent = label
  button.addEventListener("click", onClick)
  host.appendChild(button)
  return button
}

function tone(freq, ms = 140) {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return
  const ctx = tone.ctx || (tone.ctx = new Ctx())
  if (ctx.state === "suspended") ctx.resume()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.frequency.value = freq
  gain.gain.value = 0.05
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + ms / 1000)
}

function mountTimer(host) {
  let left = 60
  let timer = 0
  const read = line(host, "1:00", "pocket-big")
  const paint = () => {
    const m = Math.floor(left / 60)
    const s = String(left % 60).padStart(2, "0")
    read.textContent = left <= 0 ? "Done" : `${m}:${s}`
  }
  press(host, "Start 1 min", () => {
    window.clearInterval(timer)
    left = 60
    paint()
    timer = window.setInterval(() => {
      left -= 1
      paint()
      if (left <= 0) {
        window.clearInterval(timer)
        tone(880, 400)
      }
    }, 1000)
  })
  press(host, "Stop", () => window.clearInterval(timer))
  return () => window.clearInterval(timer)
}

function mountStopwatch(host) {
  let t0 = 0
  let acc = 0
  let timer = 0
  const read = line(host, "0.0", "pocket-big")
  const paint = () => {
    const ms = acc + (t0 ? performance.now() - t0 : 0)
    read.textContent = (ms / 1000).toFixed(1)
  }
  press(host, "Start", () => {
    if (t0) return
    t0 = performance.now()
    timer = window.setInterval(paint, 100)
  })
  press(host, "Stop", () => {
    if (!t0) return
    acc += performance.now() - t0
    t0 = 0
    window.clearInterval(timer)
    paint()
  })
  press(host, "Reset", () => {
    acc = 0
    t0 = 0
    window.clearInterval(timer)
    paint()
  })
  return () => window.clearInterval(timer)
}

function mountCalendar(host) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const first = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  line(host, now.toLocaleString(undefined, { month: "long", year: "numeric" }), "pocket-app-title")
  const grid = document.createElement("div")
  grid.className = "pocket-cal"
  for (let i = 0; i < first; i += 1) grid.appendChild(document.createElement("span"))
  for (let day = 1; day <= days; day += 1) {
    const cell = document.createElement("span")
    cell.textContent = String(day)
    if (day === now.getDate()) cell.className = "today"
    grid.appendChild(cell)
  }
  host.appendChild(grid)
  return null
}

function mountWorld(host) {
  const zones = ["America/New_York", "Europe/London", "Africa/Lagos", "Asia/Tokyo", "Australia/Sydney"]
  const rows = zones.map((zone) => {
    const row = line(host, zone)
    row.dataset.zone = zone
    return row
  })
  const paint = () => {
    for (const row of rows) {
      const time = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        timeZone: row.dataset.zone,
      }).format(new Date())
      row.textContent = `${row.dataset.zone.split("/")[1].replace("_", " ")}  ${time}`
    }
  }
  paint()
  const timer = window.setInterval(paint, 1000)
  return () => window.clearInterval(timer)
}

function mountFlashlight(host) {
  let on = false
  const read = line(host, "Off", "pocket-big")
  press(host, "Toggle", () => {
    on = !on
    read.textContent = on ? "On" : "Off"
    host.style.background = on ? "#fff8dc" : ""
    host.style.color = on ? "#1b2430" : ""
  })
  return () => { host.style.background = ""; host.style.color = "" }
}

function mountDice(host) {
  const read = line(host, "–", "pocket-big")
  press(host, "Roll", () => {
    const a = 1 + Math.floor(Math.random() * 6)
    const b = 1 + Math.floor(Math.random() * 6)
    read.textContent = `${a}  ${b}`
  })
  return null
}

function mountCoin(host) {
  const read = line(host, "Flip", "pocket-big")
  press(host, "Flip", () => { read.textContent = Math.random() < 0.5 ? "Heads" : "Tails" })
  return null
}

function mountConvert(host) {
  const input = document.createElement("input")
  input.type = "number"
  input.value = "100"
  input.className = "pocket-field"
  const out = line(host, "")
  const paint = () => {
    const n = Number(input.value)
    if (!Number.isFinite(n)) { out.textContent = "Type a number"; return }
    out.textContent = `${n} km/h = ${Math.round(n * 0.621)} mph · ${n} m = ${Math.round(n * 3.281)} ft`
  }
  input.addEventListener("input", paint)
  host.appendChild(input)
  paint()
  return null
}

function mountTip(host) {
  const bill = document.createElement("input")
  bill.type = "number"
  bill.value = "40"
  bill.className = "pocket-field"
  const people = document.createElement("input")
  people.type = "number"
  people.value = "2"
  people.className = "pocket-field"
  const out = line(host, "")
  const paint = () => {
    const total = Number(bill.value)
    const count = Math.max(1, Number(people.value) || 1)
    if (!Number.isFinite(total)) return
    const tip = total * 0.18
    out.textContent = `18% tip ${tip.toFixed(2)} · each ${((total + tip) / count).toFixed(2)}`
  }
  bill.addEventListener("input", paint)
  people.addEventListener("input", paint)
  host.append(bill, people)
  paint()
  return null
}

function mountList(host, id) {
  const key = `tfs-pocket-${id}`
  let items = []
  try { items = JSON.parse(localStorage.getItem(key) || "[]") } catch { items = [] }
  const list = document.createElement("div")
  const form = document.createElement("form")
  form.className = "pocket-msg-form"
  form.innerHTML = `<input maxlength="40" placeholder="Add" /><button type="submit">Add</button>`
  const paint = () => {
    list.replaceChildren()
    items.forEach((item, index) => {
      const row = document.createElement("button")
      row.type = "button"
      row.textContent = item.done ? `✓ ${item.text}` : item.text
      row.addEventListener("click", () => {
        items[index].done = !items[index].done
        save()
      })
      list.appendChild(row)
    })
  }
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(items)) } catch { /* ignore */ }
    paint()
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const input = form.querySelector("input")
    const text = input.value.trim()
    if (!text) return
    items.push({ text, done: false })
    input.value = ""
    save()
  })
  host.append(list, form)
  paint()
  return null
}

function mountPiano(host) {
  const notes = [262, 294, 330, 349, 392, 440, 494, 523]
  const names = ["C", "D", "E", "F", "G", "A", "B", "C"]
  const row = document.createElement("div")
  row.className = "pocket-pad"
  notes.forEach((freq, index) => {
    press(row, names[index], () => tone(freq, 220))
  })
  host.appendChild(row)
  return null
}

function mountPaint(host) {
  const canvas = document.createElement("canvas")
  canvas.width = 320
  canvas.height = 280
  canvas.className = "pocket-sky"
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "#fffdf8"
  ctx.fillRect(0, 0, 320, 280)
  let drawing = false
  const pos = (event) => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    }
  }
  canvas.addEventListener("pointerdown", (event) => {
    drawing = true
    const p = pos(event)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  })
  canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return
    const p = pos(event)
    ctx.lineWidth = 4
    ctx.lineCap = "round"
    ctx.strokeStyle = "#1d3557"
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  })
  canvas.addEventListener("pointerup", () => { drawing = false })
  canvas.addEventListener("pointerleave", () => { drawing = false })
  host.appendChild(canvas)
  press(host, "Clear", () => { ctx.fillStyle = "#fffdf8"; ctx.fillRect(0, 0, 320, 280) })
  return null
}

function mountMorse(host) {
  const alphabet = { a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--.." }
  const input = document.createElement("input")
  input.className = "pocket-field"
  input.maxLength = 24
  input.placeholder = "Type a word"
  const out = line(host, "")
  input.addEventListener("input", () => {
    out.textContent = [...input.value.toLowerCase()].map((ch) => alphabet[ch] || (ch === " " ? "/" : "")).join(" ")
  })
  host.append(input, out)
  return null
}

function mountPassword(host) {
  const read = line(host, "", "pocket-big")
  const make = () => {
    const chars = "abcdefghjkmnpqrstuvwxyz23456789"
    let word = ""
    for (let i = 0; i < 8; i += 1) word += chars[Math.floor(Math.random() * chars.length)]
    read.textContent = word
  }
  press(host, "New password", make)
  make()
  return null
}

function mountColors(host) {
  const chip = document.createElement("div")
  chip.className = "pocket-chip"
  const sliders = ["r", "g", "b"].map(() => {
    const input = document.createElement("input")
    input.type = "range"
    input.min = "0"
    input.max = "255"
    input.value = "120"
    host.appendChild(input)
    return input
  })
  const paint = () => {
    const color = `rgb(${sliders.map((slider) => slider.value).join(",")})`
    chip.style.background = color
  }
  sliders.forEach((slider) => slider.addEventListener("input", paint))
  host.appendChild(chip)
  paint()
  return null
}

function mountBreathe(host) {
  const read = line(host, "Ready", "pocket-big")
  let timer = 0
  press(host, "Start", () => {
    window.clearInterval(timer)
    const steps = ["Breathe in", "Hold", "Breathe out", "Hold"]
    let i = 0
    read.textContent = steps[0]
    timer = window.setInterval(() => {
      i = (i + 1) % steps.length
      read.textContent = steps[i]
    }, 4000)
  })
  return () => window.clearInterval(timer)
}

const packs = {
  jokes: [
    "Why did the plane sit on the clock? It wanted to be on time.",
    "What do clouds wear? Thunderwear.",
    "The runway said, I am plane tired.",
  ],
  riddles: [
    "What has wings and never flies at night in this house? Your plane, until you spawn it.",
    "I have keys but no locks. A piano.",
    "The more you take, the more you leave behind. Footsteps.",
  ],
  facts: [
    "A 737 is about 40 meters long.",
    "Runway numbers are the heading with the last digit dropped.",
    "Blue on a chart usually means water.",
  ],
  fortune: [
    "A clear sky is coming.",
    "Look west. Your house is that way.",
    "Today is a good day to land softly.",
  ],
}

function mountPicker(host, id) {
  const list = packs[id] || packs.facts
  const read = line(host, list[0])
  let i = 0
  press(host, "Another", () => {
    i = (i + 1) % list.length
    read.textContent = list[i]
  })
  return null
}

function mountGlossary(host) {
  const words = [
    ["Flaps", "Surfaces that add lift for takeoff and landing."],
    ["Rudder", "The upright fin control that yaws the nose."],
    ["Gear", "The wheels. Put them down before you land."],
    ["Throttle", "How much power the engines make."],
  ]
  for (const [word, meaning] of words) line(host, `${word}: ${meaning}`)
  return null
}

function mountRadio(host) {
  const read = line(host, "Off")
  let timer = 0
  const stop = () => { window.clearInterval(timer); timer = 0; read.textContent = "Off" }
  ;[220, 330, 440].forEach((freq, index) => {
    press(host, `Station ${index + 1}`, () => {
      stop()
      read.textContent = `Station ${index + 1}`
      timer = window.setInterval(() => tone(freq, 180), 700)
    })
  })
  press(host, "Off", stop)
  return stop
}

function mountLevel(host) {
  const bubble = document.createElement("div")
  bubble.className = "pocket-level"
  const dot = document.createElement("i")
  bubble.appendChild(dot)
  host.appendChild(bubble)
  let x = 50
  let y = 50
  const place = () => { dot.style.left = `${x}%`; dot.style.top = `${y}%` }
  const row = document.createElement("div")
  row.className = "pocket-pad"
  press(row, "Left", () => { x = Math.max(8, x - 8); place() })
  press(row, "Right", () => { x = Math.min(92, x + 8); place() })
  press(row, "Up", () => { y = Math.max(8, y - 8); place() })
  press(row, "Down", () => { y = Math.min(92, y + 8); place() })
  host.appendChild(row)
  const onTilt = (event) => {
    if (event.gamma == null) return
    x = Math.max(8, Math.min(92, 50 + event.gamma))
    y = Math.max(8, Math.min(92, 50 + event.beta / 2))
    place()
  }
  window.addEventListener("deviceorientation", onTilt)
  place()
  line(host, "Center the dot. Tilt the device, or use the buttons.")
  return () => window.removeEventListener("deviceorientation", onTilt)
}

function mountReaction(host) {
  const read = line(host, "Wait for green", "pocket-big")
  let ready = 0
  let armed = false
  press(host, "Tap", () => {
    if (!armed) {
      read.textContent = "Too soon"
      return
    }
    if (!ready) {
      read.textContent = "Wait"
      return
    }
    read.textContent = `${Date.now() - ready} ms`
    armed = false
    ready = 0
  })
  const wait = window.setTimeout(() => {
    armed = true
    ready = Date.now()
    read.textContent = "NOW"
    read.style.color = "#2a9d8f"
  }, 800 + Math.random() * 1600)
  return () => window.clearTimeout(wait)
}

function mountHigher(host) {
  let card = 1 + Math.floor(Math.random() * 13)
  let score = 0
  const read = line(host, `Card ${card}`, "pocket-big")
  const status = line(host, "Higher or lower?")
  const play = (higher) => {
    const next = 1 + Math.floor(Math.random() * 13)
    const ok = higher ? next >= card : next <= card
    score = ok ? score + 1 : 0
    card = next
    read.textContent = `Card ${card}`
    status.textContent = ok ? `Yes · streak ${score}` : "Nope · streak 0"
  }
  const row = document.createElement("div")
  row.className = "pocket-pad"
  press(row, "Higher", () => play(true))
  press(row, "Lower", () => play(false))
  host.appendChild(row)
  return null
}

function mountRps(host) {
  const read = line(host, "Pick one")
  const beats = { Rock: "Scissors", Paper: "Rock", Scissors: "Paper" }
  const row = document.createElement("div")
  row.className = "pocket-pad"
  for (const hand of ["Rock", "Paper", "Scissors"]) {
    press(row, hand, () => {
      const theirs = ["Rock", "Paper", "Scissors"][Math.floor(Math.random() * 3)]
      const result = hand === theirs ? "Tie" : beats[hand] === theirs ? "You win" : "You lose"
      read.textContent = `${hand} vs ${theirs} · ${result}`
    })
  }
  host.appendChild(row)
  return null
}

function mountHangman(host) {
  const words = ["runway", "bacon", "hangar", "throttle", "cockpit", "island"]
  const word = words[Math.floor(Math.random() * words.length)]
  const guessed = new Set()
  let misses = 0
  const read = line(host, "", "pocket-big")
  const status = line(host, "6 misses left")
  const keys = document.createElement("div")
  keys.className = "pocket-pad"
  const paint = () => {
    read.textContent = [...word].map((ch) => guessed.has(ch) ? ch : "_").join(" ")
    status.textContent = [...word].every((ch) => guessed.has(ch)) ? "You got it" : `${6 - misses} misses left`
  }
  for (const ch of "abcdefghijklmnopqrstuvwxyz") {
    press(keys, ch, () => {
      if (guessed.has(ch) || misses >= 6) return
      guessed.add(ch)
      if (!word.includes(ch)) misses += 1
      if (misses >= 6) status.textContent = `The word was ${word}`
      paint()
    })
  }
  host.appendChild(keys)
  paint()
  return null
}

function mountGuess(host) {
  const secret = 1 + Math.floor(Math.random() * 50)
  const input = document.createElement("input")
  input.type = "number"
  input.className = "pocket-field"
  const status = line(host, "1 to 50")
  host.appendChild(input)
  press(host, "Guess", () => {
    const n = Number(input.value)
    if (!Number.isFinite(n)) return
    status.textContent = n === secret ? "Yes!" : n < secret ? "Higher" : "Lower"
  })
  return null
}

function mountMath(host) {
  let a = 2
  let b = 2
  let score = 0
  const read = line(host, "", "pocket-big")
  const status = line(host, "Streak 0")
  const input = document.createElement("input")
  input.type = "number"
  input.className = "pocket-field"
  const next = () => {
    a = 1 + Math.floor(Math.random() * 9)
    b = 1 + Math.floor(Math.random() * 9)
    read.textContent = `${a} × ${b}`
    input.value = ""
  }
  host.appendChild(input)
  press(host, "Check", () => {
    if (Number(input.value) === a * b) score += 1
    else score = 0
    status.textContent = `Streak ${score}`
    next()
  })
  next()
  return null
}

function mountSimon(host) {
  const colors = ["#e63946", "#2a9d8f", "#e9c46a", "#1d4e89"]
  let sequence = []
  let step = 0
  const status = line(host, "Watch")
  const row = document.createElement("div")
  row.className = "pocket-pad"
  const buttons = colors.map((color) => {
    const button = press(row, " ")
    button.style.background = color
    return button
  })
  host.appendChild(row)
  const flash = async (index) => {
    buttons[index].style.filter = "brightness(1.8)"
    tone(300 + index * 80, 180)
    await new Promise((resolve) => window.setTimeout(resolve, 220))
    buttons[index].style.filter = ""
    await new Promise((resolve) => window.setTimeout(resolve, 120))
  }
  const play = async () => {
    step = 0
    status.textContent = "Watch"
    for (const index of sequence) await flash(index)
    status.textContent = "Your turn"
  }
  buttons.forEach((button, index) => {
    button.addEventListener("click", async () => {
      if (status.textContent !== "Your turn") return
      await flash(index)
      if (sequence[step] !== index) {
        status.textContent = `Score ${sequence.length - 1}. Tap Start.`
        sequence = []
        return
      }
      step += 1
      if (step >= sequence.length) {
        sequence.push(Math.floor(Math.random() * 4))
        window.setTimeout(play, 400)
      }
    })
  })
  press(host, "Start", () => {
    sequence = [Math.floor(Math.random() * 4)]
    play()
  })
  return null
}

function mountWhack(host) {
  let score = 0
  let hole = 0
  const status = line(host, "Score 0")
  const row = document.createElement("div")
  row.className = "pocket-pad"
  const moles = [0, 1, 2, 3].map((index) => {
    const button = press(row, "·")
    button.addEventListener("click", () => {
      if (index !== hole) return
      score += 1
      status.textContent = `Score ${score}`
      hole = Math.floor(Math.random() * 4)
      moles.forEach((mole, i) => { mole.textContent = i === hole ? "▲" : "·" })
    })
    return button
  })
  host.appendChild(row)
  hole = 0
  moles[0].textContent = "▲"
  return null
}

function canvasGame(host, draw) {
  const canvas = document.createElement("canvas")
  canvas.width = 320
  canvas.height = 220
  canvas.className = "pocket-sky"
  host.appendChild(canvas)
  const ctx = canvas.getContext("2d")
  let raf = 0
  const loop = () => {
    draw(ctx, canvas)
    raf = requestAnimationFrame(loop)
  }
  loop()
  return { canvas, stop: () => cancelAnimationFrame(raf) }
}

function mountPong(host) {
  let y = 90
  let ball = { x: 160, y: 110, vx: 3, vy: 2 }
  let score = 0
  const keys = new Set()
  const onKey = (event) => {
    if (event.type === "keyup") keys.delete(event.code)
    else keys.add(event.code)
  }
  window.addEventListener("keydown", onKey)
  window.addEventListener("keyup", onKey)
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (keys.has("ArrowUp")) y -= 4
    if (keys.has("ArrowDown")) y += 4
    y = Math.max(0, Math.min(180, y))
    ball.x += ball.vx
    ball.y += ball.vy
    if (ball.y < 0 || ball.y > 210) ball.vy *= -1
    if (ball.x > 300) ball.vx *= -1
    if (ball.x < 24 && ball.y > y && ball.y < y + 40) {
      ball.vx = Math.abs(ball.vx) + 0.2
      score += 1
    }
    if (ball.x < 0) {
      ball.x = 160
      ball.vx = 3
      score = 0
    }
    ctx.fillStyle = "#102033"
    ctx.fillRect(0, 0, 320, 220)
    ctx.fillStyle = "#f6f1e4"
    ctx.fillRect(8, y, 8, 40)
    ctx.fillRect(ball.x, ball.y, 10, 10)
    ctx.fillText(String(score), 150, 16)
  })
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect()
    y = (event.clientY - rect.top) * (220 / rect.height) - 20
  })
  return () => {
    stop()
    window.removeEventListener("keydown", onKey)
    window.removeEventListener("keyup", onKey)
  }
}

function mountBreakout(host) {
  const bricks = []
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 8; c += 1) bricks.push({ x: 8 + c * 39, y: 20 + r * 16, alive: true })
  }
  let paddle = 130
  const ball = { x: 160, y: 160, vx: 2.4, vy: -2.6 }
  const { canvas, stop } = canvasGame(host, (ctx) => {
    ball.x += ball.vx
    ball.y += ball.vy
    if (ball.x < 0 || ball.x > 310) ball.vx *= -1
    if (ball.y < 0) ball.vy *= -1
    if (ball.y > 200 && ball.x > paddle && ball.x < paddle + 60) ball.vy = -Math.abs(ball.vy)
    if (ball.y > 220) { ball.x = 160; ball.y = 160; ball.vy = -2.6 }
    for (const brick of bricks) {
      if (!brick.alive) continue
      if (ball.x > brick.x && ball.x < brick.x + 36 && ball.y > brick.y && ball.y < brick.y + 12) {
        brick.alive = false
        ball.vy *= -1
      }
    }
    ctx.fillStyle = "#102033"
    ctx.fillRect(0, 0, 320, 220)
    ctx.fillStyle = "#ef7d00"
    for (const brick of bricks) if (brick.alive) ctx.fillRect(brick.x, brick.y, 36, 12)
    ctx.fillStyle = "#f6f1e4"
    ctx.fillRect(paddle, 200, 60, 8)
    ctx.fillRect(ball.x, ball.y, 8, 8)
  })
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect()
    paddle = (event.clientX - rect.left) * (320 / rect.width) - 30
  })
  return stop
}

function mountLights(host) {
  const on = Array.from({ length: 9 }, () => Math.random() < 0.5)
  const grid = document.createElement("div")
  grid.className = "pocket-tic"
  const status = line(host, "Turn them all off")
  const cells = on.map((lit, index) => {
    const button = press(grid, "")
    button.style.background = lit ? "#ffb703" : "#343a40"
    button.addEventListener("click", () => {
      for (const n of [index, index - 3, index + 3, index % 3 ? index - 1 : -1, index % 3 !== 2 ? index + 1 : -1]) {
        if (n >= 0 && n < 9) on[n] = !on[n]
      }
      cells.forEach((cell, i) => { cell.style.background = on[i] ? "#ffb703" : "#343a40" })
      if (on.every((litNow) => !litNow)) status.textContent = "All out"
    })
    return button
  })
  host.appendChild(grid)
  return null
}

function mountSlide(host) {
  let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0]
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
  }
  const grid = document.createElement("div")
  grid.className = "pocket-tic"
  const status = line(host, "Slide the tiles")
  const paint = () => {
    grid.replaceChildren()
    tiles.forEach((tile, index) => {
      press(grid, tile ? String(tile) : "", () => {
        const empty = tiles.indexOf(0)
        const sameRow = Math.floor(index / 3) === Math.floor(empty / 3)
        const beside = Math.abs(index - empty) === 1 && sameRow || Math.abs(index - empty) === 3
        if (!beside) return
        ;[tiles[index], tiles[empty]] = [tiles[empty], tiles[index]]
        paint()
        if (tiles.slice(0, 8).every((n, i) => n === i + 1)) status.textContent = "Solved"
      })
    })
  }
  host.appendChild(grid)
  paint()
  return null
}

function mountConnect(host) {
  const cols = 7
  const rows = 6
  const board = Array.from({ length: cols }, () => [])
  let turn = "R"
  const status = line(host, "You are red")
  const grid = document.createElement("div")
  grid.className = "pocket-connect"
  const paint = () => {
    grid.replaceChildren()
    for (let r = rows - 1; r >= 0; r -= 1) {
      for (let c = 0; c < cols; c += 1) {
        const cell = document.createElement("i")
        cell.className = board[c][r] === "R" ? "red" : board[c][r] === "Y" ? "yellow" : ""
        grid.appendChild(cell)
      }
    }
  }
  const winner = (mark) => {
    const has = (c, r) => board[c]?.[r] === mark
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        const run = (dc, dr) => [0, 1, 2, 3].every((n) => has(c + dc * n, r + dr * n))
        if (run(1, 0) || run(0, 1) || run(1, 1) || run(1, -1)) return true
      }
    }
    return false
  }
  const drop = (mark) => {
    const open = board.map((col, index) => col.length < rows ? index : -1).filter((index) => index >= 0)
    return open[Math.floor(Math.random() * open.length)]
  }
  for (let c = 0; c < cols; c += 1) {
    press(host, String(c + 1), () => {
      if (turn !== "R" || board[c].length >= rows) return
      board[c].push("R")
      if (winner("R")) { status.textContent = "You win"; turn = ""; paint(); return }
      const cpu = drop("Y")
      if (cpu >= 0) board[cpu].push("Y")
      status.textContent = winner("Y") ? "Device wins" : "You are red"
      if (winner("Y")) turn = ""
      paint()
    })
  }
  host.appendChild(grid)
  paint()
  return null
}

function mountBlackjack(host) {
  const deck = () => 1 + Math.floor(Math.random() * 10)
  let you = [deck(), deck()]
  let dealer = [deck(), deck()]
  const read = line(host, "", "pocket-big")
  const status = line(host, "Hit or stand")
  const paint = (done) => {
    const sum = (cards) => cards.reduce((a, b) => a + b, 0)
    read.textContent = `You ${you.join(" ")}`
    status.textContent = done ? `Dealer ${dealer.join(" ")} · ${sum(you) > 21 ? "Bust" : sum(you) >= sum(dealer) && sum(dealer) <= 21 || sum(dealer) > 21 ? "You win" : "Dealer wins"}` : `Total ${sum(you)}`
  }
  const row = document.createElement("div")
  row.className = "pocket-pad"
  press(row, "Hit", () => {
    you.push(deck())
    paint(you.reduce((a, b) => a + b, 0) > 21)
  })
  press(row, "Stand", () => {
    while (dealer.reduce((a, b) => a + b, 0) < 16) dealer.push(deck())
    paint(true)
  })
  host.appendChild(row)
  paint(false)
  return null
}

function mountSlots(host) {
  const icons = ["✈", "⌂", "★", "☁", "7"]
  const read = line(host, "✈  ★  ☁", "pocket-big")
  press(host, "Spin", () => {
    const spin = [0, 1, 2].map(() => icons[Math.floor(Math.random() * icons.length)])
    read.textContent = spin.join("  ")
    if (spin[0] === spin[1] && spin[1] === spin[2]) read.textContent += "  WIN"
  })
  return null
}

function mountAim(host) {
  let hits = 0
  const status = line(host, "Hits 0")
  const { canvas, stop } = canvasGame(host, (ctx, el) => {
    ctx.fillStyle = "#102033"
    ctx.fillRect(0, 0, el.width, el.height)
  })
  let target = { x: 80, y: 80 }
  const drawTarget = () => {
    const ctx = canvas.getContext("2d")
    ctx.fillStyle = "#e63946"
    ctx.beginPath()
    ctx.arc(target.x, target.y, 16, 0, Math.PI * 2)
    ctx.fill()
  }
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) * (canvas.width / rect.width)
    const y = (event.clientY - rect.top) * (canvas.height / rect.height)
    if (Math.hypot(x - target.x, y - target.y) < 18) {
      hits += 1
      status.textContent = `Hits ${hits}`
      target = { x: 20 + Math.random() * 280, y: 20 + Math.random() * 180 }
    }
    drawTarget()
  })
  drawTarget()
  return stop
}

function mountDodge(host) {
  let player = 150
  let rocks = []
  let frame = 0
  let alive = true
  const status = line(host, "Dodge")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (!alive) return
    frame += 1
    if (frame % 30 === 0) rocks.push({ x: Math.random() * 300, y: -10 })
    ctx.fillStyle = "#102033"
    ctx.fillRect(0, 0, 320, 220)
    ctx.fillStyle = "#f5cd30"
    ctx.fillRect(player, 190, 22, 22)
    ctx.fillStyle = "#adb5bd"
    for (const rock of rocks) {
      rock.y += 3
      ctx.fillRect(rock.x, rock.y, 16, 16)
      if (rock.y > 180 && rock.x < player + 22 && rock.x + 16 > player) {
        alive = false
        status.textContent = `Hit · score ${frame}`
      }
    }
    rocks = rocks.filter((rock) => rock.y < 230)
  })
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect()
    player = (event.clientX - rect.left) * (320 / rect.width) - 11
  })
  return stop
}

function mountScramble(host) {
  const words = ["airport", "bacon", "runway", "hangar", "throttle"]
  const word = words[Math.floor(Math.random() * words.length)]
  const mixed = [...word].sort(() => Math.random() - 0.5).join("")
  line(host, mixed, "pocket-big")
  const input = document.createElement("input")
  input.className = "pocket-field"
  const status = line(host, "Unscramble it")
  host.appendChild(input)
  press(host, "Check", () => {
    status.textContent = input.value.trim().toLowerCase() === word ? "Yes" : "Try again"
  })
  return null
}

function mountTrivia(host) {
  const cards = [
    ["What do you lower before landing?", "gear", "flaps"],
    ["Which control yaws the nose?", "rudder", "aileron"],
    ["Where do you start a flight here?", "house", "runway"],
  ]
  let index = 0
  const read = line(host, cards[0][0])
  const status = line(host, "")
  const ask = () => { read.textContent = cards[index][0]; status.textContent = "" }
  const row = document.createElement("div")
  row.className = "pocket-pad"
  ;["gear", "rudder", "house"].forEach((answer) => {
    press(row, answer, () => {
      status.textContent = answer === cards[index][1] ? "Right" : `It was ${cards[index][1]}`
      index = (index + 1) % cards.length
      window.setTimeout(ask, 700)
    })
  })
  host.appendChild(row)
  return null
}

function mountStacker(host) {
  let width = 140
  let x = 20
  let dir = 3
  let y = 190
  let going = true
  const status = line(host, "Tap to drop")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    ctx.fillStyle = "#102033"
    ctx.fillRect(0, 0, 320, 220)
    ctx.fillStyle = "#ef7d00"
    ctx.fillRect(90, y + 16, width, 14)
    if (!going) return
    x += dir
    if (x < 0 || x > 320 - width) dir *= -1
    ctx.fillStyle = "#ffb703"
    ctx.fillRect(x, y, width, 14)
  })
  canvas.addEventListener("pointerdown", () => {
    if (!going) return
    const base = 90
    const overlap = Math.min(x + width, base + width) - Math.max(x, base)
    if (overlap < 20) {
      going = false
      status.textContent = "Missed"
      return
    }
    width = overlap
    y -= 16
    if (y < 20) {
      going = false
      status.textContent = "Stacked"
    }
  })
  return stop
}

function mountCatch(host) {
  let basket = 140
  let item = { x: 100, y: 0 }
  let score = 0
  const status = line(host, "Score 0")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    item.y += 3
    if (item.y > 200) {
      if (item.x > basket && item.x < basket + 50) score += 1
      item = { x: Math.random() * 280, y: 0 }
      status.textContent = `Score ${score}`
    }
    ctx.fillStyle = "#8ecae6"
    ctx.fillRect(0, 0, 320, 220)
    ctx.fillStyle = "#f5cd30"
    ctx.fillRect(item.x, item.y, 14, 14)
    ctx.fillStyle = "#1d3557"
    ctx.fillRect(basket, 200, 50, 10)
  })
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect()
    basket = (event.clientX - rect.left) * (320 / rect.width) - 25
  })
  return stop
}

function mountDots(host) {
  let turn = "A"
  const h = Array.from({ length: 3 }, () => Array(4).fill(""))
  const v = Array.from({ length: 4 }, () => Array(3).fill(""))
  const boxes = Array.from({ length: 3 }, () => Array(3).fill(""))
  const status = line(host, "You are A")
  const grid = document.createElement("div")
  grid.className = "pocket-dots"
  const claim = () => {
    let scored = false
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        if (boxes[r][c]) continue
        if (h[r][c] && h[r + 1][c] && v[r][c] && v[r][c + 1]) {
          boxes[r][c] = turn
          scored = true
        }
      }
    }
    if (!scored) turn = turn === "A" ? "B" : "A"
    const count = (mark) => boxes.flat().filter((box) => box === mark).length
    status.textContent = count("A") + count("B") === 9 ? `A ${count("A")} · B ${count("B")}` : `${turn}'s turn`
  }
  const paint = () => {
    grid.replaceChildren()
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        press(grid, h[r][c] ? "—" : "·", () => {
          if (h[r][c]) return
          h[r][c] = turn
          claim()
          paint()
        })
      }
    }
  }
  host.appendChild(grid)
  paint()
  return null
}

function mountMines(host) {
  const size = 5
  const mineAt = new Set()
  while (mineAt.size < 4) mineAt.add(Math.floor(Math.random() * 25))
  const grid = document.createElement("div")
  grid.className = "pocket-tic"
  grid.style.gridTemplateColumns = "repeat(5, 1fr)"
  const status = line(host, "4 mines")
  let open = 0
  for (let index = 0; index < size * size; index += 1) {
    press(grid, "", () => {
      const button = grid.children[index]
      if (button.disabled) return
      if (mineAt.has(index)) {
        button.textContent = "✱"
        status.textContent = "Boom"
        return
      }
      let near = 0
      for (let n = -1; n <= 1; n += 1) {
        for (let m = -1; m <= 1; m += 1) {
          const j = index + n * size + m
          if (j >= 0 && j < 25 && mineAt.has(j)) near += 1
        }
      }
      button.textContent = String(near)
      button.disabled = true
      open += 1
      if (open >= 21) status.textContent = "Clear"
    })
  }
  host.appendChild(grid)
  return null
}

function mountTyping(host) {
  const words = ["runway", "bacon", "throttle", "hangar", "flaps", "rudder"]
  let left = [...words]
  const read = line(host, left[0], "pocket-big")
  const input = document.createElement("input")
  input.className = "pocket-field"
  const status = line(host, "Type the word")
  input.addEventListener("input", () => {
    if (input.value.trim().toLowerCase() !== left[0]) return
    left.shift()
    input.value = ""
    if (!left.length) {
      read.textContent = "Done"
      status.textContent = "All words"
      return
    }
    read.textContent = left[0]
    status.textContent = `${left.length} left`
  })
  host.appendChild(input)
  return null
}

function mountBalloons(host) {
  let score = 0
  const balloons = Array.from({ length: 5 }, () => ({
    x: 30 + Math.random() * 260,
    y: 40 + Math.random() * 140,
    c: ["#e63946", "#2a9d8f", "#e9c46a", "#1d4e89", "#9b5de5"][Math.floor(Math.random() * 5)],
  }))
  const status = line(host, "Pop them")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    ctx.fillStyle = "#8ecae6"
    ctx.fillRect(0, 0, 320, 220)
    for (const balloon of balloons) {
      balloon.y -= 0.4
      if (balloon.y < -20) balloon.y = 230
      ctx.fillStyle = balloon.c
      ctx.beginPath()
      ctx.arc(balloon.x, balloon.y, 16, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) * (320 / rect.width)
    const y = (event.clientY - rect.top) * (220 / rect.height)
    for (const balloon of balloons) {
      if (Math.hypot(x - balloon.x, y - balloon.y) < 18) {
        score += 1
        balloon.y = 240
        balloon.x = 30 + Math.random() * 260
        status.textContent = `Popped ${score}`
      }
    }
  })
  return stop
}

function drawJet(ctx, x, y, tilt = 0, color = "#f6f1e4") {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(18, 0)
  ctx.lineTo(-14, -5)
  ctx.lineTo(-10, 0)
  ctx.lineTo(-14, 5)
  ctx.closePath()
  ctx.fill()
  ctx.fillRect(-6, -13, 10, 26)
  ctx.fillStyle = "#1d4e89"
  ctx.fillRect(2, -3, 6, 6)
  ctx.restore()
}

function sky(ctx) {
  ctx.fillStyle = "#8ecae6"
  ctx.fillRect(0, 0, 320, 220)
}

function mountCloudRun(host) {
  let y = 110
  let frame = 0
  let alive = true
  const clouds = []
  const status = line(host, "Drag up and down to dodge clouds")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (alive) {
      frame += 1
      if (frame % 42 === 0) clouds.push({ x: 340, y: 18 + Math.random() * 184, r: 14 + Math.random() * 16 })
      for (const cloud of clouds) cloud.x -= 2.6
      for (const cloud of clouds) {
        if (Math.hypot(cloud.x - 58, cloud.y - y) < cloud.r + 10) alive = false
      }
      if (!alive) status.textContent = `Hit a cloud · ${Math.floor(frame / 8)} · tap to retry`
    }
    sky(ctx)
    ctx.fillStyle = "#ffffff"
    for (const cloud of clouds) {
      ctx.beginPath()
      ctx.arc(cloud.x, cloud.y, cloud.r, 0, Math.PI * 2)
      ctx.fill()
    }
    drawJet(ctx, 58, y, 0, alive ? "#f6f1e4" : "#e63946")
    ctx.fillStyle = "#102033"
    ctx.font = "16px sans-serif"
    ctx.fillText(String(Math.floor(frame / 8)), 14, 22)
  })
  const setY = (event) => {
    const rect = canvas.getBoundingClientRect()
    y = Math.max(16, Math.min(204, (event.clientY - rect.top) * (220 / rect.height)))
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (!alive) {
      alive = true
      frame = 0
      clouds.length = 0
      status.textContent = "Drag up and down to dodge clouds"
    }
    setY(event)
  })
  canvas.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pointerType === "touch") setY(event)
  })
  return stop
}

function mountLanding(host) {
  let x = 24
  let y = 40
  let vy = 0.75
  let score = 0
  let state = "fly"
  const status = line(host, "Land softly on the gray runway")
  const reset = () => {
    x = 24
    y = 40
    vy = 0.75
    state = "fly"
    status.textContent = "Land softly on the gray runway"
  }
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (state === "fly") {
      x += 1.35
      y += vy
      vy = Math.max(-2.4, Math.min(2.8, vy))
      if (y >= 176) {
        const onRunway = x > 188 && x < 308
        if (onRunway && Math.abs(vy) < 1.65) {
          score += 1
          state = "good"
          status.textContent = `Nice landing · ${score}`
          tone(520, 120)
        } else {
          state = "bad"
          status.textContent = onRunway ? "Too hard. Try again" : "Missed the runway"
        }
      } else if (x > 330) {
        state = "bad"
        status.textContent = "Flew past the runway"
      }
    }
    sky(ctx)
    ctx.fillStyle = "#2d6a4f"
    ctx.fillRect(0, 186, 320, 34)
    ctx.fillStyle = "#d8d2c4"
    ctx.fillRect(190, 186, 120, 12)
    ctx.fillStyle = "#f5cd30"
    for (let i = 0; i < 4; i += 1) ctx.fillRect(208 + i * 24, 190, 10, 3)
    drawJet(ctx, x, Math.min(y, 176), vy * 0.2, state === "bad" ? "#e63946" : "#f6f1e4")
  })
  const row = document.createElement("div")
  row.className = "pocket-pad"
  press(row, "Nose up", () => { if (state === "fly") vy -= 0.38 })
  press(row, "Nose down", () => { if (state === "fly") vy += 0.38 })
  press(row, "Again", reset)
  host.appendChild(row)
  canvas.addEventListener("pointerdown", (event) => {
    if (state !== "fly") {
      reset()
      return
    }
    const rect = canvas.getBoundingClientRect()
    const py = (event.clientY - rect.top) * (220 / rect.height)
    vy += py < 110 ? -0.38 : 0.38
  })
  return stop
}

function mountPaper(host) {
  let x = 36
  let y = 54
  let vy = 0
  let best = 0
  let flying = true
  const status = line(host, "Tap to keep the paper plane up")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (flying) {
      vy += 0.075
      y += vy
      x += 1.7
      if (y > 190) {
        flying = false
        const dist = Math.floor(x)
        best = Math.max(best, dist)
        status.textContent = `${dist} ft · best ${best} · tap to throw again`
      }
    }
    const cam = Math.max(0, x - 70)
    sky(ctx)
    ctx.fillStyle = "#2d6a4f"
    ctx.fillRect(0, 196, 320, 24)
    ctx.save()
    ctx.translate(-cam, 0)
    drawJet(ctx, x, y, Math.max(-0.6, Math.min(0.8, vy * 0.25)), "#f6f1e4")
    ctx.restore()
  })
  canvas.addEventListener("pointerdown", () => {
    if (!flying) {
      x = 36
      y = 54
      vy = 0
      flying = true
      status.textContent = "Tap to keep the paper plane up"
      return
    }
    vy = Math.max(-2.1, vy - 1.05)
  })
  return stop
}

function mountFuelRun(host) {
  const lanes = [48, 110, 172]
  let lane = 1
  let fuel = 100
  let frame = 0
  let score = 0
  let alive = true
  const cans = []
  const status = line(host, "Move up and down to grab fuel")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (alive) {
      frame += 1
      fuel -= 0.14
      if (frame % 50 === 0) cans.push({ x: 336, lane: Math.floor(Math.random() * 3) })
      for (const can of cans) {
        can.x -= 3
        if (can.lane === lane && can.x < 74 && can.x > 36) {
          can.x = -40
          fuel = Math.min(100, fuel + 30)
          score += 1
          status.textContent = `Cans ${score}`
        }
      }
      if (fuel <= 0) {
        alive = false
        status.textContent = `Out of fuel · ${score} · tap to retry`
      }
    }
    sky(ctx)
    ctx.fillStyle = "#1d4e89"
    for (const ly of lanes) ctx.fillRect(0, ly, 320, 1)
    ctx.fillStyle = "#e9c46a"
    for (const can of cans) ctx.fillRect(can.x, lanes[can.lane] - 8, 16, 16)
    ctx.fillStyle = "#f4d35e"
    ctx.fillRect(12, 204, Math.max(0, fuel) * 1.1, 8)
    drawJet(ctx, 54, lanes[lane])
  })
  const row = document.createElement("div")
  row.className = "pocket-pad"
  press(row, "Up", () => { if (lane > 0) lane -= 1 })
  press(row, "Down", () => { if (lane < 2) lane += 1 })
  host.appendChild(row)
  canvas.addEventListener("pointerdown", (event) => {
    if (!alive) {
      alive = true
      fuel = 100
      frame = 0
      score = 0
      cans.length = 0
      lane = 1
      status.textContent = "Move up and down to grab fuel"
      return
    }
    const rect = canvas.getBoundingClientRect()
    const py = (event.clientY - rect.top) * (220 / rect.height)
    if (py < lanes[lane]) lane = Math.max(0, lane - 1)
    else lane = Math.min(2, lane + 1)
  })
  return stop
}

function mountTakeoff(host) {
  let power = 0
  let holding = false
  let result = ""
  let score = 0
  const status = line(host, "Hold, then let go in the green")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (holding && !result) power = Math.min(100, power + 0.65)
    sky(ctx)
    ctx.fillStyle = "#6c757d"
    ctx.fillRect(16, 168, 288, 14)
    ctx.fillStyle = "#d7e3ea"
    ctx.fillRect(16, 36, 288, 20)
    ctx.fillStyle = "#2d6a4f"
    ctx.fillRect(16 + 288 * 0.7, 36, 288 * 0.16, 20)
    ctx.fillStyle = "#ef7d00"
    ctx.fillRect(16, 36, 288 * (power / 100), 20)
    const lifted = result === "go"
    drawJet(ctx, 40 + power * 2.1, lifted ? 96 : 160, lifted ? -0.45 : 0)
  })
  canvas.addEventListener("pointerdown", () => {
    if (result) {
      result = ""
      power = 0
      holding = false
      status.textContent = "Hold, then let go in the green"
      return
    }
    holding = true
    power = 0
  })
  const release = () => {
    if (!holding || result) return
    holding = false
    if (power >= 70 && power <= 86) {
      result = "go"
      score += 1
      status.textContent = `Takeoffs ${score}`
      tone(440, 140)
    } else {
      result = power < 70 ? "slow" : "fast"
      status.textContent = power < 70 ? "Too slow. Tap to try again" : "Too fast. Tap to try again"
    }
  }
  canvas.addEventListener("pointerup", release)
  canvas.addEventListener("pointercancel", release)
  return stop
}

function mountJetLanes(host) {
  const lanes = [48, 110, 172]
  let lane = 1
  let frame = 0
  let score = 0
  let alive = true
  const jets = [{ x: 260, lane: 0, scored: false }]
  const status = line(host, "Tap a lane to dodge jets")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    if (alive) {
      frame += 1
      if (frame % 36 === 0) jets.push({ x: 340, lane: Math.floor(Math.random() * 3), scored: false })
      for (const jet of jets) {
        jet.x -= 4.2
        if (!jet.scored && jet.x < 36) {
          jet.scored = true
          score += 1
          status.textContent = `Dodged ${score}`
        }
        if (jet.lane === lane && jet.x < 80 && jet.x > 28) {
          alive = false
          status.textContent = `Crashed · ${score} · tap to retry`
        }
      }
    }
    ctx.fillStyle = "#102033"
    ctx.fillRect(0, 0, 320, 220)
    ctx.strokeStyle = "#1d4e89"
    ctx.beginPath()
    for (const ly of lanes) {
      ctx.moveTo(0, ly)
      ctx.lineTo(320, ly)
    }
    ctx.stroke()
    for (const jet of jets) drawJet(ctx, jet.x, lanes[jet.lane], Math.PI, "#e63946")
    drawJet(ctx, 54, lanes[lane])
  })
  canvas.addEventListener("pointerdown", (event) => {
    if (!alive) {
      alive = true
      score = 0
      frame = 0
      jets.length = 0
      lane = 1
      status.textContent = "Tap a lane to dodge jets"
      return
    }
    const rect = canvas.getBoundingClientRect()
    const py = (event.clientY - rect.top) * (220 / rect.height)
    lane = py < 80 ? 0 : py < 150 ? 1 : 2
  })
  return stop
}

function mountCargo(host) {
  let px = 40
  let dir = 1
  let pad = 170
  let crate = null
  let score = 0
  const status = line(host, "Tap to drop the crate on the yellow pad")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    px += dir * 2.2
    if (px > 286 || px < 34) dir *= -1
    if (crate) {
      crate.vy += 0.16
      crate.y += crate.vy
      if (crate.y >= 176) {
        if (Math.abs(crate.x - pad) < 26) {
          score += 1
          pad = 48 + Math.random() * 220
          status.textContent = `Delivered ${score}`
          tone(600, 80)
        } else status.textContent = "Missed the pad"
        crate = null
      }
    }
    sky(ctx)
    ctx.fillStyle = "#2d6a4f"
    ctx.fillRect(0, 186, 320, 34)
    ctx.fillStyle = "#e9c46a"
    ctx.fillRect(pad - 22, 186, 44, 8)
    drawJet(ctx, px, 46)
    if (crate) {
      ctx.fillStyle = "#bc6c25"
      ctx.fillRect(crate.x - 6, crate.y - 6, 12, 12)
    }
  })
  canvas.addEventListener("pointerdown", () => {
    if (!crate) crate = { x: px, y: 58, vy: 0 }
  })
  return stop
}

function mountHoops(host) {
  let py = 110
  let score = 0
  let checked = false
  const hoop = { x: 300, y: 90 }
  const status = line(host, "Drag through the hoop")
  const { canvas, stop } = canvasGame(host, (ctx) => {
    hoop.x -= 2.5
    if (!checked && hoop.x <= 58) {
      checked = true
      if (Math.abs(hoop.y - py) < 24) {
        score += 1
        status.textContent = `Through ${score}`
        tone(680, 70)
      } else status.textContent = `Missed · ${score}`
    }
    if (hoop.x < -24) {
      hoop.x = 330
      hoop.y = 28 + Math.random() * 164
      checked = false
    }
    sky(ctx)
    ctx.strokeStyle = "#f4d35e"
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(hoop.x, hoop.y, 22, 0, Math.PI * 2)
    ctx.stroke()
    drawJet(ctx, 58, py)
  })
  const setY = (event) => {
    const rect = canvas.getBoundingClientRect()
    py = Math.max(18, Math.min(202, (event.clientY - rect.top) * (220 / rect.height)))
  }
  canvas.addEventListener("pointerdown", setY)
  canvas.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pointerType === "touch") setY(event)
  })
  return stop
}
