import React, { useState, useEffect } from 'react';
import RalphLeft1 from '../assets/RalphLeft1.png';
import RalphRight1 from '../assets/RalphRight1.png';
import RalphRight2 from '../assets/RalphRight2.png';
import RalphRight3 from '../assets/RalphRight3.png';

const ralphFrames = [RalphRight1, RalphRight2, RalphRight3, RalphRight2];

const RalphNPC = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle }) => {
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % ralphFrames.length);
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
                    //width: '91px',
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
                    src={ralphFrames[frameIndex]}
                    alt="Ralph NPC"
                    style={{
                        position: 'absolute',
                        left: x,
                        top: y,
                        transform: 'translate(-50%, -100%)',
                        pointerEvents: 'none',
                      //  width: '83px',
                      //  height: '190px',
                        zIndex: zIndex,
                        ...style,
                    }}
                    draggable={false}
                />
        </>
    );
};

export default RalphNPC;
