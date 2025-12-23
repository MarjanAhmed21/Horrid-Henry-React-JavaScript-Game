import React, { useState, useEffect } from 'react';
import LovelyFront1 from '../assets/LovelyFront1.png';
import LovelyFront2 from '../assets/LovelyFront2.png';
import LovelyFront3 from '../assets/LovelyFront3.png';
import LovelyFront4 from '../assets/LovelyFront4.png';
import LovelyBack1 from '../assets/LovelyBack1.png';
import LovelyFrontAlerted from '../assets/LovelyFrontAlerted.png';

const lovelySequences = {
    front: [LovelyFront1, LovelyFront2, LovelyFront3, LovelyFront4, LovelyFront3, LovelyFront2, LovelyFront1],
    back: [LovelyBack1],
    alerted:[LovelyFrontAlerted],
};



const LovelyNPC = ({
    x = 200,
    y = 300,
    zIndex = 300,
    facing = "front",
    style,
    shadowStyle,
    scale = 1
}) => {
    const [frameIndex, setFrameIndex] = useState(0);

    /* Animate frames based on facing */
    useEffect(() => {
        const sequence = lovelySequences[facing];
        if (!sequence) return;

        // RESET FRAME INDEX WHEN FACING CHANGES
        setFrameIndex(0);

        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % sequence.length);
        }, 120);

        return () => clearInterval(interval);
    }, [facing]);

    const sequence = lovelySequences[facing] || lovelySequences.front;
    const currentFrame = sequence[frameIndex % sequence.length];

    const shadowOffset = {
        x: facing === "back" ? -0 : 8,
        y: -7,
    };


    return (
        <>
            {/* Shadow */}
            <div
                style={{
                    position: "absolute",
                    left: x + shadowOffset.x,
                    top: y + shadowOffset.y,
                    width: 400,
                    height: 100,
                    backgroundColor: "rgba(0,0,0,0.25)",
                    borderRadius: "50%",
                    transform: `translate(-50%, -50%) scale(${scale})`,
                    zIndex: Math.min(zIndex - 1, 350),
                    pointerEvents: "none",
                    ...shadowStyle,
                }}
            />

            {/* Sprite */}
            <div
                style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    transform: "translate(-50%, -100%)",
                    zIndex,
                    pointerEvents: "none",
                }}
            >
                <img
                    src={currentFrame}
                    alt="Miss Lovely"
                    draggable={false}
                    style={{
                        transform: `scale(${scale})`,
                        transformOrigin: "bottom center",
                        pointerEvents: "none",
                        ...style,
                    }}
                />
            </div>
        </>
    );
};

export default LovelyNPC;
