// Mantém o relógio da sessão rodando em qualquer tela do app, toca o aviso
// ao fim de cada bloco e mantém a tela do celular acesa durante a sessão.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useDados } from './DadosContext'
import { avancarSeTerminou, blocoAtual, decorrido } from '../lib/sessao'
import { tocarFimDeBloco } from '../lib/audio'

interface Aviso { texto: string; quando: number }
interface Ctx { agora: number; aviso: Aviso | null; fecharAviso: () => void }
const MotorCtx = createContext<Ctx>({ agora: Date.now(), aviso: null, fecharAviso: () => {} })

export function MotorSessao({ children }: { children: ReactNode }) {
  const { dados, atualizar } = useDados()
  const [agora, setAgora] = useState(Date.now())
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const ativa = dados.ativa
  const rodando = !!ativa && !ativa.concluida && ativa.rodandoDesde != null

  // Relógio: só atualiza a tela; o tempo vem sempre de Date.now()
  useEffect(() => {
    const tick = () => setAgora(Date.now())
    const id = window.setInterval(tick, rodando ? 250 : 1000)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('focus', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('focus', tick)
    }
  }, [rodando])

  // Fim de bloco
  useEffect(() => {
    if (!ativa || !rodando) return
    const b = blocoAtual(ativa)
    if (!b || b.minutos <= 0 || decorrido(ativa, agora) < b.minutos * 60) return
    const auto = dados.config.avancoAuto
    const teste = structuredClone(ativa)
    const terminados = avancarSeTerminou(teste, agora, auto)
    if (!terminados.length) return
    atualizar((d) => {
      if (d.ativa) avancarSeTerminou(d.ativa, agora, auto)
    })
    if (dados.config.som) tocarFimDeBloco()
    const nomes = terminados.map((i) => dados.areas.find((a) => a.id === teste.blocos[i].areaId)?.nome ?? 'Bloco')
    const prox = teste.concluida ? 'Sessão concluída!' : auto ? 'Próximo bloco já começou.' : 'Toque em Iniciar para o próximo bloco.'
    setAviso({ texto: `${nomes.join(', ')}: tempo concluído. ${prox}`, quando: Date.now() })
  }, [agora, ativa, rodando, dados.config.avancoAuto, dados.config.som, dados.areas, atualizar])

  // Tela acesa (Wake Lock) enquanto há sessão rodando
  useEffect(() => {
    if (!rodando || !dados.config.telaAcesa || !('wakeLock' in navigator)) return
    let lock: any = null
    let cancelado = false
    const pedir = async () => {
      try {
        if (document.visibilityState === 'visible' && !cancelado) lock = await (navigator as any).wakeLock.request('screen')
      } catch {}
    }
    pedir()
    document.addEventListener('visibilitychange', pedir)
    return () => {
      cancelado = true
      document.removeEventListener('visibilitychange', pedir)
      lock?.release?.().catch(() => {})
    }
  }, [rodando, dados.config.telaAcesa])

  return <MotorCtx.Provider value={{ agora, aviso, fecharAviso: () => setAviso(null) }}>{children}</MotorCtx.Provider>
}

export const useMotor = () => useContext(MotorCtx)
