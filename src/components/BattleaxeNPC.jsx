// BattleaxeNPC.jsx
import React, { useState, useEffect } from 'react';
import BattleaxeFront1 from '../assets/BattleaxeFront1.png';
import BattleaxeFront2 from '../assets/BattleaxeFront2.png';
import BattleaxeFront3 from '../assets/BattleaxeFront3.png';
import BattleaxeBack1 from '../assets/BattleaxeBack1.png';
import BattleaxeBack2 from '../assets/BattleaxeBack2.png';
import BattleaxeBack3 from '../assets/BattleaxeBack3.png';
import BattleaxeFrontWalk1 from '../assets/BattleaxeFrontWalk1.png';
import BattleaxeFrontWalk2 from '../assets/BattleaxeFrontWalk2.png';
import BattleaxeFrontWalk3 from '../assets/BattleaxeFrontWalk3.png';
import BattleaxeFrontWalk4 from '../assets/BattleaxeFrontWalk4.png';
import BattleaxeBackWalk1 from '../assets/BattleaxeBackWalk1.png';
import BattleaxeBackWalk2 from '../assets/BattleaxeBackWalk2.png';
import BattleaxeBackWalk3 from '../assets/BattleaxeBackWalk3.png';
import BattleaxeBackWalk4 from '../assets/BattleaxeBackWalk4.png';

const battleaxeSequences = {
    front: [BattleaxeFront1, BattleaxeFront2, BattleaxeFront3, BattleaxeFront2, BattleaxeFront1],
    back: [BattleaxeBack1, BattleaxeBack2, BattleaxeBack3, BattleaxeBack2, BattleaxeBack1],
    down: [BattleaxeFront1, BattleaxeFrontWalk1, BattleaxeFrontWalk2, BattleaxeFrontWalk1, BattleaxeFront1, BattleaxeFrontWalk3, BattleaxeFrontWalk4, BattleaxeFrontWalk3],
    up: [BattleaxeBack1, BattleaxeBackWalk1, BattleaxeBackWalk2, BattleaxeBackWalk1, BattleaxeBack1, BattleaxeBackWalk3, BattleaxeBackWalk4, BattleaxeBackWalk3],
};

const BattleaxeNPC = ({
    x = 200,
    y = 300,
    zIndex = 300,
    style,
    shadowStyle,
    direction = "back" // ?? controlled externally
}) => {
    const [frameIndex, setFrameIndex] = useState(0);

    // Animate frames depending on direction
    useEffect(() => {
        const sequence = battleaxeSequences[direction];

        // Faster for up/down
        const speed = (direction === "up" || direction === "down") ? 75 : 180;


        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % sequence.length);
        }, speed);

        return () => clearInterval(interval);
    }, [direction]);

    // Always fall back to a safe sequence and frame
    const sequence = battleaxeSequences[direction] || battleaxeSequences.front;
    const currentFrame = sequence[frameIndex % sequence.length] || battleaxeSequences.front[0];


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
                    transform: "translate(-48%, -65%)",
                    zIndex: zIndex - 1,
                    pointerEvents: "none",
                    ...shadowStyle,
                }}
            />

            <img
                src={currentFrame}
                alt="Battleaxe NPC"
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

export default BattleaxeNPC;
