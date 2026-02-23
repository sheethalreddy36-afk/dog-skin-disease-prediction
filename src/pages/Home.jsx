import { useState, useRef } from 'react';
import { UploadCloud, Camera, Activity, AlertCircle, CheckCircle2, Zap, Shield, Stethoscope, RefreshCw } from 'lucide-react';
import { analyzeWithGeminiVision } from '../services/gemini';
import { supabase } from '../services/supabase';

export default function Home() {
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const imageRef = useRef(null);

    const handleImageUpload = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const clearImage = () => {
        setImageFile(null);
        setImagePreview(null);
        setResult(null);
        setError(null);
    };

    const handleScan = async () => {
        if (!imageFile) return;

        setIsScanning(true);
        setResult(null);
        setError(null);

        try {
            // Use Gemini Vision to analyze the image directly
            const analysisResult = await analyzeWithGeminiVision(imageFile);
            setResult(analysisResult);

            // Save to Supabase (if logged in)
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const b64 = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.readAsDataURL(imageFile);
                });

                await supabase.from('scan_history').insert({
                    user_id: session.user.id,
                    labels: analysisResult.detections.map(d => d.disease),
                    insights: analysisResult,
                    image_url: b64
                });
            }
        } catch (err) {
            console.error(err);
            setError("Analysis failed. Please try again.");
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <div className="home-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>

            {/* Hero Header */}
            <header style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255, 107, 53, 0.1)', border: '1px solid rgba(255, 107, 53, 0.2)', padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', color: 'var(--accent-primary)', marginBottom: '1.5rem', fontWeight: '600' }}>
                    <Zap size={14} /> Powered by Gemini Vision AI
                </div>
                <h1 className="font-display" style={{ fontSize: '4.5rem', marginBottom: '0.75rem', letterSpacing: '0.03em' }}>
                    Detect Skin Diseases <span className="text-gradient">Instantly</span>
                </h1>
                <p className="font-body" style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '600px', margin: '0 auto' }}>
                    Upload a photo of your dog's skin. Our advanced AI will identify conditions, provide precautions, and recommend nearby vets.
                </p>
            </header>

            {/* Scanner Grid */}
            <div className="scanner-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>

                {/* Left: Upload & Scanner */}
                <div className="glass-panel animate-slide-left" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <h2 className="font-tech" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Camera size={22} color="var(--accent-primary)" style={{ filter: 'drop-shadow(0 0 6px rgba(255,107,53,0.4))' }} />
                        Image Scanner
                    </h2>

                    <div
                        className="upload-dropzone"
                        onClick={() => !isScanning && document.getElementById('imageUpload').click()}
                    >
                        <input
                            type="file"
                            id="imageUpload"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={handleImageUpload}
                            disabled={isScanning}
                        />

                        {imagePreview ? (
                            <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <img
                                    ref={imageRef}
                                    src={imagePreview}
                                    alt="Dog skin"
                                    style={{ maxWidth: '100%', maxHeight: '380px', objectFit: 'contain', borderRadius: 'var(--radius-md)' }}
                                />

                                {/* Scanning Kinetic Effects */}
                                {isScanning && (
                                    <>
                                        <div className="scan-active-overlay">
                                            <div className="scan-line" />
                                            <div className="scan-corner tl" />
                                            <div className="scan-corner tr" />
                                            <div className="scan-corner bl" />
                                            <div className="scan-corner br" />
                                            <div className="scan-ripple" />
                                            <div className="scan-ripple" />
                                            <div className="scan-ripple" />
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '2rem' }}>
                                <div className="animate-float" style={{ background: 'rgba(255, 107, 53, 0.1)', padding: '1.25rem', borderRadius: '50%', border: '1px dashed rgba(255,107,53,0.25)' }}>
                                    <UploadCloud size={48} color="var(--accent-primary)" style={{ filter: 'drop-shadow(0 0 8px rgba(255,107,53,0.4))' }} />
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ fontWeight: '600', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Upload Skin Photo</p>
                                    <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>Clear, well-lit closeups work best</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', letterSpacing: '0.02em' }}
                        disabled={!imageFile || isScanning}
                        onClick={(e) => { e.stopPropagation(); handleScan(); }}
                    >
                        {isScanning ? (
                            <><Activity className="animate-pulse" /> Scanning...</>
                        ) : (
                            <><Zap size={20} /> Run AI Diagnostics</>
                        )}
                    </button>

                    {imagePreview && (
                        <button
                            className="btn btn-secondary"
                            style={{ width: '100%', padding: '0.75rem' }}
                            onClick={clearImage}
                            disabled={isScanning}
                        >
                            <RefreshCw size={16} /> Change Photo
                        </button>
                    )}

                    {error && (
                        <div style={{ color: 'var(--error)', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>
                    )}
                </div>

                {/* Right: AI Insights */}
                <div className="glass-panel animate-slide-right" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', minHeight: '500px' }}>
                    <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CheckCircle2 size={22} color="var(--accent-primary)" style={{ filter: 'drop-shadow(0 0 6px rgba(255,107,53,0.4))' }} />
                        AI Diagnosis
                    </h2>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>

                        {/* Empty State */}
                        {!result && !isScanning && (
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-tertiary)', gap: '1rem' }}>
                                <div className="animate-float" style={{ opacity: 0.3 }}>
                                    <Activity size={56} />
                                </div>
                                <p>Upload an image and run AI diagnostics to receive detailed insights.</p>
                            </div>
                        )}

                        {/* Loading State */}
                        {isScanning && (
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
                                <div className="spin-loader" />
                                <p className="text-gradient" style={{ fontWeight: '600', fontSize: '1.1rem' }}>Analyzing with Gemini Vision...</p>
                                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>Identifying diseases, estimating severity</p>
                            </div>
                        )}

                        {/* Results */}
                        {result && !isScanning && (
                            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                                {/* Detection Tags */}
                                <div className="result-card">
                                    <h3 className="font-tech" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '0.75rem' }}>Detected Conditions</h3>
                                    {result.detections && result.detections.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            {result.detections.map((d, i) => (
                                                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                                                    <span className="result-tag">
                                                        <AlertCircle size={14} /> {d.disease}
                                                    </span>
                                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                        <span className={`severity-badge severity-${d.severity}`}>{d.severity}</span>
                                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>{d.confidence}%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p style={{ color: 'var(--success)', fontWeight: '500' }}>✓ No skin diseases detected — your dog appears healthy!</p>
                                    )}
                                </div>

                                {/* Summary */}
                                <div className="result-card">
                                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Stethoscope size={14} /> Analysis
                                    </h3>
                                    <p style={{ lineHeight: '1.7', fontSize: '0.95rem' }}>{result.summary}</p>
                                </div>

                                {/* Precautions */}
                                <div className="result-card">
                                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Shield size={14} /> Precautions
                                    </h3>
                                    <p style={{ lineHeight: '1.7', fontSize: '0.95rem' }}>{result.precautions}</p>
                                </div>

                                {/* Recommendation */}
                                <div style={{ background: 'rgba(255, 107, 53, 0.08)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 107, 53, 0.2)' }}>
                                    <h3 style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '0.5rem' }}>Recommended Action</h3>
                                    <p style={{ lineHeight: '1.7', fontSize: '0.95rem', fontWeight: '500' }}>{result.recommendation}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Disclaimer */}
                    <div style={{ padding: '0.85rem', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.15)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.6rem', alignItems: 'flex-start', color: 'var(--warning)', fontSize: '0.82rem', marginTop: 'auto' }}>
                        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <p><strong>Disclaimer:</strong> AI-based analysis for informational use only. Always consult a veterinarian.</p>
                    </div>
                </div>

            </div>
        </div>
    );
}
