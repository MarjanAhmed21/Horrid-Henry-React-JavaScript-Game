import React, { useState, useEffect } from 'react';
import Gordon1 from '../assets/Gordon1.png';
import Gordon2 from '../assets/Gordon2.png';
import Gordon3 from '../assets/Gordon3.png';

const gordonFrames = [Gordon1, Gordon2, Gordon3, Gordon2];

const GordonNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % gordonFrames.length);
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
                    // width: '91px',
                    // height: '29px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-60%, -71%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={gordonFrames[frameIndex]}
                alt="Gordon NPC"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    //width: '80px',
                    //height: '250px',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default GordonNPC;
