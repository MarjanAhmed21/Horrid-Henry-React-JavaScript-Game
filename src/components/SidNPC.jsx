import React, { useState, useEffect } from 'react';
import Sid1 from '../assets/Sid1.png';
import Sid2 from '../assets/Sid2.png';
import Sid3 from '../assets/Sid3.png';

const sidFrames = [Sid1, Sid2, Sid3, Sid2, Sid1];

const SidNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % sidFrames.length);
        }, 175);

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
                    //width: '100px',
                    //height: '29px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -71%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={sidFrames[frameIndex]}
                alt="Brian NPC"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    //width: '97px',
                    //height: '181px',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default SidNPC;
