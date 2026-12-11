import BoltIcon from "@mui/icons-material/Bolt";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import CasinoIcon from "@mui/icons-material/Casino";
import LayersIcon from "@mui/icons-material/Layers";
import TimerIcon from "@mui/icons-material/Timer";
import TouchAppIcon from "@mui/icons-material/TouchApp";
import { useState, type ElementType } from "react";
import { cn } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";

interface GuideSlide {
    title: string;
    lead: string;
    points: string[];
    icon: ElementType;
    image: string;
}

const slides: GuideSlide[] = [
    {
        title: "Let the wheel pick",
        lead: "Can't decide what to watch next? Build a list, spin, and the wheel decides.",
        points: [
            "You always have one current wheel - it is saved for you.",
            "Fill it with titles from your own watchlist.",
        ],
        icon: CasinoIcon,
        image: "/wheel-guide/step-1.webp",
    },
    {
        title: "Two modes",
        lead: "Choose how the game treats a winner.",
        points: [
            "Elimination - a 1x winner leaves the wheel and drops to the bottom of the list.",
            "Instant - every title stays on the wheel, spin as long as you like.",
        ],
        icon: LayersIcon,
        image: "/wheel-guide/step-2.webp",
    },
    {
        title: "How a spin works",
        lead: "All slices are the same size - fortune is decided by the multiplier.",
        points: [
            "A higher multiplier means a higher chance, not a bigger slice.",
            "The name above the pointer follows the wheel while it spins.",
        ],
        icon: TouchAppIcon,
        image: "/wheel-guide/step-3.webp",
    },
    {
        title: "Doubles",
        lead: "Want a favourite to win more often? Boost it.",
        points: [
            "Click a slice or a row in the list to go 1x → 2x … up to 5x.",
            "Every win takes one step off the multiplier (4x → 3x). In Elimination a title leaves the wheel only when it wins at 1x.",
        ],
        icon: BoltIcon,
        image: "/wheel-guide/step-4.webp",
    },
    {
        title: "Spin time",
        lead: "From 1 to 20 seconds - make it quick or dramatic.",
        points: [
            "You can change it between spins at any moment.",
            "A spin that is already running finishes with the time it started on.",
        ],
        icon: TimerIcon,
        image: "/wheel-guide/step-5.webp",
    },
    {
        title: "Presets",
        lead: "Don't rebuild the same list every time.",
        points: [
            "A preset stores a list and its settings. Presets never spin.",
            "Edit a preset, or load it into the current wheel when you want to play.",
        ],
        icon: BookmarkBorderIcon,
        image: "/wheel-guide/step-6.webp",
    },
];

interface WheelGuideProps {
    onFinish: () => void;
}

const SlideArt = ({ slide }: { slide: GuideSlide }) => {
    const [failed, setFailed] = useState(false);
    const Icon = slide.icon;

    return (
        <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/20 via-card to-background aspect-[4/3] md:aspect-auto md:h-full md:min-h-[300px]">
            {failed ? (
                <Icon sx={{ fontSize: 96 }} className="text-primary/70" />
            ) : (
                <img
                    key={slide.image}
                    src={slide.image}
                    alt=""
                    onError={() => setFailed(true)}
                    className="h-full w-full object-contain p-4"
                />
            )}
        </div>
    );
};

export const WheelGuide = ({ onFinish }: WheelGuideProps) => {
    const [index, setIndex] = useState(0);
    const slide = slides[index];
    const isLast = index === slides.length - 1;

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <SlideArt key={index} slide={slide} />

                <div className="flex flex-col justify-center gap-4">
                    <p className="text-xs font-black uppercase tracking-widest text-primary">
                        Step {index + 1} of {slides.length}
                    </p>
                    <h2 className="text-3xl font-black leading-tight text-foreground">{slide.title}</h2>
                    <p className="text-base leading-relaxed text-foreground-muted">{slide.lead}</p>
                    <ul className="flex flex-col gap-2">
                        {slide.points.map((point) => (
                            <li key={point} className="flex gap-3 text-sm leading-relaxed text-foreground">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <div className="flex items-center gap-2" role="tablist" aria-label="Guide steps">
                    {slides.map((item, dotIndex) => (
                        <button
                            key={item.title}
                            type="button"
                            role="tab"
                            aria-selected={dotIndex === index}
                            aria-label={`Step ${dotIndex + 1}: ${item.title}`}
                            onClick={() => setIndex(dotIndex)}
                            className={cn(
                                "h-2 rounded-full transition-all cursor-pointer",
                                dotIndex === index ? "w-6 bg-primary" : "w-2 bg-border hover:bg-primary/50",
                            )}
                        />
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    {!isLast && (
                        <Button type="button" variant="text-only" onClick={onFinish}>
                            Skip
                        </Button>
                    )}
                    {index > 0 && (
                        <Button type="button" variant="accept" onClick={() => setIndex(index - 1)}>
                            Back
                        </Button>
                    )}
                    {isLast ? (
                        <Button type="button" variant="fill" className="h-10 px-6 font-bold" onClick={onFinish}>
                            Let's start
                        </Button>
                    ) : (
                        <Button type="button" variant="fill" className="h-10 px-6 font-bold" onClick={() => setIndex(index + 1)}>
                            Next
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};
