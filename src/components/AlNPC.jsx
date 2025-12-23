import React, { useState, useEffect } from 'react';
import Al1 from '../assets/Al1.png';
import Al2 from '../assets/Al2.png';
import Al3 from '../assets/Al3.png';
import Al4 from '../assets/Al4.png';
import Al5 from '../assets/Al5.png';

const alFrames = [Al1, Al2, Al3, Al2, Al1, Al4, Al5, Al4];

const AlNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle}) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % alFrames.length);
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
                    // width: '70px',
                   //  height: '27px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-56%, -71%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

        <img
            src={alFrames[frameIndex]}
            alt="Al NPC"
            style={{
                position: 'absolute',
                left: x,
                top: y,
                transform: 'translate(-50%, -100%)',
                pointerEvents: 'none',
               // width: '85px',
               // height: '160px',
                zIndex: zIndex,
                ...style,
            }}
            draggable={false}
            />
        </>
    );
};

export default AlNPC;
