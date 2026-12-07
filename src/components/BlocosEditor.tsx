import type { Bloco } from '../types'
import { useDados } from '../store/DadosContext'
import { uid } from '../lib/util'
import { rotuloTopico } from '../lib/nomes'
import { Icone } from './Icone'

export function BlocosEditor({ blocos, onChange }: { blocos: Bloco[]; onChange: (b: Bloco[]) => void }) {
  const { dados } = useDados()
  const set = (i: number, patch: Partial<Bloco>) => onChange(blocos.map((b, j) => (j === i ? { ...b, ...patch } : b)))
  const mover = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= blocos.length) return
    const n = [...blocos]
    ;[n[i], n[j]] = [n[j], n[i]]
    onChange(n)
  }
  const adicionar = () => {
    const usadas = new Set(blocos.map((b) => b.areaId))
    const area = dados.areas.find((a) => !usadas.has(a.id)) ?? dados.areas[0]
    if (!area) return alert('Cadastre uma área primeiro (Ajustes → Áreas e tópicos).')
    onChange([...blocos, { id: uid(), areaId: area.id, minutos: 15 }])
  }

  return (
    <div className="blocos">
      {blocos.map((b, i) => {
        const area = dados.areas.find((a) => a.id === b.areaId)
        const topico = area?.topicos.find((t) => t.id === b.topicoId)
        return (
          <div key={b.id} className="bloco-linha" style={{ ['--cor' as any]: area?.cor ?? '#888' }}>
            <div className="bloco-campos">
              <select value={b.areaId} onChange={(e) => set(i, { areaId: e.target.value, topicoId: undefined, variacaoId: undefined, musicaId: undefined })} aria-label="Área">
                {!area && <option value={b.areaId}>Área removida</option>}
                {dados.areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.nome}</option>
                ))}
              </select>
              {area && area.topicos.length > 0 && (
                <select value={b.topicoId ?? ''} onChange={(e) => set(i, { topicoId: e.target.value || undefined, variacaoId: undefined })} aria-label="Tópico">
                  <option value="">Tópico (opcional)</option>
                  {area.topicos.map((t) => (
                    <option key={t.id} value={t.id}>{t.nome}</option>
                  ))}
                </select>
              )}
              {topico?.variacoes && topico.variacoes.length > 0 && (
                <select value={b.variacaoId ?? ''} onChange={(e) => set(i, { variacaoId: e.target.value || undefined })} aria-label="Variação">
                  <option value="">{topico.nome}: todas / livre</option>
                  {topico.variacoes.map((v) => (
                    <option key={v.id} value={v.id}>{v.nome}</option>
                  ))}
                </select>
              )}
              {area?.repertorio && (
                <select value={b.musicaId ?? ''} onChange={(e) => set(i, { musicaId: e.target.value || undefined })} aria-label="Música">
                  <option value="">{dados.musicas.length ? 'Música (opcional)' : 'Cadastre músicas no Repertório'}</option>
                  {dados.musicas.map((m) => (
                    <option key={m.id} value={m.id}>{m.nome}{m.tom ? ` (${m.tom})` : ''}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="bloco-acoes">
              <div className="minutos">
                <button type="button" className="btn-icone" onClick={() => set(i, { minutos: Math.max(1, b.minutos - 5) })} aria-label="Menos 5 minutos">−</button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={600}
                  value={b.minutos || ''}
                  onChange={(e) => set(i, { minutos: Math.min(600, Math.max(0, parseInt(e.target.value) || 0)) })}
                  onBlur={() => b.minutos < 1 && set(i, { minutos: 1 })}
                  aria-label="Minutos"
                />
                <span className="sufixo">min</span>
                <button type="button" className="btn-icone" onClick={() => set(i, { minutos: b.minutos + 5 })} aria-label="Mais 5 minutos">+</button>
              </div>
              <div className="ordem">
                <button type="button" className="btn-icone" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir"><Icone nome="cima" tamanho={18} /></button>
                <button type="button" className="btn-icone" onClick={() => mover(i, 1)} disabled={i === blocos.length - 1} aria-label="Descer"><Icone nome="baixo" tamanho={18} /></button>
                <button type="button" className="btn-icone perigo" onClick={() => onChange(blocos.filter((_, j) => j !== i))} aria-label="Remover bloco"><Icone nome="lixo" tamanho={18} /></button>
              </div>
            </div>
          </div>
        )
      })}
      <button type="button" className="btn btn-sec btn-bloco" onClick={adicionar}>
        <Icone nome="mais" tamanho={18} /> Adicionar bloco
      </button>
    </div>
  )
}

/** Resumo compacto de blocos em "chips" coloridos. */
export function ChipsBlocos({ blocos }: { blocos: { areaId: string; minutos: number; topicoId?: string; variacaoId?: string }[] }) {
  const { dados } = useDados()
  return (
    <div className="chips">
      {blocos.map((b, i) => {
        const a = dados.areas.find((x) => x.id === b.areaId)
        const t = rotuloTopico(a, b.topicoId, b.variacaoId)
        return (
          <span key={i} className="chip" style={{ ['--cor' as any]: a?.cor ?? '#888' }}>
            <i />
            {a?.nome ?? 'Área removida'}
            {t ? ` · ${t}` : ''} · {b.minutos} min
          </span>
        )
      })}
    </div>
  )
}
