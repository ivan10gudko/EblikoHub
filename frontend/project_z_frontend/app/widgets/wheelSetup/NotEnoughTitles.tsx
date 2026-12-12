import AddIcon from "@mui/icons-material/Add";
import CasinoIcon from "@mui/icons-material/Casino";
import { motion } from "framer-motion";
import { useNavigate } from "react-router";
import { Button } from "~/shared/ui/Button";

interface NotEnoughTitlesProps {
    userId: string | null;
    count: number;
}

export const NotEnoughTitles = ({ userId, count }: NotEnoughTitlesProps) => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-1 items-center justify-center py-8">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-border bg-card p-8 text-center shadow"
            >
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CasinoIcon sx={{ fontSize: 48 }} />
                </div>

                <h2 className="text-2xl font-black text-foreground">
                    {count === 0 ? "Your watchlist is empty" : "One more title to go"}
                </h2>
                <p className="text-sm leading-relaxed text-foreground-muted">
                    The wheel picks between titles from your watchlist. Add at least two of them and come back to
                    build your first wheel.
                </p>

                <Button
                    type="button"
                    variant="fill"
                    className="h-12 gap-2 px-8 font-bold"
                    onClick={() => navigate(`/watchlist/${userId}/add`)}
                >
                    <AddIcon sx={{ fontSize: 20 }} />
                    Add titles
                </Button>
            </motion.div>
        </div>
    );
};
