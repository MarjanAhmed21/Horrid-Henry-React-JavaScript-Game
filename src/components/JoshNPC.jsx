import React, { useState, useEffect } from 'react';
import Josh1 from '../assets/Josh1.png';
import Josh2 from '../assets/Josh2.png';
import Josh3 from '../assets/Josh3.png';
import Josh4 from '../assets/Josh4.png';
import Josh5 from '../assets/Josh5.png';
import Josh6 from '../assets/Josh6.png';
import Josh7 from '../assets/Josh7.png';

const joshFrames = [Josh1, Josh2, Josh3, Josh4, Josh3, Josh2, Josh1, Josh5, Josh6, Josh7, Josh6, Josh5];

const JoshNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % joshFrames.length);
        }, 125);

        return () => clearInterval(interval);
    }, []);

    return (
        <>
            {/* Drop shadow */}
            <div
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                   // width: '90px',
                   // height: '27px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-45%, -65%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={joshFrames[frameIndex]}
                alt="Al NPC"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                   // width: '100px',
                   // height: '175px',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default JoshNPC;
