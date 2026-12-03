import { useState } from 'react';
import Stars from './Stars';
export default function Reviews({ owner, admin, comments, onSend, onDone, onDelete }) {
  const empty = { stars: 0, name: '', body: '' }; const [fb, setFb] = useState(empty); const [err, setErr] = useState('');
  const send = async (e) => { e.preventDefault(); const r = await onSend(fb); if (r.error) return setErr(r.error.message); setErr(''); setFb(empty); onDone(); };
  return (<>
    <h2>Reviews</h2>
    {owner ? <p className="muted">You can’t rate or review your own shop.</p> : (
      <form onSubmit={send} className="form">
        <Stars value={fb.stars} onChange={(n) => setFb({ ...fb, stars: n })} size={28} />
        <input placeholder="Your name (optional)" value={fb.name} onChange={(e) => setFb({ ...fb, name: e.target.value })} />
        <textarea placeholder="Share your experience" value={fb.body} onChange={(e) => setFb({ ...fb, body: e.target.value })} />
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={!fb.stars && !fb.body}>Submit feedback</button>
      </form>)}
    <ul className="comments">{comments.map((c) => <li key={c.id}><strong>{c.author_name}</strong><small> · {new Date(c.created_at).toLocaleDateString()}</small><p>{c.body}</p>{admin && <button className="link" onClick={() => onDelete(c.id)}>Delete comment</button>}</li>)}</ul>
  </>);
}
