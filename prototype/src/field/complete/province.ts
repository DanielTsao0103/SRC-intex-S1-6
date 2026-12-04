import type {CapturePayload} from './model';

export const provinces: Record<string,string> = {
 'SB-CE':'Central', 'SB-CH':'Choiseul', 'SB-GU':'Guadalcanal', 'SB-CT':'Honiara',
 'SB-IS':'Isabel', 'SB-MK':'Makira-Ulawa', 'SB-ML':'Malaita', 'SB-RB':'Rennell and Bellona',
 'SB-TE':'Temotu', 'SB-WE':'Western',
};

// Natural Earth 2021 via geoBoundaries gbOpen SLB-ADM1-17018030, public domain.
// See docs/field-app-guide.md for the snapshot and simplification. Each island is
// one exterior ring without holes. Never extrapolate to the nearest island.
export function matchProvince(location: CapturePayload['location'], areas: Record<string,number[][][]>): string {
 const {latitude: y, longitude: x, accuracy} = location;
 if (![x,y,accuracy].every(Number.isFinite) || accuracy < 0 || x < 155 || x > 171 || y < -13 || y > -4) return '';
 // Conservative lower bound on metres per degree in this latitude range.
 // Also leave a margin for generalized shorelines and province borders.
 const margin = Math.max(accuracy, 100) / 108000;
 let match = '';
 for (const [code, islands] of Object.entries(areas)) {
  for (const ring of islands) {
   let inside = false;
   for (let i = 1; i < ring.length; i++) {
    const [ax,ay] = ring[i-1], [bx,by] = ring[i];
    const dx = bx-ax, dy = by-ay;
    const t = Math.max(0, Math.min(1, ((x-ax)*dx + (y-ay)*dy) / (dx*dx + dy*dy || 1)));
    if (Math.hypot(x-ax-t*dx, y-ay-t*dy) <= margin) return '';
    if ((ay > y) !== (by > y) && x < ax + dx*(y-ay)/dy) inside = !inside;
   }
   if (inside) {
    if (match && match !== code) return '';
    match = code;
   }
  }
 }
 return match;
}
