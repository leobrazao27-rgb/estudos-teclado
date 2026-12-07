import { useMemo, useState } from 'react'
import { useDados } from '../store/DadosContext'
import { Icone } from '../components/Icone'
import { minutosPlanejadosDia, minutosPorArea, minutosPorDia, planejadoPorArea, sequencias, type FatiaArea } from '../lib/stats'
import { DIAS_CURTOS, MESES, ORDEM_DIAS, fmtDataLonga, fmtHora, fmtMin, inicioSemana, iso, somarDias } from '../lib/util'

export default function Progresso() {
  const { dados } = useDados()
  const hoje = new Date()
  const [periodo, setPeriodo] = useState<'semana' | 'mes'>('semana')
  const [mesVisto, setMesVisto] = useState({ a: hoje.getFullYear(), m: hoje.getMonth() })
  const [diaSel, setDiaSel] = useState<string | null>(null)

  const porDia = useMemo(() => minutosPorDia(dados.sessoes), [dados.sessoes])
  const seq = sequencias(porDia, hoje)
  const ini = inicioSemana(hoje)
  const semanaDe = iso(ini), semanaAte = iso(somarDias(ini, 6))
  const mesDe = iso(new Date(hoje.getFullYear(), hoje.getMonth(), 1))
  const mesAte = iso(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0))
  const fatias = minutosPorArea(dados.sessoes, dados.areas, periodo === 'semana' ? semanaDe : mesDe, periodo === 'semana' ? semanaAte : mesAte)
  const totalPeriodo = fatias.reduce((t, f) => t + f.min, 0)
  const diasNoMes = [...porDia.entries()].filter(([k, v]) => k >= mesDe && k <= mesAte && v >= 1).length

  return (
    <div className="pagina">
      <header className="topo"><h1>Progresso</h1></header>

      <div className="stats-grade">
        <div className="stat"><small>Sequência atual</small><strong><Icone nome="fogo" tamanho={18} /> {seq.atual}</strong><small>{seq.atual === 1 ? 'dia' : 'dias'} seguidos</small></div>
        <div className="stat"><small>Maior sequência</small><strong>{seq.maior}</strong><small>dias</small></div>
        <div className="stat"><small>Dias no mês</small><strong>{diasNoMes}</strong><small>de {hoje.getDate()} até hoje</small></div>
        <div className="stat"><small>Total no mês</small><strong>{fmtMin([...porDia.entries()].filter(([k]) => k >= mesDe && k <= mesAte).reduce((t, [, v]) => t + v, 0))}</strong></div>
      </div>

      <section className="card">
        <div className="secao-cabecalho">
          <h2>Minutos por área</h2>
          <div className="segmentado">
            <button className={periodo === 'semana' ? 'ativo' : ''} onClick={() => setPeriodo('semana')}>Semana</button>
            <button className={periodo === 'mes' ? 'ativo' : ''} onClick={() => setPeriodo('mes')}>Mês</button>
          </div>
        </div>
        {fatias.length ? (
          <>
            <Barras fatias={fatias} />
            <p className="muted pequeno">Total: {fmtMin(totalPeriodo)}</p>
          </>
        ) : (
          <p className="muted">Nenhum estudo registrado {periodo === 'semana' ? 'nesta semana' : 'neste mês'} ainda.</p>
        )}
      </section>

      <Calendario porDia={porDia} mes={mesVisto} setMes={setMesVisto} diaSel={diaSel} setDiaSel={setDiaSel} />
      {diaSel && <ListaSessoes filtro={diaSel} titulo={fmtDataLonga(diaSel)} />}

      <PlanejadoRealizado porDia={porDia} semanaDe={semanaDe} semanaAte={semanaAte} />

      <ListaSessoes titulo="Histórico de sessões" />
    </div>
  )
}

function Barras({ fatias, max }: { fatias: FatiaArea[]; max?: number }) {
  const m = max ?? Math.max(...fatias.map((f) => f.min), 1)
  return (
    <div className="barras">
      {fatias.map((f) => (
        <div key={f.id} className="barra-linha">
          <span className="barra-nome">{f.nome}</span>
          <div className="barra-trilho"><div className="barra" style={{ width: `${(f.min / m) * 100}%`, background: f.cor }} /></div>
          <span className="barra-valor">{fmtMin(f.min)}</span>
        </div>
      ))}
    </div>
  )
}

