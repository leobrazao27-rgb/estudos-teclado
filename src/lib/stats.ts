import type { Area, DiaPlano, Sessao } from '../types'
import { deISO, iso, somarDias } from './util'

export interface FatiaArea { id: string; nome: string; cor: string; min: number }

const minSessao = (s: Sessao) => s.blocos.reduce((t, b) => t + b.segundos, 0) / 60

/** Minutos por área entre as datas (inclusive), usando nome/cor atuais quando a área ainda existe. */
export function minutosPorArea(sessoes: Sessao[], areas: Area[], de: string, ate: string): FatiaArea[] {
  const mapa = new Map<string, FatiaArea>()
  for (const s of sessoes) {
    if (s.data < de || s.data > ate) continue
    for (const b of s.blocos) {
      const a = areas.find((x) => x.id === b.areaId)
      const atual = mapa.get(b.areaId) ?? { id: b.areaId, nome: a?.nome ?? b.areaNome, cor: a?.cor ?? b.cor, min: 0 }
      atual.min += b.segundos / 60
      mapa.set(b.areaId, atual)
    }
  }
  return [...mapa.values()].sort((x, y) => y.min - x.min)
}

export function minutosPorDia(sessoes: Sessao[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const s of sessoes) m.set(s.data, (m.get(s.data) ?? 0) + minSessao(s))
  return m
}

/** Sequência atual (conta hoje ou, se ainda não estudou hoje, até ontem) e a maior sequência. */
export function sequencias(porDia: Map<string, number>, hoje = new Date()) {
  const estudou = (d: Date) => (porDia.get(iso(d)) ?? 0) >= 1
  let atual = 0
  let d = estudou(hoje) ? hoje : somarDias(hoje, -1)
  while (estudou(d)) {
    atual++
    d = somarDias(d, -1)
  }
  const dias = [...porDia.entries()].filter(([, m]) => m >= 1).map(([k]) => k).sort()
  let maior = 0, corrida = 0, anterior: string | null = null
  for (const k of dias) {
    corrida = anterior && iso(somarDias(deISO(anterior), 1)) === k ? corrida + 1 : 1
    maior = Math.max(maior, corrida)
    anterior = k
  }
  return { atual, maior }
}

export const minutosPlanejadosDia = (dia: DiaPlano) => (dia.ativo ? dia.blocos.reduce((t, b) => t + b.minutos, 0) : 0)

export function planejadoPorArea(plano: DiaPlano[], areas: Area[]): FatiaArea[] {
  const mapa = new Map<string, FatiaArea>()
  for (const dia of plano) {
    if (!dia.ativo) continue
    for (const b of dia.blocos) {
      const a = areas.find((x) => x.id === b.areaId)
      if (!a) continue
      const atual = mapa.get(a.id) ?? { id: a.id, nome: a.nome, cor: a.cor, min: 0 }
      atual.min += b.minutos
      mapa.set(a.id, atual)
    }
  }
  return [...mapa.values()]
}
