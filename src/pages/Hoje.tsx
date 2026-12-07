import { useEffect, useMemo, useState } from 'react'
import type { Bloco, SessaoAtiva } from '../types'
import { useDados } from '../store/DadosContext'
import { useMotor } from '../store/MotorSessao'
import { BlocosEditor, ChipsBlocos } from '../components/BlocosEditor'
import { MetronomoPainel } from '../components/MetronomoPainel'
import { Icone } from '../components/Icone'
import { desbloquearAudio } from '../lib/audio'
import * as S from '../lib/sessao'
import { minutosPlanejadosDia, minutosPorDia, sequencias } from '../lib/stats'
import { rotuloTopico } from '../lib/nomes'
import { fmtDataLonga, fmtMin, fmtRelogio, iso, uid } from '../lib/util'

export default function Hoje() {
  const { dados } = useDados()
  const etapa = !dados.ativa ? 'inicio' : dados.ativa.concluida ? 'resumo' : 'cronometro'
  useEffect(() => { window.scrollTo(0, 0) }, [etapa])
  if (dados.ativa) return dados.ativa.concluida ? <Resumo s={dados.ativa} /> : <Cronometro s={dados.ativa} />
  return <Inicio />
}

/* ---------------- Tela inicial ---------------- */
function Inicio() {
  const { dados, atualizar } = useDados()
  const hoje = new Date()
  const dia = dados.plano[hoje.getDay()]
  const [montando, setMontando] = useState<null | { tipo: 'plano' | 'avulsa'; blocos: Bloco[] }>(null)
  const [livreArea, setLivreArea] = useState(dados.areas[0]?.id ?? '')
  const [livreTopico, setLivreTopico] = useState('')
  const [livreVariacao, setLivreVariacao] = useState('')

  const porDia = useMemo(() => minutosPorDia(dados.sessoes), [dados.sessoes])
  const seq = sequencias(porDia)
  const estudadoHoje = porDia.get(iso()) ?? 0

  const comecar = (tipo: 'plano' | 'avulsa' | 'livre', blocos: Bloco[]) => {
    const validos = blocos.filter((b) => dados.areas.some((a) => a.id === b.areaId) && (tipo === 'livre' || b.minutos > 0))
    if (!validos.length) return alert('Adicione pelo menos um bloco.')
    desbloquearAudio()
    atualizar((d) => {
      d.ativa = S.criarSessao(tipo, validos)
      S.iniciar(d.ativa, Date.now())
    })
  }
  const copiar = (bs: Bloco[]) => bs.map((b) => ({ ...b, id: uid() }))
  const areaLivre = dados.areas.find((a) => a.id === livreArea)
  const topicoLivre = areaLivre?.topicos.find((t) => t.id === livreTopico)
  useEffect(() => { window.scrollTo(0, 0) }, [!!montando])

  if (montando) {
    const total = montando.blocos.reduce((t, b) => t + b.minutos, 0)
    return (
      <div className="pagina">
        <header className="topo">
          <button className="btn-icone" onClick={() => setMontando(null)} aria-label="Voltar"><Icone nome="volta" /></button>
          <h1>{montando.tipo === 'plano' ? 'Ajustar sessão de hoje' : 'Sessão avulsa'}</h1>
        </header>
        {dados.modelos.length > 0 && (
          <div className="card">
            <label className="rotulo">Carregar um modelo</label>
            <select
              value=""
              onChange={(e) => {
                const m = dados.modelos.find((x) => x.id === e.target.value)
                if (m) setMontando({ ...montando, blocos: copiar(m.blocos) })
              }}
            >
              <option value="">Escolher modelo…</option>
              {dados.modelos.map((m) => (
                <option key={m.id} value={m.id}>{m.nome}</option>
              ))}
            </select>
          </div>
        )}
        <div className="card">
          <BlocosEditor blocos={montando.blocos} onChange={(blocos) => setMontando({ ...montando, blocos })} />
        </div>
        <p className="muted centro">Total: <strong>{fmtMin(total)}</strong> · as mudanças valem só para esta sessão</p>
        <button className="btn btn-pri largo grande" onClick={() => comecar(montando.tipo, montando.blocos)}>
          <Icone nome="play" /> Começar
        </button>
      </div>
    )
  }

  return (
    <div className="pagina">
      <header className="topo">
        <div>
          <h1>Estudar hoje</h1>
          <p className="muted">{fmtDataLonga(iso(hoje))}</p>
        </div>
      </header>

      <div className="stats-linha">
        <div className="stat"><small>Estudado hoje</small><strong>{fmtMin(estudadoHoje)}</strong></div>
        <div className="stat"><small>Sequência</small><strong><Icone nome="fogo" tamanho={18} /> {seq.atual} {seq.atual === 1 ? 'dia' : 'dias'}</strong></div>
      </div>

      <section className="card destaque">
        <h2>Sessão planejada</h2>
        {dia.ativo && dia.blocos.length ? (
          <>
            <ChipsBlocos blocos={dia.blocos} />
            <p className="muted">Total: {fmtMin(minutosPlanejadosDia(dia))}</p>
            <button className="btn btn-pri largo grande" onClick={() => comecar('plano', dia.blocos)}>
              <Icone nome="play" /> Começar sessão de hoje
            </button>
            <button className="btn btn-sec largo" onClick={() => setMontando({ tipo: 'plano', blocos: copiar(dia.blocos) })}>
              Ajustar antes de começar
            </button>
          </>
        ) : (
          <p className="muted">
            {dia.ativo ? 'Hoje está marcado como dia de estudo, mas sem blocos.' : 'Hoje não está marcado como dia de estudo.'}{' '}
            <a href="#/semana">Planejar a semana</a>
          </p>
        )}
      </section>

      <section className="card">
        <h2>Sessão avulsa</h2>
        <p className="muted">Monte na hora o que vai estudar agora.</p>
        <button className="btn btn-sec largo" onClick={() => setMontando({ tipo: 'avulsa', blocos: [] })}>
          <Icone nome="mais" tamanho={18} /> Montar sessão avulsa
        </button>
      </section>

      <section className="card">
        <h2>Cronômetro livre</h2>
        <p className="muted">Contagem progressiva, sem plano. Dá para trocar de área no meio.</p>
        <div className="linha-campos">
          <select value={livreArea} onChange={(e) => { setLivreArea(e.target.value); setLivreTopico(''); setLivreVariacao('') }} aria-label="Área">
            {dados.areas.map((a) => (
              <option key={a.id} value={a.id}>{a.nome}</option>
            ))}
          </select>
          {areaLivre && areaLivre.topicos.length > 0 && (
            <select value={livreTopico} onChange={(e) => { setLivreTopico(e.target.value); setLivreVariacao('') }} aria-label="Tópico">
              <option value="">Tópico (opcional)</option>
              {areaLivre.topicos.map((t) => (
                <option key={t.id} value={t.id}>{t.nome}</option>
              ))}
            </select>
          )}
          {topicoLivre?.variacoes && topicoLivre.variacoes.length > 0 && (
            <select value={livreVariacao} onChange={(e) => setLivreVariacao(e.target.value)} aria-label="Variação">
              <option value="">{topicoLivre.nome}: todas / livre</option>
              {topicoLivre.variacoes.map((v) => (
                <option key={v.id} value={v.id}>{v.nome}</option>
              ))}
            </select>
          )}
        </div>
        <button
          className="btn btn-sec largo"
          onClick={() => comecar('livre', [{ id: uid(), areaId: livreArea, topicoId: livreTopico || undefined, variacaoId: livreVariacao || undefined, minutos: 0 }])}
        >
          <Icone nome="hoje" tamanho={18} /> Iniciar cronômetro livre
        </button>
      </section>
    </div>
  )
}

