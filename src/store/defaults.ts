import type { Area, Dados, DiaPlano, Topico } from '../types'
import { uid } from '../lib/util'

export const CORES = ['#e5484d', '#3e7bfa', '#8e4ec6', '#f76b15', '#30a46c', '#d6409f', '#12a594', '#c9a227', '#6e56cf', '#0090ff', '#e54666', '#7c8a96']

/** Tópicos padrão: [nome do tópico, variações]. Variações são opcionais no bloco. */
type TopicoPadrao = [string, string[]]
export const AREAS_PADRAO: { nome: string; cor: string; repertorio?: boolean; topicos: TopicoPadrao[] }[] = [
  {
    nome: 'Técnica',
    cor: '#e5484d',
    topicos: [
      ['Escalas', ['Maiores', 'Menores naturais', 'Menores harmônicas', 'Menores melódicas', 'Pentatônicas', 'Blues']],
      ['Arpejos', ['Tríades maiores', 'Tríades menores', 'Com 7ª', 'Invertidos']],
      ['Independência de mãos', []],
      ['Hanon', []],
    ],
  },
  {
    nome: 'Harmonia',
    cor: '#3e7bfa',
    topicos: [
      ['Campo harmônico', ['Maior', 'Menor', 'Com tétrades (7ª)']],
      ['Inversões', ['Tríades', 'Tétrades (com 7ª)']],
      ['Voicings', ['Tríades maiores', 'Tríades menores', 'Maiores com 7ª (7M)', 'Menores com 7ª (m7)', 'Dominantes (7)', 'Meio-diminutos (m7b5)', 'Diminutos', 'Com 9ª', 'Sus2 / Sus4']],
      ['Cadências', ['II-V-I maior', 'II-V-I menor', 'IV-V-I']],
    ],
  },
  {
    nome: 'Percepção (ouvido)',
    cor: '#8e4ec6',
    topicos: [
      ['Intervalos', []],
      ['Acordes', ['Maiores x menores', 'Com 7ª']],
      ['Tirar músicas de ouvido', []],
      ['Graus do campo', []],
    ],
  },
  {
    nome: 'Ritmo/Tempo',
    cor: '#f76b15',
    topicos: [
      ['Metrônomo nos tempos 2 e 4', []],
      ['Levadas', ['Balada', 'Pop', 'Gospel / Black', '6/8']],
      ['Subdivisões', ['Colcheias', 'Tercinas', 'Semicolcheias']],
    ],
  },
  {
    nome: 'Leitura',
    cor: '#30a46c',
    topicos: [
      ['Cifras', []],
      ['Partitura', ['Clave de sol', 'Clave de fá', 'Duas claves']],
    ],
  },
  { nome: 'Repertório', cor: '#d6409f', repertorio: true, topicos: [['Músicas do culto', []], ['Músicas novas', []]] },
  {
    nome: 'Criação (improviso/arranjo)',
    cor: '#12a594',
    topicos: [
      ['Introduções', []],
      ['Improviso sobre o campo', []],
      ['Arranjos', []],
    ],
  },
  {
    nome: 'Timbres/Tecnologia',
    cor: '#c9a227',
    topicos: [
      ['Pads', []],
      ['Pianos e Rhodes', []],
      ['Splits e layers', []],
    ],
  },
]

const criarTopico = ([nome, vars]: TopicoPadrao): Topico => ({
  id: uid(),
  nome,
  ...(vars.length ? { variacoes: vars.map((v) => ({ id: uid(), nome: v })) } : {}),
})

