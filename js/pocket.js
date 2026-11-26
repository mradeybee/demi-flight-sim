/** In-game phone or iPad. The clock is the device's real local time. */

import { extraApps, mountExtra } from "./pocketMore.js?v=3"
import { plane4dApps, mountPlane4d } from "./pocket4d.js?v=2"

export function detectPocketKind() {
  const ua = navigator.userAgent || ""
  const touch = navigator.maxTouchPoints > 1
  const shortSide = Math.min(screen.width, screen.height)
  const longSide = Math.max(screen.width, screen.height)
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch)
  const androidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua)
  const bigTouch = touch && shortSide >= 600 && longSide >= 900
  return iPad || androidTablet || bigTouch ? "ipad" : "phone"
}

function clockParts(date = new Date()) {
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(date)
  const dateLine = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date)
  return { time, dateLine }
}

export function createPocket(getInfo) {
  const kind = detectPocketKind()
  const label = kind === "ipad" ? "iPad" : "Phone"
  const root = document.createElement("div")
  root.id = "pocket"
  root.hidden = true
  root.innerHTML = `
    <div class="pocket-device" data-kind="${kind}">
      <div class="pocket-screen">
        <header class="pocket-status">
          <span id="pocket-clock">--:--</span>
          <span id="pocket-live">Live</span>
        </header>
        <div id="pocket-home" class="pocket-home"></div>
        <div id="pocket-app" class="pocket-app" hidden></div>
        <nav class="pocket-dock">
          <button type="button" data-pocket="back">Back</button>
          <button type="button" data-pocket="home">Home</button>
          <button type="button" data-pocket="close">Close</button>
        </nav>
      </div>
    </div>
  `
  document.body.appendChild(root)

  const homeEl = root.querySelector("#pocket-home")
  const appEl = root.querySelector("#pocket-app")
  const clockEl = root.querySelector("#pocket-clock")
  let cleanup = null
  let screen = "home"
  let timer = 0

  const apps = [
    { id: "clock", name: "Clock", tint: "#1d4e89" },
    { id: "weather", name: "Weather", tint: "#3d7ea6" },
    { id: "maps", name: "Maps", tint: "#2a9d8f" },
    { id: "calculator", name: "Calculator", tint: "#343a40" },
    { id: "notes", name: "Notes", tint: "#e9c46a" },
    { id: "messages", name: "Messages", tint: "#2a9d8f" },
    { id: "snake", name: "Snake", tint: "#2d6a4f" },
    { id: "sky", name: "Sky Hop", tint: "#ef7d00" },
    { id: "tictactoe", name: "Tic-Tac-Toe", tint: "#9b2226" },
    { id: "memory", name: "Memory", tint: "#7b2cbf" },
    ...extraApps.slice(0, 8),
    ...plane4dApps,
    ...extraApps.slice(8),
  ]

  function paintHome() {
    homeEl.replaceChildren()
    const title = document.createElement("p")
    title.className = "pocket-hello"
    const info = getInfo()
    title.textContent = `${label} · ${info.name || "Pilot"}`
    homeEl.appendChild(title)
    const grid = document.createElement("div")
    grid.className = "pocket-grid"
    for (const app of apps) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "pocket-icon"
      button.dataset.app = app.id
      button.innerHTML = `<span class="pocket-blob" style="background:${app.tint}"></span><span>${app.name}</span>`
      grid.appendChild(button)
    }
    homeEl.appendChild(grid)
  }

  function tickClock() {
    const { time } = clockParts()
    if (clockEl) clockEl.textContent = time
    const big = appEl.querySelector("[data-live-clock]")
    const date = appEl.querySelector("[data-live-date]")
    if (big) big.textContent = time
    if (date) date.textContent = clockParts().dateLine
  }

  function showHome() {
    cleanup?.()
    cleanup = null
    screen = "home"
    appEl.hidden = true
    appEl.replaceChildren()
    homeEl.hidden = false
    paintHome()
  }

  function showApp(id) {
    cleanup?.()
    cleanup = null
    screen = id
    homeEl.hidden = true
    appEl.hidden = false
    appEl.replaceChildren()
    const title = document.createElement("h2")
    title.className = "pocket-app-title"
    title.textContent = apps.find((app) => app.id === id)?.name || "App"
    appEl.appendChild(title)
    const body = document.createElement("div")
    body.className = "pocket-app-body"
    appEl.appendChild(body)
    cleanup = mountApp(id, body) || null
    tickClock()
  }

  function mountApp(id, host) {
    const info = getInfo()
    if (id === "clock") {
      host.innerHTML = `<p class="pocket-big" data-live-clock></p><p data-live-date></p><p class="pocket-note">This is the real time on this device.</p>`
      return null
    }
    if (id === "weather") {
      host.innerHTML = `<p class="pocket-big">${info.weather || "Clear"}</p><p>Outside at ${info.airport || "your airport"}.</p><p class="pocket-note">Same sky as the flight.</p>`
      return null
    }
    if (id === "maps") {
      host.innerHTML = `<p class="pocket-big">You</p><p>${info.airport || "Your airport"}</p><p>${info.place || ""}</p><p class="pocket-note">Your house is on the field. The driveway leads to your plane.</p>`
      return null
    }
    if (id === "calculator") return mountCalculator(host)
    if (id === "notes") return mountNotes(host)
    if (id === "messages") return mountMessages(host, info)
    if (id === "snake") return mountSnake(host)
    if (id === "sky") return mountSky(host)
    if (id === "tictactoe") return mountTic(host)
    if (id === "memory") return mountMemory(host)
    const plane = mountPlane4d(id, host)
    if (plane !== undefined) return plane
    const extra = mountExtra(id, host)
    if (extra !== undefined) return extra
    return null
  }

  root.addEventListener("click", (event) => {
    const app = event.target.closest("[data-app]")
    if (app) {
      showApp(app.dataset.app)
      return
    }
    const dock = event.target.closest("[data-pocket]")
    if (!dock) {
      if (event.target === root) close()
      return
    }
    if (dock.dataset.pocket === "close") close()
    else if (dock.dataset.pocket === "home") showHome()
    else back()
  })

  function open() {
    root.hidden = false
    showHome()
    tickClock()
    timer = window.setInterval(tickClock, 250)
  }

  function close() {
    root.hidden = true
    window.clearInterval(timer)
    timer = 0
    cleanup?.()
    cleanup = null
  }

  function back() {
    if (root.hidden) return
    if (screen === "home") close()
    else showHome()
  }

  return {
    kind,
    label,
    open,
    close,
    back,
    isOpen: () => !root.hidden,
  }
}

