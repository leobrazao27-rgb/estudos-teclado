import { useEffect, useRef, useState } from 'react'
import { Metronomo } from '../lib/metronomo'
import { desbloquearAudio } from '../lib/audio'
import { Icone } from './Icone'

export function MetronomoPainel({ bpmSugerido, origem }: { bpmSugerido?: number | null; origem?: string }) {
  const met = useRef<Metronomo | null>(null)
  if (!met.current) met.current = new Metronomo()
  const [bpm, setBpm] = useState(bpmSugerido || 80)
  const [tempos, setTempos] = useState(4)
  const [acento, setAcento] = useState(true)
  const [tocando, setTocando] = useState(false)
  const [batida, setBatida] = useState(-1)
  const toques = useRef<number[]>([])

  useEffect(() => {
    if (bpmSugerido) setBpm(bpmSugerido)
  }, [bpmSugerido])

  useEffect(() => {
    const m = met.current!
    m.bpm = bpm
    m.tempos = tempos
    m.acento = acento
  }, [bpm, tempos, acento])

  useEffect(() => {
    const m = met.current!
    m.onBatida = setBatida
    return () => m.parar()
  }, [])

  const alternar = () => {
    const m = met.current!
    if (m.tocando) {
      m.parar()
      setTocando(false)
      setBatida(-1)
    } else {
      desbloquearAudio()
      m.iniciar()
      setTocando(true)
    }
  }
  const mudar = (v: number) => setBpm(Math.min(260, Math.max(30, Math.round(v))))
  const tap = () => {
    const t = performance.now()
    const lista = toques.current.filter((x) => t - x < 2500)
    lista.push(t)
    toques.current = lista.slice(-5)
    if (toques.current.length >= 2) {
      const ints = toques.current.slice(1).map((x, i) => x - toques.current[i])
      mudar(60000 / (ints.reduce((a, b) => a + b, 0) / ints.length))
    }
  }

  return (
    <div className="metronomo">
      <div className="met-batidas">
        {Array.from({ length: tempos }, (_, i) => (
          <span key={i} className={`met-ponto ${batida === i ? 'ativo' : ''} ${i === 0 && acento ? 'forte' : ''}`} />
        ))}
      </div>
      <div className="met-bpm">
        <button className="btn-icone grande" onClick={() => mudar(bpm - 5)} aria-label="Menos 5 BPM">−5</button>
        <button className="btn-icone grande" onClick={() => mudar(bpm - 1)} aria-label="Menos 1 BPM">−1</button>
        <div className="met-valor">
          <strong>{bpm}</strong>
          <small>BPM{origem ? ` · ${origem}` : ''}</small>
        </div>
        <button className="btn-icone grande" onClick={() => mudar(bpm + 1)} aria-label="Mais 1 BPM">+1</button>
        <button className="btn-icone grande" onClick={() => mudar(bpm + 5)} aria-label="Mais 5 BPM">+5</button>
      </div>
      <input type="range" min={30} max={260} value={bpm} onChange={(e) => mudar(+e.target.value)} aria-label="BPM" />
      <div className="met-opcoes">
        <div className="segmentado">
          {[4, 3].map((n) => (
            <button key={n} className={tempos === n ? 'ativo' : ''} onClick={() => setTempos(n)}>{n}/4</button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={acento} onChange={(e) => setAcento(e.target.checked)} /> Acento no 1
        </label>
        <button className="btn btn-sec" onClick={tap}>Tap</button>
      </div>
      <button className={`btn ${tocando ? 'btn-sec' : 'btn-pri'} largo`} onClick={alternar}>
        <Icone nome={tocando ? 'stop' : 'play'} tamanho={18} /> {tocando ? 'Parar metrônomo' : 'Tocar metrônomo'}
      </button>
    </div>
  )
}
