export default function NewsLoading() {
    return (
        <div className="animate-pulse" aria-hidden="true">
            <div className="my-16 md:my-30 h-8 md:h-12 lg:h-18 w-48 md:w-80 rounded bg-secondary-bg/50" />
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-10">
                {Array.from({ length: 6 }, (_, i) => (
                    <div
                        key={i}
                        className="md:h-143 rounded-sm shadow-custom overflow-hidden"
                    >
                        <div className="h-48 md:h-1/2 bg-secondary-bg/40" />
                        <div className="p-3 md:p-5 space-y-3">
                            <div className="h-5 bg-secondary-bg/50 rounded w-3/4" />
                            <div className="h-4 bg-secondary-bg/30 rounded w-full" />
                            <div className="h-4 bg-secondary-bg/30 rounded w-2/3" />
                            <div className="h-3 bg-secondary-bg/20 rounded w-1/3" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
