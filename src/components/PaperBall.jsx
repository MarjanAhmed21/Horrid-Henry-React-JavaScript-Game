import React, { useState, useEffect } from 'react';
import PaperBallImage from '../assets/PaperBall.png';

const PaperBall = ({ x, y, size = 20, target, onThrowComplete, style }) => {
    const [position, setPosition] = useState({ x, y });
    const [scale, setScale] = useState(1);

    useEffect(() => {
        if (!target) {
            setPosition({ x, y });
            setScale(1);
        }
    }, [x, y, target]);

    useEffect(() => {
        if (!target) return;

        let startTime;
        const duration = 600;
        const startX = position.x;
        const startY = position.y;
        const peakHeight = 80;

        const animateThrow = (time) => {
            if (!startTime) startTime = time;
            const progress = Math.min((time - startTime) / duration, 1);

            const currentX = startX + (target.x - startX) * progress;
            const currentY = startY + (target.y - startY) * progress - peakHeight * Math.sin(Math.PI * progress);
            const currentScale = 1 - 0.75 * progress;

            setPosition({ x: currentX, y: currentY });
            setScale(currentScale);

            if (progress < 1) {
                requestAnimationFrame(animateThrow);
            } else {
                startRebound(currentX, currentY, currentScale);
            }
        };

        const startRebound = (xEnd, yEnd, scaleEnd) => {
            let reboundStart;
            const reboundDuration = 500;
            const targetY = 190;

            const animateRebound = (time) => {
                if (!reboundStart) reboundStart = time;
                const progress = Math.min((time - reboundStart) / reboundDuration, 1);

                const currentY = yEnd + (targetY - yEnd) * progress;
                const currentX = xEnd - (xEnd - 300) * 0.1 * progress;
                const currentScale = scaleEnd + 0.2 * progress;

                setPosition({ x: currentX, y: currentY });
                setScale(currentScale);

                if (progress < 1) {
                    requestAnimationFrame(animateRebound);
                } else {
                    onThrowComplete?.({ x: currentX, y: currentY });
                }
            };

            requestAnimationFrame(animateRebound);
        };

        requestAnimationFrame(animateThrow);
    }, [target]);

    return (
        <img
            src={PaperBallImage}
            alt="Paper Ball"
            style={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                width: size,
                height: size,
                zIndex: style?.zIndex ?? 50,
                pointerEvents: 'none',
                transform: `translate(-50%, -50%) scale(${scale})`,
            }}
        />
    );
};

export default PaperBall;
