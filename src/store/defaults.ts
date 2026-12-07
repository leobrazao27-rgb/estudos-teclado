import type { Area, Dados, DiaPlano } from '../types'
import { uid } from '../lib/util'

const area = (nome: string, cor: string, topicos: string[], repertorio = false): Area => ({
  id: uid(),
  nome,
  cor,
  topicos: topicos.map((t) => ({ id: uid(), nome: t })),
  ...(repertorio ? { repertorio: true } : {}),
})

export const CORES = ['#e5484d', '#3e7bfa', '#8e4ec6', '#f76b15', '#30a46c', '#d6409f', '#12a594', '#c9a227', '#6e56cf', '#0090ff', '#e54666', '#7c8a96']

export function dadosPadrao(): Dados {
  const areas = [
    area('Técnica', '#e5484d', ['Escalas maiores', 'Arpejos', 'Independência de mãos', 'Hanon']),
    area('Harmonia', '#3e7bfa', ['Campo harmônico', 'Inversões', 'Voicings com 9ª', 'Cadências II-V-I']),
    area('Percepção (ouvido)', '#8e4ec6', ['Intervalos', 'Tirar músicas de ouvido', 'Graus do campo']),
    area('Ritmo/Tempo', '#f76b15', ['Metrônomo nos tempos 2 e 4', 'Levadas', 'Subdivisões']),
    area('Leitura', '#30a46c', ['Cifras', 'Partitura (clave de sol)', 'Partitura (clave de fá)']),
    area('Repertório', '#d6409f', ['Músicas do culto', 'Músicas novas'], true),
    area('Criação (improviso/arranjo)', '#12a594', ['Introduções', 'Improviso sobre o campo', 'Arranjos']),
    area('Timbres/Tecnologia', '#c9a227', ['Pads', 'Pianos e Rhodes', 'Splits e layers']),
  ]
  const plano: DiaPlano[] = Array.from({ length: 7 }, () => ({ ativo: false, blocos: [] }))
  const [tec, harm, , , , rep] = areas
  return {
    versao: 1,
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