/* ---------------- Cronômetro ---------------- */
function Cronometro({ s }: { s: SessaoAtiva }) {
  const { dados, atualizar } = useDados()
  const { agora } = useMotor()
  const [verMet, setVerMet] = useState(false)
  const [notaAberta, setNotaAberta] = useState<number | null>(null)
  const [trocarPara, setTrocarPara] = useState('')

  const b = S.blocoAtual(s)
  const area = dados.areas.find((a) => a.id === b.areaId)
  const topico = rotuloTopico(area, b.topicoId, b.variacaoId)
  const musica = dados.musicas.find((m) => m.id === b.musicaId)
  const livre = s.tipo === 'livre'
  const rodando = s.rodandoDesde != null
  const dec = S.decorrido(s, agora)
  const dur = b.minutos * 60
  const restante = Math.max(0, dur - dec)
  const totalPlan = S.totalPlanejadoSeg(s)
  const totalEst = S.totalEstudadoSeg(s, agora)
  const cor = area?.cor ?? '#888'

  const agir = (fn: (x: SessaoAtiva, agora: number) => void) => atualizar((d) => d.ativa && fn(d.ativa, Date.now()))
  const indiceNota = notaAberta ?? s.notaPara

  return (
    <div className="pagina cronometro" style={{ ['--cor' as any]: cor }}>
      {!livre && (
        <div className="sessao-barra" role="progressbar" aria-valuenow={Math.round((totalEst / (totalPlan || 1)) * 100)}>
          {s.blocos.map((x, i) => {
            const c = dados.areas.find((a) => a.id === x.areaId)?.cor ?? '#888'
            const seg = S.segundosBloco(s, i, agora)
            return (
              <div key={x.id} className="seg" style={{ flexGrow: x.minutos, ['--c' as any]: c }}>
                <div className="seg-cheio" style={{ width: `${Math.min(100, (seg / (x.minutos * 60 || 1)) * 100)}%` }} />
              </div>
            )
          })}
        </div>
      )}
      <div className="sessao-info muted">
        {livre ? (
          <span>Cronômetro livre · total {fmtRelogio(totalEst)}</span>
        ) : (
          <>
            <span>Bloco {s.indice + 1} de {s.blocos.length}</span>
            <span>Restam {fmtMin(Math.max(0, (totalPlan - totalEst) / 60))} de {fmtMin(totalPlan / 60)}</span>
          </>
        )}
      </div>

      <section className="relogio-card">
        <div className="relogio-area">{area?.nome ?? 'Área removida'}</div>
        {(topico || musica) && (
          <div className="relogio-topico">
            {topico}
            {topico && musica ? ' · ' : ''}
            {musica && `${musica.nome}${musica.tom ? ` (${musica.tom})` : ''}${musica.bpm ? ` · ${musica.bpm} BPM` : ''}`}
          </div>
        )}
        <div className={`relogio ${rodando ? '' : 'pausado'}`}>{fmtRelogio(livre ? dec : Math.ceil(restante))}</div>
        {!livre && (
          <div className="relogio-progresso"><div style={{ width: `${Math.min(100, (dec / (dur || 1)) * 100)}%` }} /></div>
        )}
        <div className="muted pequeno">{rodando ? (livre ? 'contando…' : `de ${b.minutos} min`) : 'pausado'}</div>
      </section>

      <div className="controles">
        <button
          className="btn btn-pri controle-principal"
          onClick={() => {
            desbloquearAudio()
            agir(rodando ? S.pausar : S.iniciar)
          }}
        >
          <Icone nome={rodando ? 'pause' : 'play'} tamanho={28} /> {rodando ? 'Pausar' : 'Iniciar'}
        </button>
        <div className="controles-sec">
          {!livre && (
            <>
              <button className="btn btn-sec" onClick={() => agir(S.pular)}><Icone nome="pular" tamanho={18} /> Pular</button>
              <button className="btn btn-sec" onClick={() => agir((x) => S.maisCinco(x))}><Icone nome="mais" tamanho={18} /> 5 min</button>
            </>
          )}
          <button className="btn btn-sec" onClick={() => setNotaAberta(s.indice)}><Icone nome="nota" tamanho={18} /> Anotar</button>
          <button
            className="btn btn-perigo"
            onClick={() => confirm('Encerrar a sessão agora? O tempo estudado até aqui será registrado.') && agir(S.encerrar)}
          >
            <Icone nome="stop" tamanho={18} /> Encerrar
          </button>
        </div>
        <button
          className="btn btn-texto perigo"
          onClick={() =>
            confirm('Cancelar esta sessão?\n\nEla será descartada e NÃO vai para o histórico.') && atualizar((d) => { d.ativa = null })
          }
        >
          <Icone nome="x" tamanho={18} /> Cancelar sessão (não salvar)
        </button>
      </div>

      {indiceNota != null && s.blocos[indiceNota] && (
        <NotaBloco
          key={`${indiceNota}-${s.blocos[indiceNota].id}`}
          titulo={`${indiceNota === s.indice && notaAberta != null ? 'Anotação' : 'Como foi'}: ${dados.areas.find((a) => a.id === s.blocos[indiceNota].areaId)?.nome ?? 'bloco'}`}
          inicial={s.blocos[indiceNota].nota}
          onSalvar={(txt) => {
            atualizar((d) => {
              if (!d.ativa) return
              d.ativa.blocos[indiceNota].nota = txt
              if (d.ativa.notaPara === indiceNota) d.ativa.notaPara = null
            })
            setNotaAberta(null)
          }}
          onFechar={() => {
            atualizar((d) => {
              if (d.ativa && d.ativa.notaPara === indiceNota) d.ativa.notaPara = null
            })
            setNotaAberta(null)
          }}
        />
      )}

      {livre && (
        <section className="card">
          <h2>Trocar de área</h2>
          <div className="linha-campos">
            <select value={trocarPara} onChange={(e) => setTrocarPara(e.target.value)} aria-label="Nova área">
              <option value="">Escolher área…</option>
              {dados.areas.filter((a) => a.id !== b.areaId).map((a) => (
                <option key={a.id} value={a.id}>{a.nome}</option>
              ))}
            </select>
            <button
              className="btn btn-sec"
              disabled={!trocarPara}
              onClick={() => {
                agir((x, t) => S.trocarAreaLivre(x, t, trocarPara))
                setTrocarPara('')
              }}
            >
              Trocar
            </button>
          </div>
        </section>
      )}

      {!livre && s.indice + 1 < s.blocos.length && (
        <section className="card">
          <h2>Próximos</h2>
          <ul className="lista-proximos">
            {s.blocos.slice(s.indice + 1).map((x) => {
              const a = dados.areas.find((y) => y.id === x.areaId)
              const t = rotuloTopico(a, x.topicoId, x.variacaoId)
              return (
                <li key={x.id} style={{ ['--cor' as any]: a?.cor ?? '#888' }}>
                  <i />
                  <span>{a?.nome}{t ? ` · ${t}` : ''}</span>
                  <span className="muted">{x.minutos} min</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="card">
        <button className="cabecalho-dobra" onClick={() => setVerMet(!verMet)} aria-expanded={verMet}>
          <Icone nome="metronomo" tamanho={20} /> Metrônomo
          <span className="seta"><Icone nome={verMet ? 'cima' : 'baixo'} tamanho={18} /></span>
        </button>
        {verMet && <MetronomoPainel bpmSugerido={musica?.bpm} origem={musica?.bpm ? musica.nome : undefined} />}
      </section>
    </div>
  )
}

function NotaBloco({ titulo, inicial, onSalvar, onFechar }: { titulo: string; inicial: string; onSalvar: (t: string) => void; onFechar: () => void }) {
  const [txt, setTxt] = useState(inicial)
  return (
    <section className="card nota-card">
      <h2>{titulo}</h2>
      <textarea
        rows={2}
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
        placeholder='Ex.: "inversões em Ré ok a 80 BPM"'
        autoFocus
      />
      <div className="linha-botoes">
        <button className="btn btn-sec" onClick={onFechar}>Agora não</button>
        <button className="btn btn-pri" onClick={() => onSalvar(txt.trim())}><Icone nome="check" tamanho={18} /> Salvar nota</button>
      </div>
    </section>
  )
}

/* ---------------- Resumo ao terminar ---------------- */
function Resumo({ s }: { s: SessaoAtiva }) {
  const { dados, atualizar } = useDados()
  const total = s.blocos.reduce((t, b) => t + b.seg, 0)
  const salvar = () =>
    atualizar((d) => {
      if (!d.ativa) return
      const reg = S.paraRegistro(d.ativa, d)
      if (reg.blocos.length) d.sessoes.push(reg)
      d.ativa = null
    })
  return (
    <div className="pagina">
      <header className="topo"><h1>Sessão concluída</h1></header>
      <div className="stats-linha">
        <div className="stat"><small>Tempo estudado</small><strong>{fmtMin(total / 60)}</strong></div>
        {s.tipo !== 'livre' && (
          <div className="stat"><small>Planejado</small><strong>{fmtMin(s.blocos.reduce((t, b) => t + b.planejadoMin, 0))}</strong></div>
        )}
      </div>
      <section className="card">
        <h2>Blocos e anotações</h2>
        <div className="resumo-blocos">
          {s.blocos.map((b, i) => {
            const a = dados.areas.find((x) => x.id === b.areaId)
            const t = rotuloTopico(a, b.topicoId, b.variacaoId)
            return (
              <div key={b.id} className="resumo-bloco" style={{ ['--cor' as any]: a?.cor ?? '#888' }}>
                <div className="resumo-topo">
                  <i />
                  <strong>{a?.nome ?? 'Área removida'}</strong>
                  {t && <span className="muted"> · {t}</span>}
                  <span className="direita">
                    {fmtMin(b.seg / 60)}
                    {b.planejadoMin > 0 && <span className="muted"> / {b.planejadoMin}</span>}
                    {b.status === 'pulado' && <span className="tag">pulado</span>}
                  </span>
                </div>
                <textarea
                  rows={1}
                  value={b.nota}
                  placeholder="Anotação (opcional)"
                  onChange={(e) => atualizar((d) => { if (d.ativa) d.ativa.blocos[i].nota = e.target.value })}
                />
              </div>
            )
          })}
        </div>
      </section>
      <button className="btn btn-pri largo grande" onClick={salvar}><Icone nome="check" /> Salvar no histórico</button>
      <button
        className="btn btn-texto largo perigo"
        onClick={() => confirm('Descartar esta sessão? Ela não será registrada.') && atualizar((d) => { d.ativa = null })}
      >
        Descartar sessão
      </button>
    </div>
  )
}
