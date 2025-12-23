import React, { useState, useEffect } from 'react';
import Bert1 from '../assets/Bert1.png';
import Bert2 from '../assets/Bert2.png';
import Bert3 from '../assets/Bert3.png';

const bertFrames = [Bert1, Bert2, Bert3, Bert2, Bert1, Bert1];

const BertNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % bertFrames.length);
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
                    //width: '61px',
                    //height: '25px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -65%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={bertFrames[frameIndex]}
                alt="Brian NPC"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    //width: '60px',
                    //height: '136.8px',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default BertNPC;
