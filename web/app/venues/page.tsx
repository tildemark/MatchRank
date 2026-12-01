'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

type GameType = 'CHESS' | 'DARTS' | 'BADMINTON' | 'TENNIS' | 'PICKLEBALL' | 'BILLIARDS';

interface Venue {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description?: string | null;
  courts: { id: string; name: string; game: GameType; status: string }[];
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    L?: any;
  }
}

export default function VenuesMapPage() {
  const [leafletReady, setLeafletReady] = useState(false);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [lat, setLat] = useState(14.5736);
  const [lng, setLng] = useState(121.0558);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [stationName, setStationName] = useState('Table 1');
  const [stationGame, setStationGame] = useState<GameType>('BILLIARDS');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const draftMarkerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const venueMarkersRef = useRef<any[]>([]);

  async function loadVenues() {
    try {
      const res = await fetch('/api/venues');
      const data = await res.json();
      setVenues(data.venues ?? []);
    } catch {
      setVenues([]);
    }
  }

  useEffect(() => {
    loadVenues();
  }, []);

  // Initialize Leaflet map once script loads
  useEffect(() => {
    if (!leafletReady || !window.L || !mapContainerRef.current || mapRef.current) return;
    const L = window.L;

    const map = L.map(mapContainerRef.current).setView([lat, lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const draftMarker = L.marker([lat, lng], { draggable: true })
      .addTo(map)
      .bindPopup('📍 New Venue Pin (drag or click map to move)');

    draftMarker.on('dragend', () => {
      const pos = draftMarker.getLatLng();
      setLat(Number(pos.lat.toFixed(6)));
      setLng(Number(pos.lng.toFixed(6)));
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    map.on('click', (e: any) => {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      setLat(nextLat);
      setLng(nextLng);
      draftMarker.setLatLng([nextLat, nextLng]).openPopup();
    });

    mapRef.current = map;
    draftMarkerRef.current = draftMarker;
  }, [leafletReady]);

  // Render existing venue markers whenever venues list changes
  useEffect(() => {
    if (!leafletReady || !window.L || !mapRef.current) return;
    const L = window.L;

    venueMarkersRef.current.forEach((m) => m.remove());
    venueMarkersRef.current = venues.map((v) => {
      const courtsText = v.courts.map((c) => `${c.name} (${c.game})`).join(', ');
      return L.circleMarker([v.latitude, v.longitude], {
        radius: 9,
        color: '#38bdf8',
        fillColor: '#0284c7',
        fillOpacity: 0.9,
      })
        .addTo(mapRef.current)
        .bindPopup(`<strong>${v.name}</strong><br/>${v.address}${courtsText ? `<br/><em>${courtsText}</em>` : ''}`);
    });
  }, [venues, leafletReady]);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setStatusMsg('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        setLat(nextLat);
        setLng(nextLng);
        if (mapRef.current && draftMarkerRef.current) {
          mapRef.current.setView([nextLat, nextLng], 16);
          draftMarkerRef.current.setLatLng([nextLat, nextLng]).openPopup();
        }
      },
      () => setStatusMsg('Could not get your location. Click anywhere on the map to pin manually.')
    );
  }

  async function handleAddVenue(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/venues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          address,
          latitude: lat,
          longitude: lng,
          description: description || undefined,
          courts: stationName.trim() ? [{ name: stationName.trim(), game: stationGame, isIndoor: true }] : [],
        }),
      });
      if (!res.ok) throw new Error('Failed to save venue');
      setName('');
      setAddress('');
      setDescription('');
      setStatusMsg('Venue pinned and saved!');
      await loadVenues();
    } catch {
      setStatusMsg('Could not save venue. Make sure the database is running.');
    } finally {
      setSaving(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid #334155',
    background: '#0b1220',
    color: '#f1f5f9',
    fontSize: 14,
  };

  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <Script
        src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        strategy="afterInteractive"
        onLoad={() => setLeafletReady(true)}
      />

      <header className="nav">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-badge">📍</span>
            <span>MatchRank Venues</span>
          </Link>
          <nav className="nav-links">
            <Link href="/">Home</Link>
            <Link href="/rankings">Rankings</Link>
            <Link href="/venues" style={{ color: '#38bdf8', fontWeight: 600 }}>
              Venues Map
            </Link>
            <Link href="/play">Web App</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ padding: '32px 24px 64px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: 30 }}>Pin a Venue on the Map</h1>
            <p style={{ margin: 0, color: '#94a3b8' }}>
              Click anywhere on the map (or drag the pin) to set the exact coordinates of your club, court, or billiards hall.
            </p>
          </div>
          <button type="button" onClick={useMyLocation} className="btn btn-secondary" style={{ padding: '9px 16px' }}>
            📍 Use My Current Location
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 32 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 420 }}>
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%', minHeight: 420 }} />
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: 20 }}>Add New Venue</h2>
            <form onSubmit={handleAddVenue} style={{ display: 'grid', gap: 12 }}>
              <input
                style={inputStyle}
                placeholder="Venue Name (e.g. Pioneer Billiards & Sports)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                style={inputStyle}
                placeholder="Address / Barangay & City"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input style={inputStyle} value={lat} readOnly aria-label="Latitude" />
                <input style={inputStyle} value={lng} readOnly aria-label="Longitude" />
              </div>
              <input
                style={inputStyle}
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  style={inputStyle}
                  placeholder="First Court / Table Name"
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                />
                <select
                  style={inputStyle}
                  value={stationGame}
                  onChange={(e) => setStationGame(e.target.value as GameType)}
                >
                  <option value="BILLIARDS">Billiards</option>
                  <option value="BADMINTON">Badminton</option>
                  <option value="PICKLEBALL">Pickleball</option>
                  <option value="TENNIS">Tennis</option>
                  <option value="DARTS">Darts</option>
                  <option value="CHESS">Chess</option>
                </select>
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? 'Saving Venue...' : '📍 Pin & Add Venue'}
              </button>
              {statusMsg && <p style={{ margin: 0, color: '#34d399', fontSize: 14 }}>{statusMsg}</p>}
            </form>
          </div>
        </div>

        <h2 style={{ marginBottom: 14 }}>Pinned Venues ({venues.length})</h2>
        <div className="grid-3">
          {venues.map((v) => (
            <div key={v.id} className="card">
              <h3>{v.name}</h3>
              <p>{v.address}</p>
              <p style={{ fontSize: 12, marginTop: 6 }}>
                Coordinates: {v.latitude.toFixed(4)}, {v.longitude.toFixed(4)}
              </p>
              <div className="variant-tags">
                {v.courts.map((c) => (
                  <span key={c.id} className="tag">
                    {c.name} • {c.game}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
