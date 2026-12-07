import { useState } from 'react'
import type { Musica } from '../types'
import { useDados } from '../store/DadosContext'
import { Icone } from '../components/Icone'
import { uid } from '../lib/util'

/** No formulário o BPM fica como texto enquanto se digita; só é validado ao salvar. */
type FormMusica = Omit<Musica, 'bpm'> & { bpmTxt: string }
const vazia = (): FormMusica => ({ id: uid(), nome: '', tom: '', bpmTxt: '', obs: '' })
const paraForm = ({ bpm, ...m }: Musica): FormMusica => ({ ...m, bpmTxt: bpm ? String(bpm) : '' })

export default function Repertorio() {
  const { dados, atualizar } = useDados()
  const [busca, setBusca] = useState('')
  const [form, setForm] = useState<FormMusica | null>(null)
  const lista = dados.musicas
    .filter((m) => `${m.nome} ${m.tom} ${m.obs}`.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  const salvar = () => {
    if (!form || !form.nome.trim()) return alert('Dê um nome à música.')
    const bpm = form.bpmTxt ? parseInt(form.bpmTxt) : null
    if (bpm != null && (bpm < 20 || bpm > 300)) return alert('O BPM precisa estar entre 20 e 300.')
    const { bpmTxt, ...resto } = form
    const m: Musica = { ...resto, bpm, nome: form.nome.trim(), tom: form.tom.trim(), obs: form.obs.trim() }
    atualizar((d) => {
      const i = d.musicas.findIndex((x) => x.id === m.id)
      if (i >= 0) d.musicas[i] = m
      else d.musicas.push(m)
    })
    setForm(null)
  }

  return (
    <div className="pagina">
      <header className="topo">
        <div>
          <h1>Repertório</h1>
          <p className="muted">{dados.musicas.length} {dados.musicas.length === 1 ? 'música' : 'músicas'}</p>
        </div>
        {!form && <button className="btn btn-pri" onClick={() => setForm(vazia())}><Icone nome="mais" tamanho={18} /> Música</button>}
      </header>

      {form && (
        <section className="card">
          <h2>{dados.musicas.some((m) => m.id === form.id) ? 'Editar música' : 'Nova música'}</h2>
          <label className="campo">
            <span>Música</span>
            <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome da música" autoFocus />
          </label>
          <div className="linha-campos">
            <label className="campo">
              <span>Tom</span>
              <input value={form.tom} onChange={(e) => setForm({ ...form, tom: e.target.value })} placeholder="Ex.: G, Bb, F#m" />
            </label>
            <label className="campo">
              <span>BPM</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={3}
                value={form.bpmTxt}
                onChange={(e) => setForm({ ...form, bpmTxt: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                placeholder="Ex.: 72"
              />
            </label>
          </div>
          <label className="campo">
            <span>Observações</span>
            <textarea rows={3} value={form.obs} onChange={(e) => setForm({ ...form, obs: e.target.value })} placeholder="Estrutura, convenções, timbre, referência…" />
          </label>
          <div className="linha-botoes">
            <button className="btn btn-texto" onClick={() => setForm(null)}>Cancelar</button>
            <button className="btn btn-pri" onClick={salvar}><Icone nome="check" tamanho={18} /> Salvar</button>
          </div>
        </section>
      )}

      {dados.musicas.length > 4 && (
        <input className="busca" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar música…" />
      )}

      {!dados.musicas.length && !form && (
        <p className="muted">Cadastre as músicas que você toca. Depois, num bloco de Repertório, escolha a música e o BPM dela vai direto para o metrônomo.</p>
      )}

      {lista.map((m) => (
        <div key={m.id} className="card musica">
          <div className="musica-topo">
            <div>
              <strong>{m.nome}</strong>
              <div className="musica-meta">
                {m.tom && <span className="tag">Tom: {m.tom}</span>}
                {m.bpm && <span className="tag">{m.bpm} BPM</span>}
              </div>
            </div>
            <div className="acoes">
              <button className="btn-icone" onClick={() => setForm(paraForm(m))} aria-label={`Editar ${m.nome}`}><Icone nome="editar" tamanho={18} /></button>
              <button
                className="btn-icone perigo"
                onClick={() => confirm(`Excluir "${m.nome}" do repertório?`) && atualizar((d) => { d.musicas = d.musicas.filter((x) => x.id !== m.id) })}
                aria-label={`Excluir ${m.nome}`}
              >
                <Icone nome="lixo" tamanho={18} />
              </button>
            </div>
          </div>
          {m.obs && <p className="muted pre">{m.obs}</p>}
        </div>
      ))}
    </div>
  )
}
