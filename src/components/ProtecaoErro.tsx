import { Component, type ReactNode } from 'react'

/** Se algo der errado numa tela, mostra uma mensagem em vez de uma página em branco (os dados continuam salvos). */
export class ProtecaoErro extends Component<{ children: ReactNode; chave: string }, { erro: Error | null }> {
  state = { erro: null as Error | null }
  static getDerivedStateFromError(erro: Error) {
    return { erro }
  }
  componentDidUpdate(prev: { chave: string }) {
    if (prev.chave !== this.props.chave && this.state.erro) this.setState({ erro: null })
  }
  render() {
    if (!this.state.erro) return this.props.children
    return (
      <div className="card">
        <h2>Algo deu errado nesta tela</h2>
        <p className="muted">Seus dados continuam salvos. Tente recarregar o app.</p>
        <p className="muted pequeno">{this.state.erro.message}</p>
        <button className="btn btn-pri" onClick={() => location.reload()}>Recarregar</button>
      </div>
    )
  }
}
