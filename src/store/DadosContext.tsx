import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Dados } from '../types'
import { CHAVE_DADOS, carregar, pedirArmazenamentoPersistente, salvar } from './storage'

interface Ctx {
  dados: Dados
  /** Recebe uma cópia dos dados para alterar à vontade; o resultado é salvo automaticamente. */
  atualizar: (fn: (d: Dados) => void) => void
  substituir: (d: Dados) => void
  erroSalvar: boolean
}

const DadosCtx = createContext<Ctx | null>(null)

export function DadosProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<Dados>(carregar)
  const [erroSalvar, setErroSalvar] = useState(false)
  const vindoDeOutraAba = useRef(false)

  useEffect(() => {
    if (vindoDeOutraAba.current) {
      vindoDeOutraAba.current = false
      return
    }
    setErroSalvar(!salvar(dados))
  }, [dados])

  useEffect(() => {
    pedirArmazenamentoPersistente()
    // Mantém duas abas abertas em sincronia
    const onStorage = (e: StorageEvent) => {
      if (e.key === CHAVE_DADOS && e.newValue) {
        vindoDeOutraAba.current = true
        setDados(carregar())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const atualizar = useCallback((fn: (d: Dados) => void) => {
    setDados((prev) => {
      const copia = structuredClone(prev)
      fn(copia)
      return copia
    })
  }, [])

  return <DadosCtx.Provider value={{ dados, atualizar, substituir: setDados, erroSalvar }}>{children}</DadosCtx.Provider>
}

export function useDados() {
  const c = useContext(DadosCtx)
  if (!c) throw new Error('useDados fora do provider')
  return c
}
