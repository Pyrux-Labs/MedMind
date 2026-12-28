"use client";

import { useEffect, useRef, useState } from "react";

interface RevealProps {
    className?: string;
    children: React.ReactNode;
}

/** Plays the entrance of what's inside (classes in globals.css) the first time it comes into view. */
const Reveal = ({ className = "", children }: RevealProps) => {
    const ref = useRef<HTMLDivElement>(null);
    const [revealed, setRevealed] = useState(false);

    useEffect(() => {
        if (!ref.current) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setRevealed(true);
                observer.disconnect();
            },
            { threshold: 0.15 },
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} className={`${className} ${revealed ? "revealed" : ""}`}>
            {children}
        </div>
    );
};

export default Reveal;
