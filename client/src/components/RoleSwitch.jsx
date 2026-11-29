export default function RoleSwitch({ value, onChange, label }) {
  return (
    <div className="role-switch" role="radiogroup" aria-label={label}>
      {[['listener', 'Listener'], ['admin', 'Admin']].map(([v, text]) => (
        <button type="button" key={v} role="radio" aria-checked={value === v} className={value === v ? 'active' : ''} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}