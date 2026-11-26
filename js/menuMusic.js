// Hangar theme. A few live notes, looped, so the menu does not wait on a rendered track.

const BPM = 76
const LOOP_BEATS = 32
const BEAT = 60 / BPM

function midiHz(midi) {
  return 440 * 2 ** ((midi - 69) / 12)
}

const NOTES = []

function note(beat, midi, beats, amp, type, detune = 0) {
  NOTES.push({ beat, midi, dur: beats * BEAT, amp, type, detune })
}

const chords = [
  [0, [62, 66, 69, 73]],
  [8, [59, 62, 66, 69]],
  [16, [55, 59, 62, 66]],
  [24, [57, 61, 64, 69]],
]
for (const [beat, midis] of chords) {
  for (const midi of midis) {
    note(beat, midi, 7.2, 0.035, "sine", -6)
    note(beat, midi, 7.2, 0.035, "sine", 6)
  }
}

const bass = [50, 50, 47, 47, 43, 43, 45, 45]
bass.forEach((midi, index) => note(index * 4, midi, 1.6, 0.14, "sine"))

const melody = [
  [0, 74, 0.9], [1, 78, 0.9], [2, 81, 1.7],
  [4, 78, 0.9], [5, 76, 0.9], [6, 74, 1.7],
  [8, 71, 0.9], [9, 74, 0.9], [10, 78, 1.7],
  [12, 81, 0.75], [13, 78, 1.5],
  [16, 79, 0.9], [17, 78, 0.9], [18, 74, 1.7],
  [20, 76, 0.9], [21, 78, 0.9], [22, 81, 1.7],
  [24, 71, 0.9], [25, 74, 0.9], [26, 76, 1.6],
  [28, 74, 2.6],
]
for (const [beat, midi, beats] of melody) note(beat, midi, beats, 0.07, "triangle")

NOTES.sort((a, b) => a.beat - b.beat)

export function createMenuMusic(audioCtx, destination) {
  const output = audioCtx.createGain()
  output.gain.value = 0
  const filter = audioCtx.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.value = 2400
  filter.Q.value = 0.5
  output.connect(filter)
  filter.connect(destination)

  let playing = false
  let startedAt = 0
  let next = 0
  let timer = 0

  function playNote(when, item) {
    if (when < audioCtx.currentTime - 0.04) return
    const osc = audioCtx.createOscillator()
    const amp = audioCtx.createGain()
    osc.type = item.type
    osc.frequency.value = midiHz(item.midi)
    osc.detune.value = item.detune
    const end = when + item.dur
    amp.gain.setValueAtTime(0.0001, when)
    amp.gain.exponentialRampToValueAtTime(item.amp, when + Math.min(0.08, item.dur * 0.4))
    amp.gain.exponentialRampToValueAtTime(0.0001, end)
    osc.connect(amp)
    amp.connect(output)
    osc.start(when)
    osc.stop(end + 0.03)
  }

  function queueAhead() {
    if (!playing) return
    const horizon = audioCtx.currentTime + 0.45
    const loop = LOOP_BEATS * BEAT
    let guard = 0
    while (guard < 48) {
      const item = NOTES[next % NOTES.length]
      const cycle = Math.floor(next / NOTES.length)
      const when = startedAt + cycle * loop + item.beat * BEAT
      if (when > horizon) break
      playNote(when, item)
      next += 1
      guard += 1
    }
    timer = window.setTimeout(queueAhead, 120)
  }

  function sync(want) {
    const now = audioCtx.currentTime
    if (want && !playing) {
      playing = true
      startedAt = now + 0.08
      next = 0
      queueAhead()
      output.gain.cancelScheduledValues(now)
      output.gain.setValueAtTime(0, now)
    }
    if (want === playing && !want) return
    if (!want && playing) {
      playing = false
      window.clearTimeout(timer)
    }
    output.gain.cancelScheduledValues(now)
    output.gain.setTargetAtTime(want ? 0.85 : 0, now, want ? 0.6 : 0.35)
  }

  return { sync }
}