function mountCalculator(host) {
  let expr = ""
  const read = document.createElement("p")
  read.className = "pocket-calc-read"
  read.textContent = "0"
  const keys = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "=", "+"]
  const pad = document.createElement("div")
  pad.className = "pocket-calc"
  host.append(read, pad)
  const paint = () => { read.textContent = expr || "0" }
  for (const key of keys) {
    const button = document.createElement("button")
    button.type = "button"
    button.textContent = key === "*" ? "×" : key === "/" ? "÷" : key
    button.addEventListener("click", () => {
      if (key === "=") {
        expr = solveCalc(expr)
        paint()
        return
      }
      expr += key
      paint()
    })
    pad.appendChild(button)
  }
  const clear = document.createElement("button")
  clear.type = "button"
  clear.textContent = "Clear"
  clear.addEventListener("click", () => { expr = ""; paint() })
  host.appendChild(clear)
  return null
}

function solveCalc(expr) {
  const match = String(expr).match(/^\s*(-?\d*\.?\d+)\s*([+\-*/])\s*(-?\d*\.?\d+)\s*$/)
  if (!match) return expr || "0"
  const a = Number(match[1])
  const b = Number(match[3])
  if (!Number.isFinite(a) || !Number.isFinite(b)) return "0"
  let value = a + b
  if (match[2] === "-") value = a - b
  if (match[2] === "*") value = a * b
  if (match[2] === "/") value = b === 0 ? NaN : a / b
  if (!Number.isFinite(value)) return "∞"
  return String(Math.round(value * 1e6) / 1e6)
}

function mountNotes(host) {
  const box = document.createElement("textarea")
  box.className = "pocket-notes"
  box.placeholder = "Write a note"
  try { box.value = localStorage.getItem("tfs-pocket-notes") || "" } catch { /* ignore */ }
  box.addEventListener("input", () => {
    try { localStorage.setItem("tfs-pocket-notes", box.value) } catch { /* ignore */ }
  })
  host.appendChild(box)
  return null
}

