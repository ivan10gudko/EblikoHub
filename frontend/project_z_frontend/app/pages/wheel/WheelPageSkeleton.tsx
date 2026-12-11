export const WheelPageSkeleton = () => (
    <div className="flex flex-col lg:flex-row gap-4 p-4 sm:p-6 max-w-[1600px] mx-auto animate-pulse">
        <div className="h-80 lg:w-72 rounded-2xl bg-card" />
        <div className="flex-1 flex justify-center">
            <div className="h-[420px] w-[420px] max-w-full rounded-full bg-card" />
        </div>
        <div className="lg:w-[340px] flex flex-col gap-3">
            {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="h-16 rounded-xl bg-card" />
            ))}
        </div>
    </div>
);
