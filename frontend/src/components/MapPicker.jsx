import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

function ClickPin({ onPin }) {
  useMapEvents({ click: (e) => onPin({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

export default function MapPicker({ position, onPin }) {
  const icon = L.divIcon({
    className: '',
    html: '<div class="map-marker"><span></span></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
  return (
    <MapContainer
      center={position ? [position.lat, position.lng] : [30.901, 75.8573]}
      zoom={position ? 15 : 12}
      className="h-64 w-full rounded-[4px]"
      style={{ border: '1px solid rgba(255,176,46,.12)' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution="&copy; OpenStreetMap &copy; CARTO"
      />
      <ClickPin onPin={onPin} />
      {position && <Marker position={[position.lat, position.lng]} icon={icon} />}
    </MapContainer>
  );
}