const MESSAGE_PEOPLE = [
  ["home", "Home", "Welcome home. The house is yours."],
  ["airport", "Airport", "The driveway is ready when you want the plane."],
  ["tower", "Tower", "Tower here. The runway is clear."],
  ["mom", "Mom", "Fly safe and have fun."],
  ["dad", "Dad", "Show me a smooth landing."],
  ["friend", "Friend", "Race you around the pattern?"],
  ["copilot", "Copilot", "I have the checklist. Ready when you are."],
  ["grandma", "Grandma", "I saved you a cookie at the house."],
  ["mechanic", "Mechanic", "Both engines look good."],
  ["captain", "Captain", "You have the airplane."],
]

function messageReply(name, text) {
  const t = text.toLowerCase()
  if (t.includes("hi") || t.includes("hey") || t.includes("hello")) return `Hi! It's ${name}.`
  if (t.includes("fly") || t.includes("plane")) return "Blue skies. I'll watch from here."
  if (t.includes("home") || t.includes("house")) return "I'll be at the house."
  if (text.includes("?")) return "Good question. Let's find out when you land."
  const lines = ["Got it.", "On my way.", "Sounds good.", "See you soon."]
  return lines[text.length % lines.length]
}

function mountMessages(host, info) {
  const key = "tfs-pocket-chats"
  let saved = {}
  try { saved = JSON.parse(localStorage.getItem(key) || "{}") } catch { saved = {} }
  let extra = []
  try {
    extra = JSON.parse(localStorage.getItem("tfs-pocket-contacts") || "[]")
      .map((item) => item.text)
      .filter(Boolean)
  } catch { extra = [] }
  const people = [
    ...MESSAGE_PEOPLE.map(([id, name, hello]) => ({ id, name, hello })),
    ...extra.map((name) => ({ id: `c:${name.toLowerCase()}`, name, hello: `Hi, it's ${name}.` })),
  ]
  let current = null
  let replyTimer = 0

  const list = document.createElement("div")
  list.className = "pocket-people"
  const chat = document.createElement("div")
  chat.hidden = true
  const log = document.createElement("div")
  log.className = "pocket-messages"
  const form = document.createElement("form")
  form.className = "pocket-msg-form"
  const input = document.createElement("input")
  input.type = "text"
  input.maxLength = 80
  input.placeholder = "Message"
  const send = document.createElement("button")
  send.type = "submit"
  send.textContent = "Send"
  form.append(input, send)
  const peopleBtn = document.createElement("button")
  peopleBtn.type = "button"
  peopleBtn.textContent = "Choose someone else"
  chat.append(peopleBtn, log, form)

  function persist() {
    try { localStorage.setItem(key, JSON.stringify(saved)) } catch { /* ignore */ }
  }

  function paintChat() {
    log.replaceChildren()
    const thread = saved[current.id] || []
    for (const line of thread) {
      const row = document.createElement("p")
      const who = document.createElement("strong")
      who.textContent = line.who
      row.append(who, document.createTextNode(` ${line.text}`))
      log.appendChild(row)
    }
    log.scrollTop = log.scrollHeight
  }

  function showList() {
    current = null
    chat.hidden = true
    list.hidden = false
    list.replaceChildren()
    const note = document.createElement("p")
    note.className = "pocket-note"
    note.textContent = "Who do you want to message?"
    list.appendChild(note)
    for (const person of people) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "pocket-person"
      const name = document.createElement("strong")
      name.textContent = person.name
      const preview = document.createElement("span")
      const last = (saved[person.id] || []).at(-1)
      preview.textContent = last ? last.text : "Say hi"
      button.append(name, preview)
      button.addEventListener("click", () => openChat(person))
      list.appendChild(button)
    }
  }

  function openChat(person) {
    current = person
    list.hidden = true
    chat.hidden = false
    if (!saved[person.id]) {
      const hello = person.id === "airport"
        ? `${info.airport || "Your airport"} is outside. ${person.hello}`
        : person.id === "home"
          ? `${person.hello} ${info.name || "Pilot"}, this house is yours.`
          : person.hello
      saved[person.id] = [{ who: person.name, text: hello }]
      persist()
    }
    input.placeholder = `Message ${person.name}`
    paintChat()
  }

  peopleBtn.addEventListener("click", showList)
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    if (!current) return
    const text = input.value.trim()
    if (!text) return
    const person = current
    saved[person.id].push({ who: "You", text })
    input.value = ""
    persist()
    paintChat()
    window.clearTimeout(replyTimer)
    replyTimer = window.setTimeout(() => {
      if (!saved[person.id]) return
      saved[person.id].push({ who: person.name, text: messageReply(person.name, text) })
      persist()
      if (current && current.id === person.id) paintChat()
    }, 450)
  })

  host.append(list, chat)
  showList()
  return () => window.clearTimeout(replyTimer)
}

