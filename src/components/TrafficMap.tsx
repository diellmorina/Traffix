import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, LayerGroup, Marker } from 'leaflet';
import { type Place, type DrivingRoute } from '@/lib/navigation';
import type { TrafficReport } from '@/lib/reports';

export type MapCommand = { action: 'in' | 'out' | 'locate' | 'focus'; place?: Place; id: number };
export default function TrafficMap({ command, route, selectedPlace, userLocation, vehicleLocation, followLocation, reports, onReportPick, onPick, onLocation, onError }: { command: MapCommand | null; route: DrivingRoute | null; selectedPlace: Place | null; userLocation: Place|null; vehicleLocation: Place|null; followLocation:boolean; reports:TrafficReport[];onReportPick:(report:TrafficReport)=>void; onPick: (place: Place) => void; onLocation: (place: Place) => void; onError: (message: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const routeLayer = useRef<LayerGroup | null>(null);
  const locationLayer = useRef<LayerGroup|null>(null);
  const reportsLayer = useRef<LayerGroup|null>(null);
  const vehicleMarker = useRef<Marker|null>(null);
  const lastVehiclePan = useRef(0);
  const locatedInitially = useRef(false);
  const [ready,setReady] = useState(false);
  const callbacks = useRef({ onPick, onLocation, onError, onReportPick });
  callbacks.current = { onPick, onLocation, onError, onReportPick };
  useEffect(() => {
    let cancelled = false;
    let resize: ResizeObserver | undefined;
    void import('leaflet').then(L => {
      if (cancelled || !container.current) return;
      const instance = L.map(container.current, { zoomControl: false }).setView([20, 0], 2);
      map.current = instance;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(instance);
      routeLayer.current = L.layerGroup().addTo(instance);
      locationLayer.current = L.layerGroup().addTo(instance);
      reportsLayer.current = L.layerGroup().addTo(instance);
      instance.on('click',event=>callbacks.current.onPick({ name:'Selected map location',detail:`${event.latlng.lat.toFixed(5)}, ${event.latlng.lng.toFixed(5)}`,lat:event.latlng.lat,lon:event.latlng.lng }));
      setReady(true);
      resize = new ResizeObserver(() => instance.invalidateSize());
      resize.observe(container.current);
    });
    return () => { cancelled = true; resize?.disconnect(); map.current?.remove(); map.current = null; vehicleMarker.current = null; };
  }, []);
  useEffect(() => {
    const instance = map.current;
    if (!instance || !command) return;
    if (command.action === 'in') instance.zoomIn();
    if (command.action === 'out') instance.zoomOut();
    if (command.action === 'focus' && command.place) instance.flyTo([command.place.lat, command.place.lon], 15);
    if (command.action === 'locate') {
      if (!navigator.geolocation) { callbacks.current.onError('Your browser does not support location access.'); return; }
      navigator.geolocation.getCurrentPosition(position => {
        const place: Place = { name:'Current Location', detail:'Current location', lat:position.coords.latitude, lon:position.coords.longitude };
        instance.flyTo([place.lat,place.lon],15);
        callbacks.current.onLocation(place);
      }, () => callbacks.current.onError('Location access is unavailable. Allow location access or enter a starting address.'), { timeout:10000 });
    }
  }, [command,ready]);
  useEffect(() => {
    void import('leaflet').then(L => {
      const instance = map.current;
      const layer = locationLayer.current;
      if (!instance || !layer) return;
      layer.clearLayers();
      if (!userLocation) return;
      L.marker([userLocation.lat,userLocation.lon], { icon:L.divIcon({ className:'', html:'<div class="user-pin"></div>', iconSize:[18,18] }) }).addTo(layer).bindTooltip('Current Location');
      if(followLocation||!locatedInitially.current){
        instance.flyTo([userLocation.lat,userLocation.lon], 15);
        locatedInitially.current=true;
      }
    });
  }, [userLocation,ready,followLocation]);
  useEffect(() => {
    void import('leaflet').then(L => {
      const instance = map.current;
      const layer = routeLayer.current;
      if (!instance || !layer) return;
      layer.clearLayers();
      if (route) {
        const points = route.geometry.coordinates.map(([lon,lat]) => [lat,lon] as [number,number]);
        const color = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
        const line = L.polyline(points, { color, weight:6, opacity:0.9 }).addTo(layer);
        instance.fitBounds(line.getBounds(), { padding:[65,100] });
        if (selectedPlace) L.marker([selectedPlace.lat,selectedPlace.lon], { icon:L.divIcon({ className:'', html:'<div class="map-pin landmark">⚑</div>', iconSize:[36,36], iconAnchor:[18,18] }) }).addTo(layer).bindTooltip(selectedPlace.name);
      }
    });
  }, [route, selectedPlace,ready]);
  useEffect(() => {
    void import('leaflet').then(L => {
      const instance = map.current;
      if (!instance) return;
      if (!vehicleLocation) {
        vehicleMarker.current?.remove();
        vehicleMarker.current = null;
        return;
      }
      const position: [number, number] = [vehicleLocation.lat, vehicleLocation.lon];
      if (!vehicleMarker.current) {
        vehicleMarker.current = L.marker(position, {
          icon: L.divIcon({ className: '', html: '<div class="demo-vehicle-marker"><span></span></div>', iconSize: [32, 32], iconAnchor: [16, 16] }),
          zIndexOffset: 1000,
        }).addTo(instance);
      } else {
        vehicleMarker.current.setLatLng(position);
      }
      if (Date.now() - lastVehiclePan.current >= 800) {
        lastVehiclePan.current = Date.now();
        instance.panTo(position, { animate: true, duration: 0.7 });
      }
    });
  }, [vehicleLocation, ready]);
  useEffect(()=>{
    void import('leaflet').then(L=>{
      const layer=reportsLayer.current;
      if(!layer)return;
      layer.clearLayers();
      for(const report of reports) L.marker([report.lat,report.lon],{icon:L.divIcon({className:'',html:`<div class="map-pin landmark">${report.category==='Police'?'★':report.category==='Speed camera'?'◉':'!'}</div>`,iconSize:[36,36],iconAnchor:[18,18]})}).addTo(layer).bindTooltip(report.category).on('click',()=>callbacks.current.onReportPick(report));
    });
  },[reports,ready]);
  return <div ref={container} className="street-map" aria-label="Interactive map" />;
}