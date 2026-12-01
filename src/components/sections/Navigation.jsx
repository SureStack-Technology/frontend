import React, { useState, useEffect, useRef } from "react";
import { Menu, X, Shield, LogIn, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import LoginModal from '../auth/LoginModal';
import useAuthStore from "../../stores/useAuthStore";
import useLanguageStore from '../../stores/useLanguageStore';
import LanguageSwitcher from '../common/LanguageSwitcher';
import ThemeSwitcher from "../common/ThemeSwitcher";

const Navigation = () => {

    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false); // State for the Login Modal
    const { t } = useLanguageStore();

    // Section anchors live on the landing page. When a visitor arrives from
    // another route (e.g. /risk), scroll to the requested section after the
    // landing page has mounted.
    const previousPath = useRef(location.pathname);
    useEffect(() => {
        const cameFromOtherRoute = previousPath.current !== location.pathname;
        previousPath.current = location.pathname;

        if (!cameFromOtherRoute || location.pathname !== '/' || !location.hash) return;

        const id = decodeURIComponent(location.hash.slice(1));
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ block: 'start' });
    }, [location.pathname, location.hash]);

    // t() returns the key itself when a locale is missing; fall back to English.
    const tt = (key, fallback) => {
        const value = t(key);
        return value === key ? fallback : value;
    };

    const { isLoggedIn, user, logout } = useAuthStore();

    // Close the drawer on navigation (anchor jumps and route changes).
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname, location.hash]);

    // Escape closes the drawer; lock scroll while it is open.
    useEffect(() => {
        if (!isMenuOpen) return;

        const onKeyDown = (event) => {
            if (event.key === 'Escape') setIsMenuOpen(false);
        };

        document.addEventListener('keydown', onKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [isMenuOpen]);

    // Nav items. `type` drives rendering: anchor → section jump, route → router link,
    // external → new tab, action → login/logout control.
    const navItems = [
        { type: 'anchor', href: "#features", label: t('nav.features'), protected: false },
        { type: 'route', to: '/risk', label: t('nav.risk'), protected: false },
        {
            type: 'anchor',
            href: "#industry-report",
            label: (
                <span className="flex flex-col text-center leading-tight whitespace-nowrap">
                    <span className="block">{tt('nav.state_of_play', 'State of Play')}</span>
                    <span className="block">{tt('nav.report', 'Report')}</span>
                </span>
            ),
            protected: false,
        },
        { type: 'anchor', href: "#team", label: t('nav.team'), protected: false },
        { type: 'anchor', href: "#our_values", label: t('nav.values'), protected: false },
        { type: 'anchor', href: "#blog", label: t('nav.blog'), protected: false },
        { type: 'anchor', href: "#contact", label: t('nav.contact'), protected: false },
        { type: 'route', to: "/dashboard", label: t('nav.dashboard'), protected: true },
        { type: 'route', to: "/documents", label: t('nav.documents'), protected: true },
        { type: 'route', to: "/admin/users", label: t('nav.users'), protected: true, role: 'system' },
        { type: 'external', to: "https://poc.surestack.tech", label: t('nav.concept'), protected: true },
        // Kept after the signed-out section links so it sits directly beside Contact;
        // `always` keeps it visible for signed-in users too (as the old CTA was).
        {
            type: 'external',
            to: "https://demo.surestack.tech",
            cta: true,
            always: true,
            label: 'Prime Intelligence',
        },
        { type: 'action', action: 'login' },
        { type: 'action', action: 'logout' },
    ];

    const handleLogout = () => {
        logout();
    };

    const isActive = (item) => {
        if (item.type === 'anchor') return location.pathname === '/' && location.hash === item.href;
        if (item.type === 'route') return location.pathname === item.to;
        return false;
    };

    // Login/logout control. Desktop matches the ThemeSwitcher button; the mobile
    // drawer keeps the full-width labelled button.
    const AuthAction = ({ variant = 'icon' }) => {
        const isIcon = variant === 'icon';
        const iconButtonClasses =
            'nav-3d__control rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

        if (!isLoggedIn) {
            return (
                <button
                    type="button"
                    onClick={() => {
                        setIsModalOpen(true);
                        setIsMenuOpen(false);
                    }}
                    aria-label="Login"
                    title="Login"
                    className={isIcon ? iconButtonClasses : 'nav-3d__control btn-primary w-full'}
                >
                    <LogIn className={isIcon ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
                    {!isIcon && 'Login'}
                </button>
            );
        }

        return (
            <button
                type="button"
                onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                }}
                aria-label="Logout"
                title="Logout"
                className={
                    isIcon
                        ? iconButtonClasses
                        : 'nav-3d__control flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left font-subheading font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400'
                }
            >
                <LogOut className={isIcon ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
                {!isIcon && 'Logout'}
            </button>
        );
    };

    const NavLinkItem = ({ item, isMobile = false }) => {

        // Action items are rendered separately (AuthAction), never inline.
        if (item.type === 'action') return null;

        // Role-gated items (e.g. Registrations for system users only)
        if (item.role && user?.role !== item.role) {
            return null;
        }

        // Public sections are hidden once signed in (the original product
        // behaviour); protected destinations only appear with a session.
        // `always` items (e.g. the demo link) stay visible in both states.
        if (!item.always) {
            if (isLoggedIn && !item.protected) return null;
            if (!isLoggedIn && item.protected) return null;
        }

        // The demo link keeps its original CTA treatment in both layouts.
        if (item.cta) {
            return (
                <a
                    href={item.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMenuOpen(false)}
                    className={
                        isMobile
                            ? 'nav-3d__cta btn-primary mt-2 w-full text-center text-sm'
                            : 'nav-3d__cta btn-primary ml-2 shrink-0 px-4 py-2 text-center text-sm leading-tight'
                    }
                >
                    {isMobile ? (
                        'Prime Intelligence'
                    ) : (
                        <>
                            Prime
                            <br />
                            Intelligence
                        </>
                    )}
                </a>
            );
        }

        const base = isMobile
            ? 'flex items-center gap-2 rounded-lg px-3 py-3 text-base'
            : 'flex items-center rounded-md px-2.5 py-2 text-sm';

        const state = isActive(item)
            ? 'active bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300'
            : 'text-slate-700 hover:bg-slate-100 hover:text-cyan-700 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-cyan-300';

        const classes = `navigation-link nav-3d__item font-subheading font-semibold transition-colors ${base} ${state}`;
        const ariaCurrent = isActive(item) ? 'true' : undefined;

        if (item.type === 'route') {
            return (
                <Link to={item.to} onClick={() => setIsMenuOpen(false)} className={classes} aria-current={ariaCurrent}>
                    {item.label}
                </Link>
            );
        }

        if (item.type === 'external') {
            return (
                <a
                    href={item.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMenuOpen(false)}
                    className={classes}
                >
                    {item.label}
                </a>
            );
        }

        if (item.type === 'anchor') {
            // On the landing page a plain hash jump is enough; from any other
            // route, navigate back home with the hash so the section exists.
            if (location.pathname === '/') {
                return (
                    <a href={item.href} onClick={() => setIsMenuOpen(false)} className={classes} aria-current={ariaCurrent}>
                        {item.label}
                    </a>
                );
            }

            return (
                <Link to={`/${item.href}`} onClick={() => setIsMenuOpen(false)} className={classes} aria-current={ariaCurrent}>
                    {item.label}
                </Link>
            );
        }

        return null;
    };

    return (
        <>
        <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded-lg focus:bg-cyan-700 focus:px-4 focus:py-2 focus:font-semibold focus:text-white"
        >
            Skip to content
        </a>

        <nav
            aria-label="Primary"
            className="nav-3d fixed inset-x-0 top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between gap-4">

                    <Link to="/" className="nav-3d__brand flex shrink-0 items-center gap-3">
                        <Shield className="h-9 w-9 text-cyan-700 dark:text-cyan-300" aria-hidden="true" />
                        <span className="flex flex-col leading-none">
                            <span className="font-heading text-base font-bold tracking-[0.18em] text-slate-900 dark:text-white">
                                SURESTACK
                            </span>
                            <span className="mt-1 font-subheading text-[0.65rem] font-semibold tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
                                RISK PROTOCOL
                            </span>
                        </span>
                    </Link>

                    {/* Desktop Navigation Links and Controls */}
                    <div className="hidden items-center gap-1 xl:flex">
                        {navItems.filter((item) => item.type !== 'action').map((item, index) => (
                            <NavLinkItem key={index} item={item} />
                        ))}

                        <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />

                        <LanguageSwitcher />
                        <ThemeSwitcher />

                        <AuthAction />
                    </div>

                    {/* Mobile menu button */}
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-menu"
                        className="rounded-lg p-2 text-slate-800 transition-colors hover:bg-slate-100 dark:text-white dark:hover:bg-white/10 xl:hidden"
                    >
                        {isMenuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {isMenuOpen && (
                <div
                    id="mobile-menu"
                    className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:hidden"
                >
                    <div className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
                        {navItems.filter((item) => item.type !== 'action').map((item, index) => (
                            <NavLinkItem key={index} item={item} isMobile={true} />
                        ))}

                        <div className="pt-2">
                            <AuthAction variant="full" />
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
                            <LanguageSwitcher />
                            <ThemeSwitcher />
                        </div>
                    </div>
                </div>
            )}
        </nav>

        {/* Login Modal */}
        <LoginModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
    )
}
export default Navigation;
