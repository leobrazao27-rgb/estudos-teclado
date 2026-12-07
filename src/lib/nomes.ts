import type { Area } from '../types'

/** "Voicings · Maiores com 7ª (7M)" ou só "Voicings" (ou undefined se não houver tópico). */
export function rotuloTopico(area: Area | undefined, topicoId?: string, variacaoId?: string): string | undefined {
  const t = area?.topicos.find((x) => x.id === topicoId)
  if (!t) return undefined
  const v = t.variacoes?.find((x) => x.id === variacaoId)
  return v ? `${t.nome} · ${v.nome}` : t.nome
}
