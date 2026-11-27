import { beforeEach, vi } from 'vitest';

// Node 25+ expose son propre `localStorage` (stockage web expérimental) qui masque celui de happy-dom
// et plante ou renvoie undefined sans --localstorage-file. On le remplace, pour les tests, par un
// stockage en mémoire si l'objet disponible n'est pas utilisable (Node 22 LTS : rien à faire).
function stockageUtilisable() {
  try {
    const s = globalThis.localStorage;
    return !!s && typeof s.getItem === 'function' && typeof s.length === 'number';
  } catch {
    return false;
  }
}

function creerStockageMemoire() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); },
    clear: () => { m.clear(); }
  };
}

if (!stockageUtilisable()) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: creerStockageMemoire(), configurable: true, writable: true
  });
}

// En test, import.meta.env.DEV = true,
// donc storage.js cible localhost:8090.
// Sans ce garde-fou, les tests qui ne
// mockent pas fetch tentent une vraie
// connexion → ECONNREFUSED.
// Les tests qui simulent un backend
// réassignent fetch eux-mêmes,
// donc ce mock par défaut ne les gêne pas.
beforeEach(() => {
  globalThis.fetch = vi.fn(() =>
    Promise.reject(
      new Error('Réseau désactivé pendant les tests')
    )
  );
});
