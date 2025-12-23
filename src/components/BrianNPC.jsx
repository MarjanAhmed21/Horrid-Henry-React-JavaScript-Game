import React, { useState, useEffect } from 'react';
import Brian1 from '../assets/Brian1.png';
import Brian2 from '../assets/Brian2.png';
import Brian3 from '../assets/Brian3.png';

const brianFrames = [Brian1, Brian2, Brian3, Brian2, Brian1, Brian1];

const BrianNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % brianFrames.length);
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
                    transform: 'translate(-45%, -71%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={brianFrames[frameIndex]}
                alt="Brian NPC"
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

export default BrianNPC;
