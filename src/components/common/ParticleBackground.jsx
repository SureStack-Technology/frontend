import React, { useMemo, useState, useEffect } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

const ParticleBackground = ({ theme }) => {

    // Define dynamic colors based on the theme prop
    const particleColor = theme === 'dark' ? '#22d3ee' : '#334155';
    const lineColor = theme === 'dark' ? '#0e7490' : '#94a3b8';
    const opacity = theme === 'dark' ? 0.35 : 0.22;

    const [init, setInit] = useState(false);

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => {
            setInit(true);
        });
    }, []);

    const particlesOptions = useMemo(() => ({

        background: { color: { value: "transparent" } },
        fpsLimit: 120,
        detectRetina: true,
        interactivity: {
            events: {
                onClick: { enable: true, mode: "push" },
                onHover: { enable: true, mode: "repulse" },
            },
            modes: {
                push: { quantity: 4 },
                repulse: { distance: 100, duration: 0.4 },
            },
        },
        particles: {
            color: { value: particleColor },
            links: {
                color: lineColor,
                distance: 150,
                enable: true,
                opacity: opacity,
                width: 1,
            },
            move: {
                enable: true,
                speed: 1,
                outModes: { default: "bounce" },
            },
            number: {
                density: { enable: true, area: 800 },
                value: theme === 'dark' ? 90 : 55
            },
            opacity: { value: opacity },
            size: { value: { min: 1, max: 4 } },
        },
    }), [theme, particleColor, lineColor, opacity]);

    // Render nothing until the engine is ready: a placeholder here would push
    // the whole page down for the first frames.
    if (!init) return null;

    return (
        <Particles id="tsparticles"
            aria-hidden="true"
            options={particlesOptions}
            className="fixed inset-0 z-0 h-full w-full"/>
    );
};

export default ParticleBackground;
