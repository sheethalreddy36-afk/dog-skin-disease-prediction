import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { UserCircle, LogOut } from 'lucide-react';

export default function Auth() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                setMessage('Check your email for the confirmation link!');
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
            }
        } catch (error) {
            setMessage(error.error_description || error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

    if (session) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <UserCircle size={18} />
                    {session.user.email}
                </div>
                <button
                    onClick={() => supabase.auth.signOut()}
                    className="btn btn-secondary"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                >
                    <LogOut size={14} /> Sign Out
                </button>
            </div>
        );
    }

    return (
        <div style={{ position: 'relative' }}>
            <form onSubmit={handleAuth} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-light)',
                        color: 'white',
                        padding: '0.4rem 0.8rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        width: '150px'
                    }}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-light)',
                        color: 'white',
                        padding: '0.4rem 0.8rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        width: '120px'
                    }}
                />
                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                    disabled={loading}
                >
                    {loading ? '...' : (isSignUp ? 'Sign Up' : 'Login')}
                </button>
                <button
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', cursor: 'pointer', background: 'none', border: 'none', textDecoration: 'underline' }}
                >
                    {isSignUp ? 'Switch to Login' : 'Create Account'}
                </button>
            </form>
            {message && <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--warning)' }}>{message}</div>}
        </div>
    );
}
