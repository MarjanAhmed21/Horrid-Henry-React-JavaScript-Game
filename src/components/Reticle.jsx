import React, { useState, useEffect } from 'react';
import ReticleImg from '../assets/Reticle.png';

const Reticle = ({
    centerX,
    centerY,
    radiusX = 50,   // horizontal radius
    radiusY = 30,   // vertical radius
    speed = 0.05,
    size = 40,
    zIndex = 1000,
    onMove,
    frozen = false
}) => {

    const [angle, setAngle] = useState(0);
    const [pos, setPos] = useState({ x: centerX, y: centerY });

    useEffect(() => {
        if (frozen) return;

        const interval = setInterval(() => {
            setAngle((prev) => prev + speed);
        }, 16); // ~60fps
        return () => clearInterval(interval);
    }, [speed, frozen]);

    useEffect(() => {
        const x = centerX + radiusX * Math.cos(angle);
        const y = centerY + radiusY * Math.sin(angle);
        const newPos = { x, y };
        setPos(newPos);
        onMove?.(newPos);
    }, [angle, centerX, centerY, radiusX, radiusY, onMove]);

    return (
        <img
            src={ReticleImg}
            alt="Reticle"
            style={{
                position: 'absolute',
                left: pos.x,
                top: pos.y,
                width: size,
                height: size,
                transform: 'translate(-50%, -50%)',
                zIndex,
                pointerEvents: 'none',
            }}
        />
    );
};

export default Reticle;
