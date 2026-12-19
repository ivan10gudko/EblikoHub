import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    fade: number;
    color: string;
}

interface Rocket {
    x: number;
    y: number;
    vy: number;
    burstAt: number;
    color: string;
}

const COLORS = ["#ffa31a", "#ffd27a", "#ffffff", "#ff5d73", "#5ec8ff", "#8dff9b"];
const GRAVITY = 0.05;
const DRAG = 0.975;
const LAUNCH_EVERY = 32;
const PARTICLES_PER_BURST = 80;

const random = (min: number, max: number) => min + Math.random() * (max - min);
const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

const burst = (x: number, y: number, color: string): Particle[] =>
    Array.from({ length: PARTICLES_PER_BURST }, (_, index) => {
        const angle = (index / PARTICLES_PER_BURST) * Math.PI * 2;
        const speed = random(1, 6);
        return {
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            fade: random(0.009, 0.018),
            color: index % 5 === 0 ? "#ffffff" : color,
        };
    });

export const Fireworks = ({ className }: { className?: string }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context || reducedMotion) return;

        let width = 0;
        let height = 0;
        const resize = () => {
            const ratio = window.devicePixelRatio || 1;
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        let particles = [0.15, 0.85, 0.5].flatMap((position, index) =>
            burst(width * position, height * (index === 2 ? 0.12 : 0.3), COLORS[index]),
        );
        let rockets: Rocket[] = [];
        let sinceLaunch = 0;
        let previousTime = performance.now();
        let frame = 0;

        const draw = (time: number) => {
            const step = Math.min(3, (time - previousTime) / (1000 / 60));
            previousTime = time;

            context.globalCompositeOperation = "destination-out";
            context.fillStyle = `rgba(0, 0, 0, ${Math.min(1, 0.22 * step)})`;
            context.fillRect(0, 0, width, height);
            context.globalCompositeOperation = "lighter";

            sinceLaunch += step;
            if (sinceLaunch >= LAUNCH_EVERY) {
                sinceLaunch = 0;
                const burstAt = height * random(0.1, 0.45);
                rockets.push({
                    x: width * random(0.08, 0.92),
                    y: height,
                    vy: -Math.sqrt(2 * GRAVITY * 3 * (height - burstAt)),
                    burstAt,
                    color: randomColor(),
                });
            }

            rockets = rockets.filter((rocket) => {
                rocket.y += rocket.vy * step;
                rocket.vy += GRAVITY * 3 * step;
                if (rocket.y <= rocket.burstAt || rocket.vy >= 0) {
                    particles.push(...burst(rocket.x, rocket.y, rocket.color));
                    return false;
                }
                context.globalAlpha = 1;
                context.fillStyle = rocket.color;
                context.fillRect(rocket.x - 1.5, rocket.y, 3, 8);
                return true;
            });

            particles = particles.filter((particle) => {
                particle.vx *= Math.pow(DRAG, step);
                particle.vy = particle.vy * Math.pow(DRAG, step) + GRAVITY * step;
                particle.x += particle.vx * step;
                particle.y += particle.vy * step;
                particle.life -= particle.fade * step;
                if (particle.life <= 0) return false;

                context.globalAlpha = particle.life;
                context.fillStyle = particle.color;
                context.beginPath();
                context.arc(particle.x, particle.y, 2.2, 0, Math.PI * 2);
                context.fill();
                return true;
            });

            context.globalAlpha = 1;
            frame = requestAnimationFrame(draw);
        };

        frame = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", resize);
        };
    }, [reducedMotion]);

    return <canvas ref={canvasRef} aria-hidden className={className} />;
};
