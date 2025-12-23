import React, { useState, useEffect } from "react";

// Import Sammy frames
import Sammy1 from "../assets/Sammy1.png";
import Sammy2 from "../assets/Sammy2.png";
import Sammy3 from "../assets/Sammy3.png";
import Sammy4 from "../assets/Sammy4.png";
import Sammy5 from "../assets/Sammy5.png";
import Sammy6 from "../assets/Sammy6.png";
import SammySleep from "../assets/SammySleep.png";

// Walking sequences
const sammyFrames = {
    walk: [Sammy1, Sammy2, Sammy1, Sammy3],
    ballWalk: [Sammy4, Sammy5, Sammy4, Sammy6],
    knockedOut: [SammySleep]
};

const SammyNPC = ({
    x = 200,
    y = 300,
    zIndex = 300,
    style,
    shadowStyle,
    attackMode = false,
    isKnockedOut = false,
    scale = 1,
}) => {
    const [frameIndex, setFrameIndex] = useState(0);

    // 👇 Choose which animation to use
    const currentFrames = isKnockedOut ? sammyFrames.knockedOut : attackMode ? sammyFrames.ballWalk : sammyFrames.walk;

    useEffect(() => {
        // If he's knocked out, stop animation and lock to frame 0
        if (isKnockedOut) {
            setFrameIndex(0);
            return; // ✅ don't start interval at all
        }
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % currentFrames.length);
        }, 150);

        return () => clearInterval(interval);
    }, [currentFrames, isKnockedOut]);

    return (
        <>
            {/* Drop shadow */}
            <div
                style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    backgroundColor: "rgba(0, 0, 0, 0.2)",
                    borderRadius: "50%",
                    transform: `translate(-50%, -71%) scale(${scale})`,
                    zIndex: zIndex - 1,
                    pointerEvents: "none",
                    ...shadowStyle,
                }}
            />

            <img
                src={currentFrames[frameIndex]}
                alt="Sammy NPC"
                style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    transform: `translate(-50%, -100%) scale(${scale})`,
                    pointerEvents: "none",
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default SammyNPC;
