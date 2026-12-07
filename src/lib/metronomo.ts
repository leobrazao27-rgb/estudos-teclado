// Metrônomo com agendamento antecipado na linha do tempo do Web Audio (tempo preciso,
// independente de travadas do JavaScript).
import { audio, bip } from './audio'

export class Metronomo {
  bpm = 80
  tempos = 4
  acento = true
  onBatida: (tempo: number) => void = () => {}
  private proxima = 0
  private tempoAtual = 0
  private timer: number | null = null
  private visuais: number[] = []

  get tocando() {
    return this.timer != null
  }

  iniciar() {
    if (this.timer != null) return
    const c = audio()
    if (c.state !== 'running') c.resume().catch(() => {})
    this.tempoAtual = 0
    this.proxima = c.currentTime + 0.08
    this.timer = window.setInterval(() => this.agendar(), 25)
    this.agendar()
  }

  parar() {
    if (this.timer != null) clearInterval(this.timer)
    this.timer = null
    this.visuais.forEach(clearTimeout)
    this.visuais = []
  }

  private agendar() {
    const c = audio()
    while (this.proxima < c.currentTime + 0.12) {
      const forte = this.acento && this.tempoAtual === 0
      bip(this.proxima, forte ? 1500 : 1000, 0.045, forte ? 0.9 : 0.55)
      const tempo = this.tempoAtual
      const atraso = Math.max(0, (this.proxima - c.currentTime) * 1000)
      this.visuais.push(window.setTimeout(() => this.onBatida(tempo), atraso))
      if (this.visuais.length > 32) this.visuais.splice(0, 16)
      this.proxima += 60 / this.bpm
      this.tempoAtual = (this.tempoAtual + 1) % this.tempos
    }
  }
}
