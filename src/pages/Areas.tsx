import { useState } from 'react'
import { useDados } from '../store/DadosContext'
import { Icone } from '../components/Icone'
import { CORES } from '../store/defaults'
import { uid } from '../lib/util'

export default function Areas() {
  const { dados, atualizar } = useDados()
  const [aberta, setAberta] = useState<string | null>(null)
  const [novoTopico, setNovoTopico] = useState('')
  const [topicoAberto, setTopicoAberto] = useState<string | null>(null)
  const [novaVariacao, setNovaVariacao] = useState('')

  const novaArea = () => {
    const id = uid()
    const usadas = new Set(dados.areas.map((a) => a.cor))
    atualizar((d) => { d.areas.push({ id, nome: 'Nova área', cor: CORES.find((c) => !usadas.has(c)) ?? CORES[0], topicos: [] }) })
    setAberta(id)
  }

  const excluir = (id: string, nome: string) => {
    const usos = dados.plano.reduce((t, d) => t + d.blocos.filter((b) => b.areaId === id).length, 0) + dados.modelos.reduce((t, m) => t + m.blocos.filter((b) => b.areaId === id).length, 0)
    const aviso = usos ? `\n\nEla aparece em ${usos} bloco(s) do planejamento/modelos, que serão removidos.` : ''
    if (!confirm(`Excluir a área "${nome}"?${aviso}\n\nO histórico de sessões é mantido.`)) return
    atualizar((d) => {
      d.areas = d.areas.filter((a) => a.id !== id)
      d.plano.forEach((dia) => { dia.blocos = dia.blocos.filter((b) => b.areaId !== id) })
      d.modelos.forEach((m) => { m.blocos = m.blocos.filter((b) => b.areaId !== id) })
    })
  }

  return (
    <div className="pagina">
      <header className="topo">
        <a className="btn-icone" href="#/ajustes" aria-label="Voltar"><Icone nome="volta" /></a>
        <h1>Áreas e tópicos</h1>
      </header>

      {dados.areas.map((a, idx) => {
        const aberto = aberta === a.id
        return (
          <section key={a.id} className="card area-card" style={{ ['--cor' as any]: a.cor }}>
            <button className="area-resumo" onClick={() => { setAberta(aberto ? null : a.id); setNovoTopico('') }} aria-expanded={aberto}>
              <i className="bolinha grande" />
              <div>
                <strong>{a.nome}</strong>
                <div className="muted pequeno">{a.topicos.length} {a.topicos.length === 1 ? 'tópico' : 'tópicos'}{a.repertorio ? ' · liga músicas' : ''}</div>
              </div>
              <span className="seta"><Icone nome={aberto ? 'cima' : 'baixo'} tamanho={18} /></span>
            </button>
            {aberto && (
              <div className="area-edicao">
                <label className="campo">
                  <span>Nome</span>
                  <input value={a.nome} onChange={(e) => atualizar((d) => { d.areas[idx].nome = e.target.value })} />
                </label>
                <div className="campo">
                  <span>Cor</span>
                  <div className="cores">
                    {CORES.map((c) => (
                      <button key={c} className={`cor ${a.cor === c ? 'sel' : ''}`} style={{ background: c }} onClick={() => atualizar((d) => { d.areas[idx].cor = c })} aria-label={`Cor ${c}`} />
                    ))}
                    <input type="color" value={a.cor} onChange={(e) => atualizar((d) => { d.areas[idx].cor = e.target.value })} aria-label="Outra cor" />
                  </div>
                </div>
                <label className="check">
                  <input type="checkbox" checked={!!a.repertorio} onChange={(e) => atualizar((d) => { d.areas[idx].repertorio = e.target.checked })} />
                  Área de repertório (permite escolher uma música no bloco)
                </label>
                <div className="campo">
                  <span>Tópicos / exercícios</span>
                  {a.topicos.map((t, ti) => {
                    const nVar = t.variacoes?.length ?? 0
                    const varAberto = topicoAberto === t.id
                    return (
                      <div key={t.id} className="topico-bloco">
                        <div className="topico-linha">
                          <input value={t.nome} onChange={(e) => atualizar((d) => { d.areas[idx].topicos[ti].nome = e.target.value })} aria-label="Nome do tópico" />
                          <button className="btn-icone" disabled={ti === 0} onClick={() => atualizar((d) => { const l = d.areas[idx].topicos; [l[ti - 1], l[ti]] = [l[ti], l[ti - 1]] })} aria-label="Subir"><Icone nome="cima" tamanho={18} /></button>
                          <button
                            className="btn-icone perigo"
                            onClick={() => (!nVar || confirm(`Remover o tópico "${t.nome}" e suas ${nVar} variações?`)) && atualizar((d) => { d.areas[idx].topicos.splice(ti, 1) })}
                            aria-label="Remover tópico"
                          >
                            <Icone nome="lixo" tamanho={18} />
                          </button>
                        </div>
                        <button className="variacoes-botao" onClick={() => { setTopicoAberto(varAberto ? null : t.id); setNovaVariacao('') }} aria-expanded={varAberto}>
                          {nVar ? `${nVar} ${nVar === 1 ? 'variação' : 'variações'}: ${t.variacoes!.map((v) => v.nome).join(', ')}` : '+ Adicionar variações (ex.: maiores, menores, com 7ª)'}
                        </button>
                        {varAberto && (
                          <div className="variacoes">
                            {t.variacoes?.map((v, vi) => (
                              <div key={v.id} className="topico-linha">
                                <input
                                  value={v.nome}
                                  onChange={(e) => atualizar((d) => { d.areas[idx].topicos[ti].variacoes![vi].nome = e.target.value })}
                                  aria-label="Nome da variação"
                                />
                                <button className="btn-icone" disabled={vi === 0} onClick={() => atualizar((d) => { const l = d.areas[idx].topicos[ti].variacoes!; [l[vi - 1], l[vi]] = [l[vi], l[vi - 1]] })} aria-label="Subir variação"><Icone nome="cima" tamanho={18} /></button>
                                <button className="btn-icone perigo" onClick={() => atualizar((d) => { d.areas[idx].topicos[ti].variacoes!.splice(vi, 1) })} aria-label="Remover variação"><Icone nome="lixo" tamanho={18} /></button>
                              </div>
                            ))}
                            <form
                              className="topico-linha"
                              onSubmit={(e) => {
                                e.preventDefault()
                                if (!novaVariacao.trim()) return
                                atualizar((d) => {
                                  const tp = d.areas[idx].topicos[ti]
                                  tp.variacoes = [...(tp.variacoes ?? []), { id: uid(), nome: novaVariacao.trim() }]
                                })
                                setNovaVariacao('')
                              }}
                            >
                              <input value={novaVariacao} onChange={(e) => setNovaVariacao(e.target.value)} placeholder={`Nova variação de ${t.nome}`} autoFocus />
                              <button className="btn btn-sec" type="submit">Adicionar</button>
                            </form>
                          </div>
                        )}
                      </div>
                    )
                  })}
                  <form
                    className="topico-linha"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!novoTopico.trim()) return
                      atualizar((d) => { d.areas[idx].topicos.push({ id: uid(), nome: novoTopico.trim() }) })
                      setNovoTopico('')
                    }}
                  >
                    <input value={novoTopico} onChange={(e) => setNovoTopico(e.target.value)} placeholder="Novo tópico, ex.: Inversões" />
                    <button className="btn btn-sec" type="submit">Adicionar</button>
                  </form>
                </div>
                <div className="linha-botoes">
                  <button className="btn btn-texto" disabled={idx === 0} onClick={() => atualizar((d) => { [d.areas[idx - 1], d.areas[idx]] = [d.areas[idx], d.areas[idx - 1]] })}>Mover para cima</button>
                  <button className="btn btn-texto perigo" onClick={() => excluir(a.id, a.nome)}><Icone nome="lixo" tamanho={18} /> Excluir área</button>
                </div>
              </div>
            )}
          </section>
        )
      })}
      <button className="btn btn-sec largo" onClick={novaArea}><Icone nome="mais" tamanho={18} /> Nova área</button>
    </div>
  )
}
