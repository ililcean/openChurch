import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import { X, Save, MapPin, RotateCcw, Church, Star } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Draggable marker component
const DraggableMarker = ({ position, onPositionChange, type = 'church' }) => {
  const markerRef = useRef(null);

  const icon = useMemo(() => {
    const color = type === 'church' ? '#8b4231' : '#c9a089';
    const size = type === 'church' ? 40 : 30;

    return L.divIcon({
      html: `
        <div style="
          width: ${size}px;
          height: ${size}px;
          background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);
          border: 3px solid white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: grab;
        ">
          <svg style="transform: rotate(45deg); width: ${size/2}px; height: ${size/2}px;" viewBox="0 0 24 24" fill="white">
            ${type === 'church'
              ? '<path d="M12 2L14 6H18L15 9L16 13L12 10L8 13L9 9L6 6H10L12 2Z M10 14V22H14V14H10Z"/>'
              : '<polygon points="12,2 15,9 22,9 17,14 19,22 12,17 5,22 7,14 2,9 9,9" />'
            }
          </svg>
        </div>
      `,
      className: 'draggable-marker',
      iconSize: [size, size],
      iconAnchor: [size/2, size],
    });
  }, [type]);

  const eventHandlers = useMemo(() => ({
    dragend() {
      const marker = markerRef.current;
      if (marker) {
        const newPos = marker.getLatLng();
        onPositionChange({ lat: newPos.lat, lng: newPos.lng });
      }
    },
  }), [onPositionChange]);

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={[position.lat, position.lng]}
      ref={markerRef}
      icon={icon}
    />
  );
};

// Component to center map on marker
const MapController = ({ center }) => {
  const map = useMapEvents({});

  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center, map]);

  return null;
};

const LocationEditor = ({ item, itemType = 'church', onClose, onSave }) => {
  const { t, i18n } = useTranslation();
  const [position, setPosition] = useState({
    lat: item.location?.lat || 42.7339,
    lng: item.location?.lng || 25.4858
  });
  const [originalPosition] = useState({
    lat: item.location?.lat || 42.7339,
    lng: item.location?.lng || 25.4858
  });
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handlePositionChange = useCallback((newPos) => {
    setPosition(newPos);
    setHasChanges(
      Math.abs(newPos.lat - originalPosition.lat) > 0.000001 ||
      Math.abs(newPos.lng - originalPosition.lng) > 0.000001
    );
  }, [originalPosition]);

  const handleReset = useCallback(() => {
    setPosition(originalPosition);
    setHasChanges(false);
  }, [originalPosition]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(item._id, position);
      onClose();
    } catch (error) {
      console.error('Error saving location:', error);
    } finally {
      setSaving(false);
    }
  };

  const itemName = item.name?.[i18n.language] || item.name?.bg || 'Unknown';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-stone-200 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              itemType === 'church'
                ? 'bg-gradient-to-br from-amber-100 to-orange-100'
                : 'bg-gradient-to-br from-purple-100 to-indigo-100'
            }`}>
              {itemType === 'church'
                ? <Church className="w-5 h-5 text-amber-600" />
                : <Star className="w-5 h-5 text-purple-600" />
              }
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-800">{t('admin.editLocation', 'Edit Location')}</h2>
              <p className="text-sm text-stone-500 truncate max-w-md">{itemName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instructions */}
        <div className="px-6 py-3 bg-amber-50 border-b border-amber-100">
          <p className="text-sm text-amber-800 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span><strong>Drag the marker</strong> to the correct location, then click Save.</span>
          </p>
        </div>

        {/* Map */}
        <div className="flex-1 relative min-h-[400px]">
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={15}
            style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            className="z-0"
            whenReady={(map) => {
              setTimeout(() => {
                map.target.invalidateSize();
              }, 100);
            }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController center={position} />
            <DraggableMarker
              position={position}
              onPositionChange={handlePositionChange}
              type={itemType}
            />
          </MapContainer>
        </div>

        {/* Coordinates Display */}
        <div className="px-6 py-3 bg-stone-50 border-t border-stone-200">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-stone-500">Latitude:</span>
                <span className="ml-2 font-mono text-stone-800">{position.lat.toFixed(6)}</span>
              </div>
              <div>
                <span className="text-stone-500">Longitude:</span>
                <span className="ml-2 font-mono text-stone-800">{position.lng.toFixed(6)}</span>
              </div>
            </div>
            {hasChanges && (
              <span className="text-amber-600 font-medium flex items-center gap-1">
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                Unsaved changes
              </span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-200 flex items-center justify-between">
          <button
            onClick={handleReset}
            disabled={!hasChanges}
            className="px-4 py-2 text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges || saving}
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Location'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationEditor;
