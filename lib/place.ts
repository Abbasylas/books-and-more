import type { Pin } from "./types.ts";

/** Opens Google Maps at the pin, in the app or in a browser. */
export const mapLink = ({ lat, lng }: Pin) => `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;

/** Wider than this it says which part of town, not which door. */
const TOO_WIDE = 500;
const SHARP = 20;
const SHARPEN_FOR = 7000;

export type Lost = "denied" | "wide" | "failed";

/**
 * Finds where the visitor is. The first answer of a phone is often a rough one,
 * so it keeps listening for a few seconds and takes the sharpest.
 */
export function findMe(): Promise<Pin> {
  return new Promise((done, lost: (why: Lost) => void) => {
    if (!navigator.geolocation) return lost("failed");
    let best: Pin | null = null;
    let timer = 0;
    const end = (why: Lost = "failed") => {
      navigator.geolocation.clearWatch(watch);
      clearTimeout(timer);
      if (!best) lost(why);
      else if (best.within > TOO_WIDE) lost("wide");
      else done(best);
    };
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!best || coords.accuracy < best.within) best = { lat: coords.latitude, lng: coords.longitude, within: Math.max(1, Math.round(coords.accuracy)) };
        if (best.within <= SHARP) end();
        else if (!timer) timer = window.setTimeout(end, SHARPEN_FOR);
      },
      (e) => end(e.code === e.PERMISSION_DENIED ? "denied" : "failed"),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  });
}
