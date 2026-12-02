import { useEffect, useRef, useState } from 'react';
import { loadMaps } from '../services/hooks';
// Read-only when onPick is absent; click-to-pin when provided.
export default function Map({ lat, lng, onPick, height = 320 }) {
  const el = useRef(); const [err, setErr] = useState('');
  useEffect(() => {
    loadMaps().then((g) => {
      const center = { lat: lat ?? 30.1575, lng: lng ?? 71.5249 };
      const map = new g.maps.Map(el.current, { center, zoom: lat != null ? 14 : 5, disableDefaultUI: true, zoomControl: true });
      let marker = lat != null ? new g.maps.Marker({ position: center, map }) : null;
      if (onPick) map.addListener('click', (e) => {
        const p = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        marker ? marker.setPosition(p) : (marker = new g.maps.Marker({ position: p, map }));
        onPick(p);
      });
    }).catch((e) => setErr(e.message));
  }, [lat, lng]);
  return err ? <div className="map-fallback" style={{ height }}>{err}</div> : <div ref={el} className="map" style={{ height }} />;
}
