import React, { useState, useEffect } from 'react';
import Graham1 from '../assets/Graham1.png';
import Graham2 from '../assets/Graham2.png';
import Graham3 from '../assets/Graham3.png';

const grahamFrames = [Graham1, Graham2, Graham3, Graham2, Graham1, Graham1];

const GrahamNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % grahamFrames.length);
        }, 200);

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
                   // width: '50px',
                   // height: '19px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-42%, -65%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={grahamFrames[frameIndex]}
                alt="Brian NPC"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    //width: '40px',
                    //height: '86.8px',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default GrahamNPC;
