import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { History as HistoryIcon, Calendar, Activity, Stethoscope, Shield } from 'lucide-react';

export default function History() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session) fetchHistory(session.user.id);
            else setLoading(false);
        });
    }, []);

    const fetchHistory = async (userId) => {
        try {
            const { data, error } = await supabase
                .from('scan_history')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });
            if (error) throw error;
            setHistory(data || []);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!session) {
        return (
            <div className="glass-panel animate-fade-in" style={{ padding: '4rem 2rem', textAlign: 'center', marginTop: '2rem' }}>
                <div className="animate-float" style={{ marginBottom: '1.5rem' }}>
                    <HistoryIcon size={64} color="var(--text-tertiary)" style={{ opacity: 0.4 }} />
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
                    Please <span className="text-gradient">Sign In</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '450px', margin: '0 auto' }}>
                    Log in to view your scan history and track your dog's dermatological health over time.
                </p>
            </div>
        );
    }

    return (
        <div className="history-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <header style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                    Your <span className="text-gradient">Scan History</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>Review past AI analyses and dermatological insights.</p>
            </header>

            <div className="glass-panel" style={{ padding: '2rem', minHeight: '400px' }}>
                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
                        <div className="spin-loader" style={{ marginBottom: '1rem' }} />
                        <p style={{ color: 'var(--text-tertiary)' }}>Loading history...</p>
                    </div>
                ) : history.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', color: 'var(--text-tertiary)', textAlign: 'center' }}>
                        <div className="animate-float" style={{ opacity: 0.3, marginBottom: '1rem' }}>
                            <Activity size={56} />
                        </div>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '500' }}>No Scans Yet</h3>
                        <p>Head over to the Scan tab to analyze your first image.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {history.map((item, idx) => (
                            <div key={item.id} className="result-card animate-fade-in" style={{
                                animationDelay: `${idx * 0.1}s`,
                                display: 'flex',
                                gap: '1.5rem',
                                padding: '1.25rem'
                            }}>
                                <div style={{ width: '130px', height: '130px', flexShrink: 0, borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#000', border: '1px solid var(--border-light)' }}>
                                    <img src={item.image_url} alt="Scan" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>

                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.15rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <Stethoscope size={16} /> Analysis Result
                                            </h3>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-tertiary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                                                <Calendar size={12} />
                                                {new Date(item.created_at).toLocaleDateString()} at {new Date(item.created_at).toLocaleTimeString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        {item.labels && item.labels.map((label, i) => (
                                            <span key={i} className="result-tag" style={{ fontSize: '0.78rem' }}>{label}</span>
                                        ))}
                                        {(!item.labels || item.labels.length === 0) && (
                                            <span style={{ color: 'var(--success)', fontSize: '0.85rem', fontWeight: '500' }}>✓ No diseases detected</span>
                                        )}
                                    </div>

                                    <div style={{ background: 'var(--bg-tertiary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 'auto' }}>
                                        <p style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {item.insights?.summary || "No insights recorded."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
