import React, { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import useLanguageStore from '../../stores/useLanguageStore';

const LANGUAGE_OPTIONS = [
    { code: 'ar', label: 'العربية' },
    { code: 'de', label: 'Deutsch' },
    { code: 'en', label: 'English' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'zh', label: '中文' },
];

const LanguageSwitcher = () => {

    const { language, setLanguage } = useLanguageStore();
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    // Close on outside click or Escape.
    useEffect(() => {
        if (!isOpen) return;

        const onPointerDown = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const onKeyDown = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen]);

    const handleSelect = (code) => {
        setLanguage(code);
        setIsOpen(false);
    };

    return (
        <div ref={containerRef} className="relative inline-block text-left">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={`Change language, current language ${language.toUpperCase()}`}
                className="nav-3d__control flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
                <Globe size={16} className="text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                <span className="text-sm font-semibold uppercase">{language}</span>
                <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    aria-label="Language"
                    className="absolute end-0 z-50 mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                    {LANGUAGE_OPTIONS.map((lang) => {
                        const selected = language === lang.code;
                        return (
                            <li key={lang.code}>
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    onClick={() => handleSelect(lang.code)}
                                    className={`flex w-full items-center justify-between px-4 py-2 text-start text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
                                        selected
                                            ? 'font-semibold text-cyan-700 dark:text-cyan-300'
                                            : 'text-slate-700 dark:text-slate-200'
                                    }`}
                                >
                                    {lang.label}
                                    {selected && <Check size={14} aria-hidden="true" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default LanguageSwitcher;
