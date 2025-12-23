import React, { useState, useEffect } from 'react';
import Andrew1 from '../assets/Andrew1.png';
import Andrew2 from '../assets/Andrew2.png';
import Andrew3 from '../assets/Andrew3.png';

const andrewFrames = [Andrew1, Andrew2, Andrew3, Andrew2, Andrew1];

const AndrewNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % andrewFrames.length);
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
                    transform: 'translate(-50%, -65%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={andrewFrames[frameIndex]}
                alt="Andrew NPC"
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

export default AndrewNPC;
