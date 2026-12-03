import { useState } from 'react';
import { useText } from '../services/settings';
import { supabase } from '../services/supabase';
export default function Auth() {
  const t = useText();
  const [mode, setMode] = useState('login'); const [f, setF] = useState({ name: '', email: '', password: '' }); const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setMsg('');
    const { error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email: f.email, password: f.password })
      : await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.name } } });
    if (error) setMsg(error.message); else if (mode === 'signup') setMsg('Account created. If email confirmation is on, confirm then log in.');
  };
  const google = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/my-shop` } });
    if (error) setMsg(error.message);
  };
  return (
    <form onSubmit={submit} className="form narrow">
      <h2>{mode === 'login' ? t('loginTitle') : t('signupTitle')}</h2>
      <button type="button" className="btn ghost" onClick={google}>Continue with Google</button>
      <p className="muted" style={{ textAlign: 'center', margin: 0 }}>or use email</p>
      {mode === 'signup' && <input placeholder="Your name" required value={f.name} onChange={set('name')} />}
      <input type="email" placeholder="Email" required value={f.email} onChange={set('email')} />
      <input type="password" placeholder="Password (min 6)" minLength={6} required value={f.password} onChange={set('password')} />
      {msg && <p className="err">{msg}</p>}
      <button className="btn">{mode === 'login' ? 'Log in' : 'Create account'}</button>
      <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
        {mode === 'login' ? 'New here? Sign up as a seller' : 'Have an account? Log in'}</button>
    </form>
  );
}
