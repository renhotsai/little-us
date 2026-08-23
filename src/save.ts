export type SaveData = {
  v: number;
  unlocked: number;      // highest chapter index unlocked (0-based)
  cleared: string[];     // chapter ids cleared
  mementos: string[];    // memento item keys collected
};

const KEY = 'littleus.save.v1';

const fresh = (): SaveData => ({ v: 1, unlocked: 0, cleared: [], mementos: [] });

export function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw) as SaveData;
    if (!d || d.v !== 1) return fresh();
    return { ...fresh(), ...d };
  } catch {
    return fresh();
  }
}

export function save(d: SaveData) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ }
}

export function clearSave() {
  try { localStorage.removeItem(KEY); } catch { /* noop */ }
}

/** Backup code so a phone swap doesn't lose the story. Swappable for Supabase later. */
export function exportCode(d: SaveData): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(d))));
}
export function importCode(code: string): SaveData | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as SaveData; }
  catch { return null; }
}
