"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/lang-provider";

// Same setup as kobo v2's studio map: OpenStreetMap tiles (free with attribution), tinted to the stone palette in CSS.
const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const PIN_SVG = '<svg viewBox="0 0 24 32" width="26" height="35" aria-hidden="true"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0Z" fill="#1b1b1b"/><circle cx="12" cy="11.5" fill="#fff" r="4.2"/></svg>';

/** Small studio map with one pin. Static until tapped, so it never hijacks scrolling on phones. */
export function FooterMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const [active, setActive] = useState(false);
  const { t } = useLang();

  useEffect(() => {
    let cancelled = false;
    void import("leaflet").then((L) => {
      if (cancelled || !el.current || map.current) return;
      const m = L.map(el.current, {
        center: [lat, lng],
        zoom: 15,
        zoomControl: false,
        dragging: false,
        touchZoom: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        attributionControl: true,
      });
      L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(m);
      m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
      const icon = L.divIcon({ className: "studio-pin", html: PIN_SVG, iconSize: [26, 35], iconAnchor: [13, 35] });
      L.marker([lat, lng], { icon, keyboard: false }).addTo(m);
      map.current = m;
      setTimeout(() => m.invalidateSize(), 0);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, [lat, lng]);

  function activate() {
    const m = map.current;
    if (!m) return;
    m.dragging.enable();
    m.touchZoom.enable();
    m.doubleClickZoom.enable();
    m.scrollWheelZoom.enable();
    setActive(true);
  }

  return (
    <div className="footer-map-wrap">
      <div aria-label={label} className="studio-map footer-map" ref={el} role="region" />
      {!active ? (
        <button className="footer-map-cover" onClick={activate} type="button">
          <span>{t("タップして地図を動かす", "Tap to move the map")}</span>
        </button>
      ) : null}
    </div>
  );
}