function mountSnake(host) {
  const cols = 14
  const rows = 18
  let snake = [{ x: 3, y: 8 }, { x: 2, y: 8 }]
  let dir = { x: 1, y: 0 }
  let next = { x: 1, y: 0 }
  let food = { x: 8, y: 4 }
  let score = 0
  let timer = 0
  const scoreEl = document.createElement("p")
  scoreEl.className = "pocket-score"
  const board = document.createElement("div")
  board.className = "pocket-snake"
  board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`
  const pad = document.createElement("div")
  pad.className = "pocket-pad"
  pad.innerHTML = `<button type="button" data-dir="0,-1">Up</button><button type="button" data-dir="-1,0">Left</button><button type="button" data-dir="1,0">Right</button><button type="button" data-dir="0,1">Down</button>`
  host.append(scoreEl, board, pad)

  const cells = []
  for (let i = 0; i < cols * rows; i += 1) {
    const cell = document.createElement("i")
    board.appendChild(cell)
    cells.push(cell)
  }

  function placeFood() {
    const open = []
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (!snake.some((part) => part.x === x && part.y === y)) open.push({ x, y })
      }
    }
    food = open[Math.floor(Math.random() * open.length)] || { x: 0, y: 0 }
  }

  function paint() {
    for (const cell of cells) cell.className = ""
    cells[food.y * cols + food.x].className = "food"
    snake.forEach((part, index) => {
      cells[part.y * cols + part.x].className = index === 0 ? "head" : "body"
    })
    scoreEl.textContent = `Score ${score}`
  }

  function turn(x, y) {
    if (x === -dir.x && y === -dir.y) return
    next = { x, y }
  }

  function tick() {
    dir = next
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }
    if (head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows || snake.some((part) => part.x === head.x && part.y === head.y)) {
      window.clearInterval(timer)
      scoreEl.textContent = `Crashed · score ${score}. Tap the board to play again.`
      return
    }
    snake.unshift(head)
    if (head.x === food.x && head.y === food.y) {
      score += 1
      placeFood()
    } else snake.pop()
    paint()
  }

  function aimFrom(event) {
    const button = event.target.closest("[data-dir]")
    if (!button) return
    const [x, y] = button.dataset.dir.split(",").map(Number)
    turn(x, y)
  }

  let swipeX = 0
  let swipeY = 0
  board.addEventListener("pointerdown", (event) => {
    if (!timer) {
      snake = [{ x: 3, y: 8 }, { x: 2, y: 8 }]
      dir = { x: 1, y: 0 }
      next = { x: 1, y: 0 }
      score = 0
      placeFood()
      paint()
      timer = window.setInterval(tick, 160)
    }
    swipeX = event.clientX
    swipeY = event.clientY
  })
  board.addEventListener("pointerup", (event) => {
    const dx = event.clientX - swipeX
    const dy = event.clientY - swipeY
    if (Math.hypot(dx, dy) < 18) return
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0)
    else turn(0, Math.sign(dy))
  })
  pad.addEventListener("click", aimFrom)
  const onKey = (event) => {
    const map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
    const step = map[event.code]
    if (!step) return
    event.preventDefault()
    turn(step[0], step[1])
  }
  window.addEventListener("keydown", onKey)
  placeFood()
  paint()
  timer = window.setInterval(tick, 160)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener("keydown", onKey)
  }
}

function mountSky(host) {
  const canvas = document.createElement("canvas")
  canvas.width = 320
  canvas.height = 420
  canvas.className = "pocket-sky"
  const scoreEl = document.createElement("p")
  scoreEl.className = "pocket-score"
  host.append(scoreEl, canvas)
  const ctx = canvas.getContext("2d")
  let y = 180
  let vy = 0
  let pipes = []
  let score = 0
  let alive = true
  let frame = 0
  let raf = 0

  function flap() {
    if (!alive) {
      y = 180
      vy = 0
      pipes = []
      score = 0
      alive = true
      frame = 0
      loop()
      return
    }
    vy = -6.4
  }

  function loop() {
    if (!alive) return
    frame += 1
    vy += 0.32
    y += vy
    if (frame % 95 === 0) {
      const gap = 128
      const top = 36 + Math.random() * 190
      pipes.push({ x: 320, top, gap, scored: false })
    }
    for (const pipe of pipes) pipe.x -= 2.5
    pipes = pipes.filter((pipe) => pipe.x > -48)
    const bird = { x: 72, y, w: 22, h: 18 }
    if (y < 0 || y > 400) alive = false
    for (const pipe of pipes) {
      const hitX = bird.x + bird.w > pipe.x && bird.x < pipe.x + 42
      const hitY = bird.y < pipe.top || bird.y + bird.h > pipe.top + pipe.gap
      if (hitX && hitY) alive = false
      if (!pipe.scored && pipe.x + 42 < bird.x) {
        pipe.scored = true
        score += 1
      }
    }
    ctx.fillStyle = "#8ecae6"
    ctx.fillRect(0, 0, 320, 420)
    ctx.fillStyle = "#f5cd30"
    ctx.fillRect(bird.x, bird.y, bird.w, bird.h)
    ctx.fillStyle = "#2d6a4f"
    for (const pipe of pipes) {
      ctx.fillRect(pipe.x, 0, 42, pipe.top)
      ctx.fillRect(pipe.x, pipe.top + pipe.gap, 42, 420)
    }
    scoreEl.textContent = alive ? `Score ${score} · tap to hop` : `Score ${score} · tap to play again`
    if (alive) raf = requestAnimationFrame(loop)
  }

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault()
    flap()
  })
  const onKey = (event) => {
    if (event.code !== "Space" && event.code !== "ArrowUp") return
    event.preventDefault()
    flap()
  }
  window.addEventListener("keydown", onKey)
  loop()
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener("keydown", onKey)
  }
}

function mountTic(host) {
  let board = Array(9).fill("")
  let over = false
  const status = document.createElement("p")
  status.className = "pocket-score"
  const grid = document.createElement("div")
  grid.className = "pocket-tic"
  host.append(status, grid)
  const cells = []
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
  function winner(mark) {
    return lines.some((line) => line.every((index) => board[index] === mark))
  }
  function paint() {
    cells.forEach((cell, index) => { cell.textContent = board[index] })
    if (winner("X")) status.textContent = "You win"
    else if (winner("O")) status.textContent = "Device wins"
    else if (board.every(Boolean)) status.textContent = "Draw · tap a square to play again"
    else status.textContent = "You are X"
  }
  function cpu() {
    const open = board.map((mark, index) => mark ? -1 : index).filter((index) => index >= 0)
    for (const mark of ["O", "X"]) {
      for (const index of open) {
        board[index] = mark
        const won = winner(mark)
        board[index] = ""
        if (won) return index
      }
    }
    if (open.includes(4)) return 4
    return open[Math.floor(Math.random() * open.length)]
  }
  for (let index = 0; index < 9; index += 1) {
    const cell = document.createElement("button")
    cell.type = "button"
    cell.addEventListener("click", () => {
      if (over || winner("X") || winner("O") || board.every(Boolean)) {
        board = Array(9).fill("")
        over = false
        paint()
        return
      }
      if (board[index]) return
      board[index] = "X"
      if (!winner("X") && board.some((mark) => !mark)) board[cpu()] = "O"
      if (winner("X") || winner("O") || board.every(Boolean)) over = true
      paint()
    })
    grid.appendChild(cell)
    cells.push(cell)
  }
  paint()
  return null
}

function mountMemory(host) {
  const faces = ["✈", "⌂", "☁", "🎮", "★", "♫", "☀", "⚓"]
  let deck = [...faces, ...faces].sort(() => Math.random() - 0.5)
  let open = []
  let locked = false
  let found = 0
  const status = document.createElement("p")
  status.className = "pocket-score"
  const grid = document.createElement("div")
  grid.className = "pocket-memory"
  host.append(status, grid)
  const cards = deck.map((face) => {
    const button = document.createElement("button")
    button.type = "button"
    button.textContent = ""
    button.addEventListener("click", () => flip(button, face))
    grid.appendChild(button)
    return button
  })
  function flip(button, face) {
    if (locked || button.disabled || button.textContent) return
    button.textContent = face
    open.push(button)
    if (open.length < 2) return
    const [a, b] = open
    open = []
    if (a.textContent === b.textContent) {
      a.disabled = true
      b.disabled = true
      found += 1
      status.textContent = found === faces.length ? "You found them all" : `Pairs ${found}/${faces.length}`
      return
    }
    locked = true
    window.setTimeout(() => {
      a.textContent = ""
      b.textContent = ""
      locked = false
    }, 700)
  }
  status.textContent = "Find the pairs"
  return () => { cards.length = 0 }
}
