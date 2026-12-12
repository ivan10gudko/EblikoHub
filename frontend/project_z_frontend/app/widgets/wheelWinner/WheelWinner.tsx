import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { motion } from "framer-motion";
import type { TitleShort } from "~/entities/titleRecord";
import { Button } from "~/shared/ui/Button";

interface WheelWinnerProps {
    title: TitleShort;
    /** The title survived an elimination game, so the game can be restarted. */
    elimination: boolean;
    onClose: () => void;
    onRestart: () => void;
}

export const WheelWinner = ({ title, elimination, onClose, onRestart }: WheelWinnerProps) => (
    <div className="flex flex-col items-center gap-4 text-center">
        <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
            className="text-primary"
        >
            <EmojiEventsIcon sx={{ fontSize: 64 }} />
        </motion.div>

        <motion.img
            src={title.imageUrl || "/fallbackAnime.png"}
            alt=""
            initial={{ opacity: 0, scale: 0.6, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.25 }}
            className="h-64 w-44 rounded-2xl border-4 border-primary object-cover shadow-2xl shadow-primary/40 bg-background-muted"
        />

        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-col gap-1"
        >
            <p className="text-xs font-black uppercase tracking-widest text-primary">
                {elimination ? "Last one standing" : "The wheel has chosen"}
            </p>
            <h2 className="text-2xl font-black text-foreground break-words">{title.titleName}</h2>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
            {elimination && (
                <Button type="button" variant="accept" onClick={onRestart}>
                    Start over
                </Button>
            )}
            <Button type="button" variant="fill" className="h-10 px-8 font-bold" onClick={onClose}>
                Great!
            </Button>
        </div>
    </div>
);