export function dadosPadrao(): Dados {
  const areas: Area[] = AREAS_PADRAO.map((a) => ({
    id: uid(),
    nome: a.nome,
    cor: a.cor,
    topicos: a.topicos.map(criarTopico),
    ...(a.repertorio ? { repertorio: true } : {}),
  }))
  const plano: DiaPlano[] = Array.from({ length: 7 }, () => ({ ativo: false, blocos: [] }))
  const [tec, harm, , , , rep] = areas
  return {
    versao: 2,
    areas,
    plano,
    modelos: [
      {
        id: uid(),
        nome: 'Sessão padrão 1h',
        blocos: [
          { id: uid(), areaId: tec.id, minutos: 15 },
          { id: uid(), areaId: harm.id, minutos: 20 },
          { id: uid(), areaId: rep.id, minutos: 25 },
        ],
      },
    ],
    musicas: [],
    sessoes: [],
    config: { tema: 'auto', avancoAuto: true, som: true, telaAcesa: true },
    ativa: null,
  }
}

/** Tópicos antigos (versão 1) que viraram tópico + variação. */
const RENOMEADOS: { area: string; antigo: string; novo: string; variacao: string }[] = [
  { area: 'Técnica', antigo: 'Escalas maiores', novo: 'Escalas', variacao: 'Maiores' },
  { area: 'Harmonia', antigo: 'Voicings com 9ª', novo: 'Voicings', variacao: 'Com 9ª' },
  { area: 'Harmonia', antigo: 'Cadências II-V-I', novo: 'Cadências', variacao: 'II-V-I maior' },
  { area: 'Leitura', antigo: 'Partitura (clave de sol)', novo: 'Partitura', variacao: 'Clave de sol' },
  { area: 'Leitura', antigo: 'Partitura (clave de fá)', novo: 'Partitura', variacao: 'Clave de fá' },
]

/**
 * Atualiza dados da versão 1 para a 2: tópicos padrão ganham variações e
 * blocos já planejados (ex.: "Voicings com 9ª") passam a apontar para "Voicings" + "Com 9ª".
 * Tópicos criados ou renomeados pelo usuário não são mexidos.
 */
export function migrarParaV2(d: Dados) {
  // topicoId antigo -> { topicoId novo, variacaoId }
  const remap = new Map<string, { topicoId: string; variacaoId?: string }>()
  for (const padrao of AREAS_PADRAO) {
    const area = d.areas.find((a) => a.nome === padrao.nome)
    if (!area) continue
    for (const [nome, vars] of padrao.topicos) {
      if (!vars.length) continue
      const antigos = RENOMEADOS.filter((r) => r.area === padrao.nome && r.novo === nome)
      let topico = area.topicos.find((t) => t.nome === nome)
      const encontrados = area.topicos.filter((t) => antigos.some((r) => r.antigo === t.nome))
      if (!topico && !encontrados.length) continue
      const nomesOriginais = new Map(encontrados.map((t) => [t, t.nome]))
      if (!topico) {
        // o primeiro tópico antigo vira o novo tópico geral (mantém a posição na lista)
        topico = encontrados[0]
        topico.nome = nome
      }
      const geral = topico
      if (!geral.variacoes?.length) geral.variacoes = vars.map((v) => ({ id: uid(), nome: v }))
      for (const t of encontrados) {
        const regra = antigos.find((x) => x.antigo === nomesOriginais.get(t))!
        let variacao = geral.variacoes!.find((v) => v.nome === regra.variacao)
        if (!variacao) {
          variacao = { id: uid(), nome: regra.variacao }
          geral.variacoes!.push(variacao)
        }
        remap.set(t.id, { topicoId: geral.id, variacaoId: variacao.id })
      }
      area.topicos = area.topicos.filter((t) => t === geral || !encontrados.includes(t))
    }
  }
  const ajustar = (b: { topicoId?: string; variacaoId?: string }) => {
    const r = b.topicoId ? remap.get(b.topicoId) : undefined
    if (!r) return
    b.topicoId = r.topicoId
    if (r.variacaoId) b.variacaoId = r.variacaoId
  }
  d.plano.forEach((dia) => dia.blocos.forEach(ajustar))
  d.modelos.forEach((m) => m.blocos.forEach(ajustar))
  d.ativa?.blocos.forEach(ajustar)
  d.versao = 2
}
