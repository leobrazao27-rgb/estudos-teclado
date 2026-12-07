export type ID = string

export interface Variacao { id: ID; nome: string }
/** Tópico de uma área (ex.: "Voicings"), com variações opcionais (ex.: "Maiores com 7ª"). */
export interface Topico { id: ID; nome: string; variacoes?: Variacao[] }
export interface Area { id: ID; nome: string; cor: string; topicos: Topico[]; repertorio?: boolean }

export interface Bloco { id: ID; areaId: ID; topicoId?: ID; variacaoId?: ID; musicaId?: ID; minutos: number }
export interface DiaPlano { ativo: boolean; blocos: Bloco[] }
export interface Modelo { id: ID; nome: string; blocos: Bloco[] }
export interface Musica { id: ID; nome: string; tom: string; bpm: number | null; obs: string }

export type TipoSessao = 'plano' | 'avulsa' | 'livre'

/** Bloco registrado no histórico (guarda nomes/cores para não perder se a área for apagada). */
export interface RegistroBloco {
  areaId: ID
  areaNome: string
  cor: string
  topicoId?: ID
  topicoNome?: string
  variacaoId?: ID
  variacaoNome?: string
  musicaId?: ID
  musicaNome?: string
  planejadoMin: number
  segundos: number
  nota: string
  pulado: boolean
}
export interface Sessao { id: ID; data: string; inicio: string; fim: string; tipo: TipoSessao; blocos: RegistroBloco[] }

export type StatusBloco = 'pendente' | 'atual' | 'feito' | 'pulado'
export interface BlocoAtivo {
  id: ID
  areaId: ID
  topicoId?: ID
  variacaoId?: ID
  musicaId?: ID
  /** duração atual em minutos (0 = cronômetro livre, contagem progressiva) */
  minutos: number
  planejadoMin: number
  /** segundos acumulados antes do trecho em andamento */
  seg: number
  nota: string
  status: StatusBloco
}
/** Sessão em andamento. O tempo é calculado pelo relógio: decorrido = seg + (agora - rodandoDesde). */
export interface SessaoAtiva {
  id: ID
  tipo: TipoSessao
  inicio: number
  blocos: BlocoAtivo[]
  indice: number
  rodandoDesde: number | null
  concluida: boolean
  /** índice do bloco recém-terminado aguardando anotação */
  notaPara: number | null
}

export interface Config { tema: 'auto' | 'claro' | 'escuro'; avancoAuto: boolean; som: boolean; telaAcesa: boolean }

export interface Dados {
  versao: 2
  areas: Area[]
  plano: DiaPlano[] // índice = dia da semana JS (0 = domingo)
  modelos: Modelo[]
  musicas: Musica[]
  sessoes: Sessao[]
  config: Config
  ativa: SessaoAtiva | null
}
