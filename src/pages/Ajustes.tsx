import { useRef, useState } from 'react'
import { useDados } from '../store/DadosContext'
import { Toggle } from '../components/Toggle'
import { Icone } from '../components/Icone'
import { exportarBackup, lerBackup } from '../store/storage'
import { desbloquearAudio, tocarFimDeBloco } from '../lib/audio'

export default function Ajustes() {
  const { dados, atualizar, substituir } = useDados()
  const arq = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const c = dados.config
  const instalado = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone

  const importar = async (f: File | undefined) => {
    if (!f) return
    try {
      const novos = await lerBackup(f)
      const resumo = `${novos.areas.length} áreas, ${novos.sessoes.length} sessões, ${novos.musicas.length} músicas`
      if (!confirm(`Restaurar este backup (${resumo})?\n\nIsso SUBSTITUI todos os dados atuais deste aparelho.`)) return
      substituir(novos)
      setMsg('Backup restaurado com sucesso.')
    } catch (e: any) {
      alert(e?.message ?? 'Não foi possível ler o arquivo.')
    } finally {
      if (arq.current) arq.current.value = ''
    }
  }

  return (
    <div className="pagina">
      <header className="topo"><h1>Ajustes</h1></header>

      <a className="card link-card" href="#/areas">
        <div>
          <h2>Áreas e tópicos</h2>
          <p className="muted">{dados.areas.length} áreas · criar, renomear, mudar cor e tópicos</p>
        </div>
        <span className="girado"><Icone nome="volta" /></span>
      </a>

      <section className="card">
        <h2>Aparência</h2>
        <div className="segmentado largo">
          {(['auto', 'claro', 'escuro'] as const).map((t) => (
            <button key={t} className={c.tema === t ? 'ativo' : ''} onClick={() => atualizar((d) => { d.config.tema = t })}>
              {t === 'auto' ? 'Automático' : t === 'claro' ? 'Claro' : 'Escuro'}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Cronômetro</h2>
        <div className="opcao">
          <div><strong>Passar automaticamente para o próximo bloco</strong><p className="muted pequeno">Se desligado, o cronômetro pausa ao fim de cada bloco.</p></div>
          <Toggle marcado={c.avancoAuto} onChange={(v) => atualizar((d) => { d.config.avancoAuto = v })} rotulo="Avanço automático" />
        </div>
        <div className="opcao">
          <div><strong>Som ao terminar um bloco</strong><p className="muted pequeno">No iPhone, deixe o volume de mídia alto.</p></div>
          <Toggle marcado={c.som} onChange={(v) => atualizar((d) => { d.config.som = v })} rotulo="Som" />
        </div>
        <div className="opcao">
          <div><strong>Manter a tela acesa durante a sessão</strong><p className="muted pequeno">Evita que o celular bloqueie no meio do estudo.</p></div>
          <Toggle marcado={c.telaAcesa} onChange={(v) => atualizar((d) => { d.config.telaAcesa = v })} rotulo="Tela acesa" />
        </div>
        <button className="btn btn-sec" onClick={() => { desbloquearAudio(); tocarFimDeBloco() }}>Testar som</button>
      </section>

      <section className="card">
        <h2>Backup</h2>
        <p className="muted">Os dados ficam salvos só neste aparelho. Exporte um backup de vez em quando, ou para levar os dados para outro aparelho.</p>
        <div className="linha-botoes">
          <button className="btn btn-pri" onClick={() => exportarBackup(dados)}>Exportar backup (JSON)</button>
          <button className="btn btn-sec" onClick={() => arq.current?.click()}>Importar backup</button>
          <input ref={arq} type="file" accept="application/json,.json" hidden onChange={(e) => importar(e.target.files?.[0])} />
        </div>
        {msg && <p className="ok">{msg}</p>}
        <p className="muted pequeno">{dados.sessoes.length} sessões · {dados.musicas.length} músicas · {dados.modelos.length} modelos</p>
      </section>

      {!instalado && (
        <section className="card">
          <h2>Instalar no iPhone</h2>
          <ol className="passos">
            <li>Abra este link no <strong>Safari</strong>.</li>
            <li>Toque em <strong>Compartilhar</strong> (quadrado com seta para cima).</li>
            <li>Escolha <strong>Adicionar à Tela de Início</strong>.</li>
          </ol>
          <p className="muted pequeno">Assim o app abre em tela cheia, funciona sem internet e o iPhone não apaga seus dados.</p>
        </section>
      )}
    </div>
  )
}
