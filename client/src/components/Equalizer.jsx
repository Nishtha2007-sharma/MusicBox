export default function Equalizer({ paused = false }) {
  return (
    <span className={`eq ${paused ? 'paused' : ''}`} aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}
