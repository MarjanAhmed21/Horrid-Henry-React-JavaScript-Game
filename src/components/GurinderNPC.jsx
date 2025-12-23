import React, { useState, useEffect } from 'react';
import Gurinder1 from '../assets/Gurinder1.png';
import Gurinder2 from '../assets/Gurinder2.png';
import Gurinder3 from '../assets/Gurinder3.png';
import Gurinder4 from '../assets/Gurinder4.png';

const gurinderFrames = [Gurinder1, Gurinder2, Gurinder3, Gurinder4, Gurinder3, Gurinder2, Gurinder1];

const GurinderNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % gurinderFrames.length);
        }, 150);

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
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-45%, -71%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={gurinderFrames[frameIndex]}
                alt="Gurinder NPC"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default GurinderNPC;
