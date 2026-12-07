// Áudio compartilhado (aviso de fim de bloco e metrônomo) usando Web Audio API.
let ctx: AudioContext | null = null

export function audio(): AudioContext {
  if (!ctx) {
    // No iPhone, faz o som tocar mesmo com a chave de silencioso ligada (Safari 16.4+)
    try {
      const nav = navigator as any
      if (nav.audioSession) nav.audioSession.type = 'playback'
    } catch {}
    const AC = window.AudioContext || (window as any).webkitAudioContext
    ctx = new AC()
  }
  return ctx
}

/** Deve ser chamado dentro de um toque/clique: o iOS só libera o áudio após interação. */
export function desbloquearAudio() {
  const c = audio()
  if (c.state !== 'running') c.resume().catch(() => {})
  const buf = c.createBuffer(1, 1, 22050)
  const src = c.createBufferSource()
  src.buffer = buf
  src.connect(c.destination)
  src.start(0)
}

export function bip(quando: number, freq: number, dur = 0.05, volume = 0.6) {
  const c = audio()
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.frequency.value = freq
  osc.type = 'sine'
  g.gain.setValueAtTime(0.0001, quando)
  g.gain.exponentialRampToValueAtTime(volume, quando + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dur)
  osc.connect(g).connect(c.destination)
  osc.start(quando)
  osc.stop(quando + dur + 0.02)
}

/** Aviso de fim de bloco: três notas subindo. */
export function tocarFimDeBloco() {
  try {
    const c = audio()
    if (c.state !== 'running') c.resume().catch(() => {})
    const t = c.currentTime + 0.05
    ;[880, 1108.7, 1318.5].forEach((f, i) => bip(t + i * 0.18, f, 0.35, 0.5))
  } catch {}
  try {
    navigator.vibrate?.([200, 100, 200])
  } catch {}
}