function Calendario({ porDia, mes, setMes, diaSel, setDiaSel }: {
  porDia: Map<string, number>
  mes: { a: number; m: number }
  setMes: (x: { a: number; m: number }) => void
  diaSel: string | null
  setDiaSel: (x: string | null) => void
}) {
  const primeiro = new Date(mes.a, mes.m, 1)
  const ultimo = new Date(mes.a, mes.m + 1, 0).getDate()
  const vazios = (primeiro.getDay() + 6) % 7
  const hojeIso = iso()
  const nivel = (min: number) => (min <= 0 ? 0 : min < 15 ? 1 : min < 30 ? 2 : min < 60 ? 3 : 4)
  const mudar = (d: number) => {
    const n = new Date(mes.a, mes.m + d, 1)
    setMes({ a: n.getFullYear(), m: n.getMonth() })
    setDiaSel(null)
  }
  const estudados = Array.from({ length: ultimo }, (_, i) => porDia.get(iso(new Date(mes.a, mes.m, i + 1))) ?? 0).filter((v) => v >= 1).length

  return (
    <section className="card">
      <div className="secao-cabecalho">
        <button className="btn-icone" onClick={() => mudar(-1)} aria-label="Mês anterior"><Icone nome="volta" /></button>
        <h2 className="centro">{MESES[mes.m]} {mes.a}</h2>
        <button className="btn-icone girado" onClick={() => mudar(1)} aria-label="Próximo mês"><Icone nome="volta" /></button>
      </div>
      <div className="calendario">
        {ORDEM_DIAS.map((d) => <span key={d} className="cal-cab">{DIAS_CURTOS[d][0]}</span>)}
        {Array.from({ length: vazios }, (_, i) => <span key={`v${i}`} />)}
        {Array.from({ length: ultimo }, (_, i) => {
          const k = iso(new Date(mes.a, mes.m, i + 1))
          const min = porDia.get(k) ?? 0
          return (
            <button
              key={k}
              className={`cal-dia n${nivel(min)} ${k === hojeIso ? 'hoje' : ''} ${k === diaSel ? 'sel' : ''}`}
              onClick={() => setDiaSel(k === diaSel || min <= 0 ? null : k)}
              title={min ? fmtMin(min) : 'sem estudo'}
              aria-label={`${i + 1}: ${min ? fmtMin(min) : 'sem estudo'}`}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
      <div className="cal-legenda muted pequeno">
        <span>{estudados} {estudados === 1 ? 'dia estudado' : 'dias estudados'}</span>
        <span className="cal-escala">menos {[0, 1, 2, 3, 4].map((n) => <i key={n} className={`n${n}`} />)} mais</span>
      </div>
    </section>
  )
}

function PlanejadoRealizado({ porDia, semanaDe, semanaAte }: { porDia: Map<string, number>; semanaDe: string; semanaAte: string }) {
  const { dados } = useDados()
  const ini = inicioSemana(new Date())
  const hojeIso = iso()
  const linhas = ORDEM_DIAS.map((d, i) => {
    const data = iso(somarDias(ini, i))
    return { d, data, plan: minutosPlanejadosDia(dados.plano[d]), real: porDia.get(data) ?? 0 }
  })
  const max = Math.max(1, ...linhas.flatMap((l) => [l.plan, l.real]))
  const totPlan = linhas.reduce((t, l) => t + l.plan, 0)
  const totReal = linhas.reduce((t, l) => t + l.real, 0)
  const planArea = planejadoPorArea(dados.plano, dados.areas)
  const realArea = minutosPorArea(dados.sessoes, dados.areas, semanaDe, semanaAte)
  const ids = [...new Set([...planArea.map((f) => f.id), ...realArea.map((f) => f.id)])]

  return (
    <section className="card">
      <h2>Planejado x realizado (esta semana)</h2>
      <div className="pr-total">
        <div><small className="muted">Planejado</small><strong>{fmtMin(totPlan)}</strong></div>
        <div><small className="muted">Realizado</small><strong>{fmtMin(totReal)}</strong></div>
        <div><small className="muted">Cumprido</small><strong>{totPlan ? Math.round((totReal / totPlan) * 100) : 0}%</strong></div>
      </div>
      <div className="pr-dias">
        {linhas.map((l) => (
          <div key={l.d} className={`pr-dia ${l.data === hojeIso ? 'hoje' : ''} ${l.data > hojeIso ? 'futuro' : ''}`}>
            <div className="pr-colunas">
              <div className="pr-plan" style={{ height: `${(l.plan / max) * 100}%` }} title={`Planejado: ${fmtMin(l.plan)}`} />
              <div className="pr-real" style={{ height: `${(l.real / max) * 100}%` }} title={`Realizado: ${fmtMin(l.real)}`} />
            </div>
            <span>{DIAS_CURTOS[l.d]}</span>
          </div>
        ))}
      </div>
      <div className="legenda muted pequeno"><span><i className="pr-plan" /> planejado</span><span><i className="pr-real" /> realizado</span></div>
      {ids.length > 0 && (
        <table className="tabela">
          <thead><tr><th>Área</th><th>Plan.</th><th>Real</th></tr></thead>
          <tbody>
            {ids.map((id) => {
              const p = planArea.find((f) => f.id === id), r = realArea.find((f) => f.id === id)
              const nome = p?.nome ?? r?.nome, cor = p?.cor ?? r?.cor
              const ok = p && r && r.min >= p.min
              return (
                <tr key={id}>
                  <td><i className="bolinha" style={{ background: cor }} />{nome}</td>
                  <td>{fmtMin(p?.min ?? 0)}</td>
                  <td className={ok ? 'ok' : ''}>{fmtMin(r?.min ?? 0)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}

function ListaSessoes({ filtro, titulo }: { filtro?: string; titulo: string }) {
  const { dados, atualizar } = useDados()
  const [limite, setLimite] = useState(15)
  const [aberta, setAberta] = useState<string | null>(null)
  const lista = [...dados.sessoes].filter((s) => !filtro || s.data === filtro).sort((a, b) => b.inicio.localeCompare(a.inicio))
  const tipos = { plano: 'Planejada', avulsa: 'Avulsa', livre: 'Livre' }

  return (
    <section className="secao">
      <h2>{titulo}</h2>
      {!lista.length && <p className="muted">Nenhuma sessão registrada ainda. Ao terminar um estudo, ele aparece aqui.</p>}
      {lista.slice(0, limite).map((s) => {
        const total = s.blocos.reduce((t, b) => t + b.segundos, 0) / 60
        const notas = s.blocos.filter((b) => b.nota).length
        return (
          <div key={s.id} className="card sessao-item">
            <button className="sessao-resumo" onClick={() => setAberta(aberta === s.id ? null : s.id)} aria-expanded={aberta === s.id}>
              <div>
                <strong>{fmtDataLonga(s.data)}</strong>
                <div className="muted pequeno">{fmtHora(s.inicio)}–{fmtHora(s.fim)} · {tipos[s.tipo]}{notas ? ` · ${notas} ${notas === 1 ? 'nota' : 'notas'}` : ''}</div>
              </div>
              <span className="sessao-total">{fmtMin(total)}</span>
            </button>
            <div className="mini-barra">
              {s.blocos.map((b, i) => <span key={i} style={{ flexGrow: b.segundos, background: dados.areas.find((a) => a.id === b.areaId)?.cor ?? b.cor }} />)}
            </div>
            {aberta === s.id && (
              <div className="sessao-detalhe">
                {s.blocos.map((b, i) => {
                  const a = dados.areas.find((x) => x.id === b.areaId)
                  return (
                    <div key={i} className="detalhe-bloco" style={{ ['--cor' as any]: a?.cor ?? b.cor }}>
                      <div>
                        <i />
                        <strong>{a?.nome ?? b.areaNome}</strong>
                        {b.topicoNome && <span className="muted"> · {b.topicoNome}{b.variacaoNome ? ` · ${b.variacaoNome}` : ''}</span>}
                        {b.musicaNome && <span className="muted"> · {b.musicaNome}</span>}
                        <span className="direita">
                          {fmtMin(b.segundos / 60)}{b.planejadoMin > 0 && <span className="muted"> / {b.planejadoMin}</span>}
                          {b.pulado && <span className="tag">pulado</span>}
                        </span>
                      </div>
                      {b.nota && <p className="nota">“{b.nota}”</p>}
                    </div>
                  )
                })}
                <button
                  className="btn btn-texto perigo"
                  onClick={() => confirm('Excluir esta sessão do histórico?') && atualizar((d) => { d.sessoes = d.sessoes.filter((x) => x.id !== s.id) })}
                >
                  <Icone nome="lixo" tamanho={18} /> Excluir sessão
                </button>
              </div>
            )}
          </div>
        )
      })}
      {lista.length > limite && <button className="btn btn-sec largo" onClick={() => setLimite(limite + 15)}>Ver mais</button>}
    </section>
  )
}
