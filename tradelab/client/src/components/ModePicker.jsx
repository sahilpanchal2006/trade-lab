const MODES = [
  { id: 'beginner', title: 'Beginner', text: 'Simple words, step by step, practice money' },
  { id: 'expert', title: 'Expert', text: 'Full charts, backtesting, forecast' },
];

export default function ModePicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Open TradeLab in</legend>
      <div className="grid grid-cols-2 gap-3">
        {MODES.map((m) => (
          <label key={m.id} className={`cursor-pointer rounded border-2 p-3 ${value === m.id ? 'border-teal bg-mist' : 'border-slate-200'}`}>
            <input type="radio" name="mode" value={m.id} className="mr-2 accent-teal"
              checked={value === m.id} onChange={() => onChange(m.id)} />
            <b>{m.title}</b>
            <span className="mt-1 block text-sm text-slate-600">{m.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
