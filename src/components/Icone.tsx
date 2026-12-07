const caminhos: Record<string, string> = {
  hoje: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 1h6',
  semana: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  progresso: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  repertorio: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  ajustes: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h4v16H7zM14 4h4v16h-4z',
  pular: 'M5 4l10 8-10 8zM18 4v16',
  stop: 'M6 6h12v12H6z',
  mais: 'M12 5v14M5 12h14',
  cima: 'M6 15l6-6 6 6',
  baixo: 'M6 9l6 6 6-6',
  lixo: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  editar: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  nota: 'M5 4h10l4 4v12H5zM9 12h6M9 16h6',
  metronomo: 'M9 3h6l4 18H5zM12 17l5-11M8 17h8',
  fogo: 'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4 0-3 0-5 0-8z',
  volta: 'M15 18l-6-6 6-6',
}

export function Icone({ nome, tamanho = 22 }: { nome: string; tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={caminhos[nome] ?? ''} />
    </svg>
  )
}
