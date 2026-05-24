interface RiskPanelProps {
  notes: string[];
}

export function RiskPanel({ notes }: RiskPanelProps) {
  return (
    <section className="section riskPanel">
      <h2>风险提示</h2>
      <ul>
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}
