// Lógica pura da sessão em andamento. Todas as funções recebem uma cópia mutável.
import type { Bloco, BlocoAtivo, Dados, RegistroBloco, Sessao, SessaoAtiva, TipoSessao } from '../types'
import { iso, uid } from './util'

export function criarSessao(tipo: TipoSessao, blocos: Bloco[]): SessaoAtiva {
  return {
    id: uid(),
    tipo,
    inicio: Date.now(),
    blocos: blocos.map(
      (b, i): BlocoAtivo => ({
        id: uid(),
        areaId: b.areaId,
        topicoId: b.topicoId,
        variacaoId: b.variacaoId,
        musicaId: b.musicaId,
        minutos: tipo === 'livre' ? 0 : b.minutos,
        planejadoMin: tipo === 'livre' ? 0 : b.minutos,
        seg: 0,
        nota: '',
        status: i === 0 ? 'atual' : 'pendente',
      }),
    ),
    indice: 0,
    rodandoDesde: null,
    concluida: false,
    notaPara: null,
  }
}

export const blocoAtual = (s: SessaoAtiva) => s.blocos[s.indice]

/** Segundos decorridos no bloco atual. */
export function decorrido(s: SessaoAtiva, agora: number) {
  const b = blocoAtual(s)
  if (!b) return 0
  return b.seg + (s.rodandoDesde != null ? Math.max(0, agora - s.rodandoDesde) / 1000 : 0)
}

/** Segundos realmente estudados em um bloco qualquer. */
export function segundosBloco(s: SessaoAtiva, i: number, agora: number) {
  return i === s.indice && !s.concluida ? decorrido(s, agora) : s.blocos[i].seg
}

export const totalPlanejadoSeg = (s: SessaoAtiva) => s.blocos.reduce((t, b) => t + b.minutos * 60, 0)
export const totalEstudadoSeg = (s: SessaoAtiva, agora: number) => s.blocos.reduce((t, _, i) => t + segundosBloco(s, i, agora), 0)

/**
 * Fecha blocos cujo tempo acabou. Se o avanço automático estiver ligado, o próximo bloco
 * começa exatamente no instante em que o anterior terminou (funciona mesmo com a aba em segundo plano).
 * Retorna os índices dos blocos que terminaram.
 */
export function avancarSeTerminou(s: SessaoAtiva, agora: number, auto: boolean): number[] {
  const terminados: number[] = []
  while (!s.concluida && s.rodandoDesde != null) {
    const b = blocoAtual(s)
    if (!b || b.minutos <= 0) break
    const dur = b.minutos * 60
    if (decorrido(s, agora) < dur) break
    const fimEm = s.rodandoDesde + (dur - b.seg) * 1000
    b.seg = dur
    b.status = 'feito'
    terminados.push(s.indice)
    s.notaPara = s.indice
    if (s.indice + 1 >= s.blocos.length) {
      s.concluida = true
      s.rodandoDesde = null
      break
    }
    s.indice++
    s.blocos[s.indice].status = 'atual'
    s.rodandoDesde = auto ? fimEm : null
  }
  return terminados
}

export function iniciar(s: SessaoAtiva, agora: number) {
  if (s.concluida || s.rodandoDesde != null) return
  s.rodandoDesde = agora
}

export function pausar(s: SessaoAtiva, agora: number) {
  if (s.rodandoDesde == null) return
  blocoAtual(s).seg = decorrido(s, agora)
  s.rodandoDesde = null
}

export function pular(s: SessaoAtiva, agora: number) {
  if (s.concluida) return
  const rodando = s.rodandoDesde != null
  const b = blocoAtual(s)
  b.seg = decorrido(s, agora)
  b.status = 'pulado'
  if (s.indice + 1 >= s.blocos.length) {
    s.concluida = true
    s.rodandoDesde = null
    return
  }
  s.indice++
  s.blocos[s.indice].status = 'atual'
  s.rodandoDesde = rodando ? agora : null
}

export function maisCinco(s: SessaoAtiva) {
  const b = blocoAtual(s)
  if (b && b.minutos > 0) b.minutos += 5
}

export function encerrar(s: SessaoAtiva, agora: number) {
  if (!s.concluida) {
    const b = blocoAtual(s)
    if (b) {
      b.seg = decorrido(s, agora)
      if (b.status === 'atual') b.status = b.seg > 0 ? 'feito' : 'pulado'
    }
  }
  s.concluida = true
  s.rodandoDesde = null
}

/** Cronômetro livre: fecha o bloco atual e abre outro com outra área, mantendo o relógio. */
export function trocarAreaLivre(s: SessaoAtiva, agora: number, areaId: string, topicoId?: string, variacaoId?: string) {
  const rodando = s.rodandoDesde != null
  const b = blocoAtual(s)
  b.seg = decorrido(s, agora)
  b.status = 'feito'
  if (b.seg < 1) s.blocos.splice(s.indice, 1)
  s.blocos.push({ id: uid(), areaId, topicoId, variacaoId, minutos: 0, planejadoMin: 0, seg: 0, nota: '', status: 'atual' })
  s.indice = s.blocos.length - 1
  s.rodandoDesde = rodando ? agora : null
}

/** Converte a sessão em andamento no registro do histórico. */
export function paraRegistro(s: SessaoAtiva, d: Dados): Sessao {
  const blocos: RegistroBloco[] = s.blocos
    .filter((b) => b.seg >= 1 || b.nota.trim())
    .map((b) => {
      const area = d.areas.find((a) => a.id === b.areaId)
      const topico = area?.topicos.find((t) => t.id === b.topicoId)
      const variacao = topico?.variacoes?.find((v) => v.id === b.variacaoId)
      const musica = d.musicas.find((m) => m.id === b.musicaId)
      return {
        areaId: b.areaId,
        areaNome: area?.nome ?? 'Área removida',
        cor: area?.cor ?? '#888888',
        ...(topico ? { topicoId: topico.id, topicoNome: topico.nome } : {}),
        ...(variacao ? { variacaoId: variacao.id, variacaoNome: variacao.nome } : {}),
        ...(musica ? { musicaId: musica.id, musicaNome: musica.nome } : {}),
        planejadoMin: b.planejadoMin,
        segundos: Math.round(b.seg),
        nota: b.nota.trim(),
        pulado: b.status === 'pulado',
      }
    })
  return {
    id: s.id,
    data: iso(new Date(s.inicio)),
    inicio: new Date(s.inicio).toISOString(),
    fim: new Date().toISOString(),
    tipo: s.tipo,
    blocos,
  }
}
