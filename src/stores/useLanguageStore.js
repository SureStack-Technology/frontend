import { create } from 'zustand';
import { fetchLocalizedRecords } from '../services/documentService';

import ar from '../locales/ar.json';
import de from '../locales/de.json';
import en from '../locales/en.json';
import es from '../locales/es.json';
import fr from '../locales/fr.json';
import tr from '../locales/tr.json';
import zh from '../locales/zh.json';

const locales = { ar, de, en, es, fr, tr, zh };

const isSupported = (code) => Object.prototype.hasOwnProperty.call(locales, code);

/**
 * Merge a locale over the English base so any key that has not been
 * translated yet still renders English copy instead of the raw key path.
 */
const withFallback = (code) => {
    const base = locales.en || {};
    const selected = locales[code] || {};
    const merge = (a, b) => {
        const out = { ...a };
        Object.keys(b).forEach((key) => {
            const value = b[key];
            out[key] = value && typeof value === 'object' && !Array.isArray(value)
                ? merge(a?.[key] || {}, value)
                : value;
        });
        return out;
    };
    return merge(base, selected);
};

/**
 * 1. Check if user previously selected a language in this browser
 * 2. Detect browser language (e.g., "en-US" -> "en")
 * 3. Use browser language if supported, otherwise default to "en"
 * @returns 
 */
const getInitialLanguage = () => {

    if (typeof window === 'undefined') return 'en';

    const saved = window.localStorage.getItem('app-lang');
    if (saved && isSupported(saved)) return saved;

    const browserLang = navigator.language.split('-')[0];
    
    return isSupported(browserLang) ? browserLang : 'en';
};

const initialLanguage = getInitialLanguage();

const useLanguageStore = create((set, get) => ({

  language: initialLanguage,
  staticLabels: withFallback(initialLanguage),
  data: {
    values: [],
    features: [],
    advantages: []
  },
  loading: false,
  initialised: false,

  setLanguage: async (newLang) => {

    const language = isSupported(newLang) ? newLang : 'en';

    set({ 
      language, 
      staticLabels: withFallback(language),
      loading: true 
    });

    localStorage.setItem('app-lang', language);

    // Keep the document language/direction in sync with the UI copy.
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
    
    // Fetch all data for the new language simultaneously
    try {
      const [values, features, advantages] = await Promise.all([
          fetchLocalizedRecords('values','value', language),
          fetchLocalizedRecords('features','feature', language),
          fetchLocalizedRecords('advantages','advantage', language)
      ]);

      set({ 
          data: { values, features, advantages }, 
          loading: false,
          initialised: true
      });
    } catch (err) {
      console.error("Language sync failed", err);
    } finally {
      set({ loading: false });
    }
  },

  // Helper to get nested keys like 'nav.features'
  t: (path) => {
    const labels = get().staticLabels;
    if (!labels) return path;
    return path.split('.').reduce((obj, key) => obj?.[key], labels) || path;
  },

  init: () => get().setLanguage(get().language)
}));

export default useLanguageStore;