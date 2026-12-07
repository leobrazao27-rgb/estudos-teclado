import type { Dados } from '../types'
import { dadosPadrao, migrarParaV2 } from './defaults'
import { iso } from '../lib/util'

const CHAVE = 'estudos-teclado:dados'

/** Valida e completa dados vindos do localStorage ou de um backup. Lança erro se não for um backup válido. */
export function normalizar(x: any): Dados {
  if (!x || typeof x !== 'object' || !Array.isArray(x.areas)) throw new Error('Arquivo não parece ser um backup deste app.')
  const p = dadosPadrao()
  const plano = Array.isArray(x.plano) && x.plano.length === 7 ? x.plano : p.plano
  const d: Dados = {
    versao: 2,
    areas: x.areas,
    plano,
    modelos: Array.isArray(x.modelos) ? x.modelos : [],
    musicas: Array.isArray(x.musicas) ? x.musicas : [],
    sessoes: Array.isArray(x.sessoes) ? x.sessoes : [],
    config: { ...p.config, ...(x.config ?? {}) },
    ativa: x.ativa ?? null,
  }
  // Dados antigos: tópicos padrão ganham variações (ex.: "Voicings com 9ª" vira "Voicings" + "Com 9ª")
  if ((x.versao ?? 1) < 2) migrarParaV2(d)
  return d
}

export function carregar(): Dados {
  try {
    const raw = localStorage.getItem(CHAVE)
    if (raw) return normalizar(JSON.parse(raw))
  } catch (e) {
    console.error('Falha ao carregar dados', e)
  }
  return dadosPadrao()
}

export function salvar(d: Dados) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(d))
    return true
  } catch (e) {
    console.error('Falha ao salvar dados', e)
    return false
  }
}

export const CHAVE_DADOS = CHAVE

/** Pede ao navegador para não apagar os dados automaticamente. */
export function pedirArmazenamentoPersistente() {
  try {
    navigator.storage?.persist?.()
  } catch {}
}

export async function exportarBackup(d: Dados) {
  const nome = `estudos-teclado-backup-${iso()}.json`
  const json = JSON.stringify({ ...d, ativa: null, exportadoEm: new Date().toISOString() }, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const toque = matchMedia('(pointer: coarse)').matches
  if (toque && 'canShare' in navigator) {
    const arq = new File([blob], nome, { type: 'application/json' })
    if (navigator.canShare({ files: [arq] })) {
      try {
        await navigator.share({ files: [arq], title: nome })
        return
      } catch (e: any) {
        if (e?.name === 'AbortError') return
      }
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function lerBackup(arquivo: File): Promise<Dados> {
  const texto = await arquivo.text()
  let obj: any
  try {
    obj = JSON.parse(texto)
  } catch {
    throw new Error('O arquivo não é um JSON válido.')
  }
  return normalizar(obj)
}
