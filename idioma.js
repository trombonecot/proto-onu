'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The language of the game: English is the base, and Catalan is laid over it when it is the one chosen in Options.
// ?lang=ca or ?lang=en in the address decides for a test. A word that is missing in Catalan is read in English.
const LANGS = { en: 'English', ca: 'Català' };
const LANG = (() => { const q = new URLSearchParams(location.search).get('lang'); if (LANGS[q]) return q; try { const o = JSON.parse(localStorage.getItem('secretari-general-options') || '{}'); return LANGS[o.lang] ? o.lang : 'en'; } catch (e) { return 'en'; } })();
document.documentElement.lang = LANG;
if (LANG === 'ca') {
  const plain = x => x && typeof x === 'object' && !Array.isArray(x) && !(x instanceof RegExp);
  const lay = (base, over) => { for (const k of Object.keys(over)) { const d = Object.getOwnPropertyDescriptor(over, k); if (!d.get && plain(d.value) && plain(base[k])) lay(base[k], d.value); else Object.defineProperty(base, k, { configurable: true, enumerable: true, ...(d.get ? { get: d.get } : { value: d.value, writable: true }) }); } };
  const { CAPTIONS, VIEWS: WINDOWS, ...VEUS } = CATALA, BASE = { TEXT, VOICES, LATELY, MEMORY, ARGS, FLOOR_NO, FLOOR_ASK, ARGS2, ARGS_TO, LINES, SPOKEN, FIELD, CALLED, ABOUT_YOU, AGAIN, LOST, FAREWELL };
  for (const k in VEUS) lay(BASE[k], VEUS[k]);
  for (const k in CAPTIONS) ARCHIVE[k][0] = CAPTIONS[k];
  for (const v of VIEWS) v[0] = WINDOWS[v[0]] || v[0];
  for (const c of TEXT.countries.concat(Object.values(TEXT.newCountries))) c[0] = TEXT.land[c[0]] || c[0];
  document.title = TEXT.title;
}
