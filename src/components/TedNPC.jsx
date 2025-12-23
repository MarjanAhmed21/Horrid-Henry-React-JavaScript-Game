import React, { useState, useEffect } from 'react';
import Ted1 from '../assets/Ted1.png';
import Ted2 from '../assets/Ted2.png';
import Ted3 from '../assets/Ted3.png';

const tedFrames = [Ted1, Ted2, Ted3, Ted2];

const TedNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % tedFrames.length);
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
                    // width: '91px',
                    // height: '29px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-40%, -71%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={tedFrames[frameIndex]}
                alt="Ted NPC"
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

export default TedNPC;
