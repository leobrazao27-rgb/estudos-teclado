export function Toggle({ marcado, onChange, rotulo }: { marcado: boolean; onChange: (v: boolean) => void; rotulo?: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={marcado} onChange={(e) => onChange(e.target.checked)} aria-label={rotulo} />
      <span className="toggle-trilho" />
      {rotulo && <span className="toggle-rotulo">{rotulo}</span>}
    </label>
  )
}
