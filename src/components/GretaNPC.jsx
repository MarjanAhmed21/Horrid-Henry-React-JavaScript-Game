import React, { useState, useEffect } from "react";

// Import Greta frames
import GretaFrontWalk1 from "../assets/GretaFrontWalk1.png";
import GretaFrontWalk2 from "../assets/GretaFrontWalk2.png";
import GretaFrontWalk3 from "../assets/GretaFrontWalk3.png";
import GretaFrontWalk4 from "../assets/GretaFrontWalk4.png";
import GretaFrontWalk5 from "../assets/GretaFrontWalk5.png";

import GretaBackWalk1 from "../assets/GretaBackWalk1.png";
import GretaBackWalk2 from "../assets/GretaBackWalk2.png";
import GretaBackWalk3 from "../assets/GretaBackWalk3.png";
import GretaBackWalk4 from "../assets/GretaBackWalk4.png";
import GretaBackWalk5 from "../assets/GretaBackWalk5.png";

import GretaLeftWalk1 from "../assets/GretaLeftWalk1.png";
import GretaLeftWalk2 from "../assets/GretaLeftWalk2.png";
import GretaLeftWalk3 from "../assets/GretaLeftWalk3.png";
import GretaLeftWalk4 from "../assets/GretaLeftWalk4.png";
import GretaLeftWalk5 from "../assets/GretaLeftWalk5.png";

import GretaRightWalk1 from "../assets/GretaRightWalk1.png";
import GretaRightWalk2 from "../assets/GretaRightWalk2.png";
import GretaRightWalk3 from "../assets/GretaRightWalk3.png";
import GretaRightWalk4 from "../assets/GretaRightWalk4.png";
import GretaRightWalk5 from "../assets/GretaRightWalk5.png";

// Walking sequences
const gretaSequences = {
    down: [GretaFrontWalk1, GretaFrontWalk2, GretaFrontWalk3, GretaFrontWalk2, GretaFrontWalk1, GretaFrontWalk4, GretaFrontWalk5, GretaFrontWalk4],
    up: [GretaBackWalk1, GretaBackWalk2, GretaBackWalk3, GretaBackWalk2, GretaBackWalk1, GretaBackWalk4, GretaBackWalk5, GretaBackWalk4],
    left: [GretaLeftWalk1, GretaLeftWalk2, GretaLeftWalk3, GretaLeftWalk2, GretaLeftWalk1, GretaLeftWalk4, GretaLeftWalk5, GretaLeftWalk4],
    right: [GretaRightWalk1, GretaRightWalk2, GretaRightWalk3, GretaRightWalk2, GretaRightWalk1, GretaRightWalk4, GretaRightWalk5, GretaRightWalk4],
};

// Idle frames
const gretaIdle = {
    down: [GretaFrontWalk1],
    up: [GretaBackWalk1],
    left: [GretaLeftWalk1],
    right: [GretaRightWalk1],
};

const GretaNPC = ({
    x = 200,
    y = 300,
    zIndex = 300,
    style,
    shadowStyle,
    direction = "down",     // 👈 parent tells Greta’s current direction
    moving = false          // 👈 parent tells if she is moving or idle
}) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        if (!moving) {
            setFrameIndex(0); // reset to first frame when idle
            return;
        }

        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % gretaSequences[direction].length);
        }, 50);

        return () => clearInterval(interval);
    }, [moving, direction]);

    const currentFrame = moving
        ? gretaSequences[direction][frameIndex]
        : gretaIdle[direction][0];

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
                    transform: "translate(-42%, -65%)",
                    zIndex: zIndex - 1,
                    pointerEvents: "none",
                    ...shadowStyle,
                }}
            />

            <img
                src={currentFrame}
                alt="Greta NPC"
                style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    transform: "translate(-50%, -100%)",
                    pointerEvents: "none",
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default GretaNPC;
