import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="fullpage" style={{ textAlign: 'center', padding: 24 }}>
      <div>
        <h1 style={{ fontSize: '3rem' }}>Page not found</h1>
        <p className="dim" style={{ margin: '12px 0 24px' }}>That address doesn’t lead anywhere in MusicBox.</p>
        <Link className="btn btn-primary" to="/">Back to start</Link>
      </div>
    </div>
  );
}
