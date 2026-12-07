import { useState } from 'react'
import type { Bloco } from '../types'
import { useDados } from '../store/DadosContext'
import { BlocosEditor, ChipsBlocos } from '../components/BlocosEditor'
import { Toggle } from '../components/Toggle'
import { Icone } from '../components/Icone'
import { minutosPlanejadosDia } from '../lib/stats'
import { DIAS, DIAS_CURTOS, ORDEM_DIAS, fmtMin, uid } from '../lib/util'

const copiar = (bs: Bloco[]) => bs.map((b) => ({ ...b, id: uid() }))

export default function Semana() {
  const { dados, atualizar } = useDados()
  const hoje = new Date().getDay()
  const totalSemana = dados.plano.reduce((t, d) => t + minutosPlanejadosDia(d), 0)
  const diasAtivos = dados.plano.filter((d) => d.ativo).length

  const salvarComoModelo = (blocos: Bloco[]) => {
    if (!blocos.length) return alert('Este dia não tem blocos.')
    const nome = prompt('Nome do modelo:', 'Nova sessão')
    if (!nome?.trim()) return
    atualizar((d) => { d.modelos.push({ id: uid(), nome: nome.trim(), blocos: copiar(blocos) }) })
  }

  return (
    <div className="pagina">
      <header className="topo">
        <div>
          <h1>Planejamento semanal</h1>
          <p className="muted">{diasAtivos} {diasAtivos === 1 ? 'dia' : 'dias'} de estudo · {fmtMin(totalSemana)} na semana</p>
        </div>
      </header>

      <div className="dias-rapidos" role="group" aria-label="Dias de estudo">
        {ORDEM_DIAS.map((i) => (
          <button
            key={i}
            className={`dia-bolha ${dados.plano[i].ativo ? 'ativo' : ''} ${i === hoje ? 'hoje' : ''}`}
            onClick={() => atualizar((d) => { d.plano[i].ativo = !d.plano[i].ativo })}
            aria-pressed={dados.plano[i].ativo}
          >
            {DIAS_CURTOS[i]}
          </button>
        ))}
      </div>

      {ORDEM_DIAS.map((i) => {
        const dia = dados.plano[i]
        return (
          <section key={i} className={`card dia-card ${dia.ativo ? '' : 'inativo'}`}>
            <div className="dia-cabecalho">
              <Toggle marcado={dia.ativo} onChange={(v) => atualizar((d) => { d.plano[i].ativo = v })} rotulo={`Estudar ${DIAS[i]}`} />
              <h2>
                {DIAS[i]} {i === hoje && <span className="tag">hoje</span>}
              </h2>
              <span className="dia-total">{dia.ativo ? fmtMin(minutosPlanejadosDia(dia)) : 'folga'}</span>
            </div>
            {dia.ativo && (
              <>
                <BlocosEditor blocos={dia.blocos} onChange={(bs) => atualizar((d) => { d.plano[i].blocos = bs })} />
                <div className="linha-botoes">
                  {dados.modelos.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        const m = dados.modelos.find((x) => x.id === e.target.value)
                        if (!m) return
                        if (dia.blocos.length && !confirm(`Substituir os blocos de ${DIAS[i]} pelo modelo "${m.nome}"?`)) return
                        atualizar((d) => { d.plano[i].blocos = copiar(m.blocos) })
                      }}
                      aria-label="Aplicar modelo"
                    >
                      <option value="">Aplicar modelo…</option>
                      {dados.modelos.map((m) => (
                        <option key={m.id} value={m.id}>{m.nome}</option>
                      ))}
                    </select>
                  )}
                  <button className="btn btn-texto" onClick={() => salvarComoModelo(dia.blocos)}>Salvar como modelo</button>
                </div>
              </>
            )}
          </section>
        )
      })}

      <div className="total-semana card">
        <span>Total planejado na semana</span>
        <strong>{fmtMin(totalSemana)}</strong>
      </div>

      <Modelos />
    </div>
  )
}

function Modelos() {
  const { dados, atualizar } = useDados()
  const [editando, setEditando] = useState<string | null>(null)
  const [aplicando, setAplicando] = useState<string | null>(null)
  const [diasSel, setDiasSel] = useState<number[]>([])

  const novo = () => {
    const id = uid()
    atualizar((d) => { d.modelos.push({ id, nome: 'Novo modelo', blocos: [] }) })
    setEditando(id)
  }

  return (
    <section className="secao">
      <div className="secao-cabecalho">
        <h2>Modelos de sessão</h2>
        <button className="btn btn-sec" onClick={novo}><Icone nome="mais" tamanho={18} /> Novo</button>
      </div>
      {!dados.modelos.length && <p className="muted">Nenhum modelo ainda. Monte um dia e use "Salvar como modelo".</p>}
      {dados.modelos.map((m, idx) => {
        const total = m.blocos.reduce((t, b) => t + b.minutos, 0)
        return (
          <div key={m.id} className="card">
            {editando === m.id ? (
              <>
                <input
                  className="input-titulo"
                  value={m.nome}
                  onChange={(e) => atualizar((d) => { d.modelos[idx].nome = e.target.value })}
                  aria-label="Nome do modelo"
                />
                <BlocosEditor blocos={m.blocos} onChange={(bs) => atualizar((d) => { d.modelos[idx].blocos = bs })} />
                <div className="linha-botoes">
                  <button className="btn btn-pri" onClick={() => setEditando(null)}><Icone nome="check" tamanho={18} /> Pronto</button>
                </div>
              </>
            ) : (
              <>
                <div className="modelo-cabecalho">
                  <h3>{m.nome}</h3>
                  <span className="muted">{fmtMin(total)}</span>
                </div>
                <ChipsBlocos blocos={m.blocos} />
                {aplicando === m.id ? (
                  <div className="aplicar">
                    <p className="muted">Aplicar em quais dias? (os blocos desses dias serão substituídos)</p>
                    <div className="dias-rapidos">
                      {ORDEM_DIAS.map((i) => (
                        <button
                          key={i}
                          className={`dia-bolha ${diasSel.includes(i) ? 'ativo' : ''}`}
                          onClick={() => setDiasSel(diasSel.includes(i) ? diasSel.filter((x) => x !== i) : [...diasSel, i])}
                          aria-pressed={diasSel.includes(i)}
                        >
                          {DIAS_CURTOS[i]}
                        </button>
                      ))}
                    </div>
                    <div className="linha-botoes">
                      <button className="btn btn-texto" onClick={() => setAplicando(null)}>Cancelar</button>
                      <button
                        className="btn btn-pri"
                        disabled={!diasSel.length}
                        onClick={() => {
                          atualizar((d) => {
                            for (const i of diasSel) d.plano[i] = { ativo: true, blocos: copiar(m.blocos) }
                          })
                          setAplicando(null)
                        }}
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="linha-botoes">
                    <button className="btn btn-sec" onClick={() => { setAplicando(m.id); setDiasSel([]) }}>Aplicar em dias…</button>
                    <button className="btn btn-texto" onClick={() => setEditando(m.id)}><Icone nome="editar" tamanho={18} /> Editar</button>
                    <button
                      className="btn btn-texto perigo"
                      onClick={() => confirm(`Excluir o modelo "${m.nome}"?`) && atualizar((d) => { d.modelos.splice(idx, 1) })}
                    >
                      <Icone nome="lixo" tamanho={18} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )
      })}
    </section>
  )
}
