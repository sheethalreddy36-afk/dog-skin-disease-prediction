import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Navigation, AlertCircle, Phone, Clock, ExternalLink } from 'lucide-react';
import axios from 'axios';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function ChangeView({ center, zoom }) {
    const map = useMap();
    map.setView(center, zoom);
    return null;
}

export default function Clinics() {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);
    const [clinics, setClinics] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const defaultCenter = [40.7128, -74.006];
    const center = location ? [location.lat, location.lng] : defaultCenter;

    useEffect(() => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser');
            setIsLoading(false);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLocation({ lat: latitude, lng: longitude });
                fetchNearbyVets(latitude, longitude);
            },
            () => {
                setError('Unable to retrieve your location.');
                setIsLoading(false);
            }
        );
    }, []);

    const fetchNearbyVets = async (lat, lng) => {
        setIsLoading(true);
        const radius = 50000;
        const query = `[out:json][timeout:25];(node["amenity"="veterinary"](around:${radius},${lat},${lng});way["amenity"="veterinary"](around:${radius},${lat},${lng}););out center;`;
        try {
            const response = await axios.post('https://overpass-api.de/api/interpreter', query, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            const elements = response.data.elements;
            setClinics(elements.map(el => ({
                id: el.id,
                lat: el.lat || el.center?.lat,
                lng: el.lon || el.center?.lon,
                name: el.tags?.name || 'Veterinary Clinic',
                phone: el.tags?.phone || 'Not listed',
                opening_hours: el.tags?.opening_hours || 'Not listed',
                website: el.tags?.website || null,
                address: [el.tags?.['addr:street'], el.tags?.['addr:housenumber'], el.tags?.['addr:city']].filter(Boolean).join(' ') || 'Address not listed'
            })));
        } catch {
            setError('Failed to load clinics.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="clinics-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: 'calc(100vh - 120px)' }}>
            <header style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                    Find <span className="text-gradient">Nearby Vets</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>Locate veterinary clinics closest to you for professional care.</p>
            </header>

            {error && (
                <div style={{ padding: '0.85rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.6rem', alignItems: 'center', color: 'var(--error)', fontSize: '0.9rem' }}>
                    <AlertCircle size={18} /> {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 350px) 1fr', gap: '2rem', flex: 1, minHeight: '450px' }}>
                {/* Sidebar */}
                <div className="glass-panel animate-slide-left" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                        <Navigation size={18} color="var(--accent-primary)" style={{ filter: 'drop-shadow(0 0 6px rgba(255,107,53,0.4))' }} /> Local Clinics
                        {!isLoading && <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{clinics.length} found</span>}
                    </h2>

                    {isLoading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '1rem' }}>
                            <div className="spin-loader" />
                            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>Locating clinics...</p>
                        </div>
                    ) : clinics.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-tertiary)' }}>
                            <p>No clinics found nearby.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {clinics.map((clinic) => (
                                <div key={clinic.id} className="result-card" style={{ padding: '1rem' }}>
                                    <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>{clinic.name}</h3>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                                        <MapPin size={13} /> {clinic.address}
                                    </p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                                        <Phone size={13} /> {clinic.phone}
                                    </p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        <Clock size={13} /> {clinic.opening_hours}
                                    </p>
                                    {clinic.website && (
                                        <a href={clinic.website} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: 'var(--accent-primary)', marginTop: '0.4rem' }}>
                                            <ExternalLink size={12} /> Website
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Map */}
                <div className="glass-panel animate-slide-right" style={{ overflow: 'hidden', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
                    <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                            attribution='&copy; OpenStreetMap &copy; CARTO'
                            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        />
                        {location && <ChangeView center={center} zoom={13} />}
                        {location && (
                            <Marker position={[location.lat, location.lng]}>
                                <Popup>You are here</Popup>
                            </Marker>
                        )}
                        {clinics.map((clinic) => (
                            <Marker key={clinic.id} position={[clinic.lat, clinic.lng]}>
                                <Popup>
                                    <div style={{ color: '#000' }}>
                                        <strong>{clinic.name}</strong><br />
                                        {clinic.address}<br />
                                        {clinic.phone !== 'Not listed' && clinic.phone}
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </div>
        </div>
    );
}
