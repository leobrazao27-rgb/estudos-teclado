import { useEffect, useState } from 'react'
import { DadosProvider, useDados } from './store/DadosContext'
import { MotorSessao, useMotor } from './store/MotorSessao'
import { Icone } from './components/Icone'
import { ProtecaoErro } from './components/ProtecaoErro'
import { blocoAtual, decorrido } from './lib/sessao'
import { fmtRelogio } from './lib/util'
import Hoje from './pages/Hoje'
import Semana from './pages/Semana'
import Progresso from './pages/Progresso'
import Repertorio from './pages/Repertorio'
import Ajustes from './pages/Ajustes'
import Areas from './pages/Areas'

const PAGINAS = { hoje: Hoje, semana: Semana, progresso: Progresso, repertorio: Repertorio, ajustes: Ajustes, areas: Areas }
type Rota = keyof typeof PAGINAS
const MENU: { rota: Rota; nome: string; icone: string }[] = [
  { rota: 'hoje', nome: 'Hoje', icone: 'hoje' },
  { rota: 'semana', nome: 'Semana', icone: 'semana' },
  { rota: 'progresso', nome: 'Progresso', icone: 'progresso' },
  { rota: 'repertorio', nome: 'Repertório', icone: 'repertorio' },
  { rota: 'ajustes', nome: 'Ajustes', icone: 'ajustes' },
]

const lerRota = (): Rota => {
  const r = location.hash.replace(/^#\/?/, '') as Rota
  return r in PAGINAS ? r : 'hoje'
}

function useRota() {
  const [rota, setRota] = useState<Rota>(lerRota)
  useEffect(() => {
    const f = () => {
      setRota(lerRota())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return rota
}

function Tema() {
  const { dados } = useDados()
  const t = dados.config.tema
  useEffect(() => {
    const raiz = document.documentElement
    if (t === 'auto') delete raiz.dataset.theme
    else raiz.dataset.theme = t === 'escuro' ? 'dark' : 'light'
    const atualizarMeta = () => {
      const fundo = getComputedStyle(document.body).backgroundColor
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo)
    }
    atualizarMeta()
    const mq = matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', atualizarMeta)
    return () => mq.removeEventListener('change', atualizarMeta)
  }, [t])
  return null
}

function AvisoFlutuante() {
  const { aviso, fecharAviso } = useMotor()
  useEffect(() => {
    if (!aviso) return
    const id = setTimeout(fecharAviso, 9000)
    return () => clearTimeout(id)
  }, [aviso, fecharAviso])
  if (!aviso) return null
  return (
    <button className="aviso" onClick={fecharAviso} role="status">
      <Icone nome="check" tamanho={20} /> {aviso.texto}
    </button>
  )
}

function SessaoMini({ rota }: { rota: Rota }) {
  const { dados } = useDados()
  const { agora } = useMotor()
  const s = dados.ativa
  if (!s || rota === 'hoje') return null
  const b = blocoAtual(s)
  const a = dados.areas.find((x) => x.id === b?.areaId)
  const dec = decorrido(s, agora)
  const txt = s.concluida ? 'Sessão concluída — salvar' : s.tipo === 'livre' ? fmtRelogio(dec) : fmtRelogio(Math.ceil(Math.max(0, b.minutos * 60 - dec)))
  return (
    <a className="sessao-mini" href="#/hoje" style={{ ['--cor' as any]: a?.cor ?? '#888' }}>
      <i className={s.rodandoDesde != null ? 'pulsando' : ''} />
      <span>{s.concluida ? 'Estudo' : a?.nome}</span>
      <strong>{txt}</strong>
    </a>
  )
}

function Layout() {
  const rota = useRota()
  const { erroSalvar } = useDados()
  const Pagina = PAGINAS[rota]
  const ativo = rota === 'areas' ? 'ajustes' : rota
  return (
    <div className="app">
      <nav className="nav" aria-label="Menu principal">
        <div className="nav-marca">Estudos de Teclado</div>
        {MENU.map((m) => (
          <a key={m.rota} href={`#/${m.rota}`} className={ativo === m.rota ? 'ativo' : ''} aria-current={ativo === m.rota ? 'page' : undefined}>
            <Icone nome={m.icone} />
            <span>{m.nome}</span>
          </a>
        ))}
      </nav>
      <main className="conteudo">
        {erroSalvar && <div className="erro-salvar">Não foi possível salvar no navegador. Exporte um backup em Ajustes.</div>}
        <ProtecaoErro chave={rota}>
          <Pagina />
        </ProtecaoErro>
      </main>
      <SessaoMini rota={rota} />
      <AvisoFlutuante />
    </div>
  )
}

export default function App() {
  return (
    <DadosProvider>
      <MotorSessao>
        <Tema />
        <Layout />
      </MotorSessao>
    </DadosProvider>
  )
}
