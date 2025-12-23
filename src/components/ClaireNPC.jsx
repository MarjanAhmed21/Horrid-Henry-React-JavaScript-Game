import React, { useState, useEffect } from 'react';
import Claire1 from '../assets/Claire1.png';
import Claire2 from '../assets/Claire2.png';
import Claire3 from '../assets/Claire3.png';
import Claire4 from '../assets/Claire4.png';
import Claire5 from '../assets/Claire5.png';

const claireFrames = [Claire1, Claire2, Claire3, Claire2, Claire1, Claire4, Claire5];

const ClaireNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % claireFrames.length);
        }, 155);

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
                src={claireFrames[frameIndex]}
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

export default ClaireNPC;
