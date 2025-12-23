import React, { useRef, useEffect, useState } from 'react';
import HenryFront1 from '../assets/HenryFront1.png';
import HenryFront2 from '../assets/HenryFront2.png';
import HenryFront3 from '../assets/HenryFront3.png';
import HenryFront4 from '../assets/HenryFront4.png';
import HenryFront5 from '../assets/HenryFront5.png';
import HenryFront6 from '../assets/HenryFront6.png';
import HenryBack1 from '../assets/HenryBack1.png';
import HenryBack2 from '../assets/HenryBack2.png';
import HenryBack3 from '../assets/HenryBack3.png';
import HenryBack4 from '../assets/HenryBack4.png';
import HenryBack5 from '../assets/HenryBack5.png';
import HenryBack6 from '../assets/HenryBack6.png';
import HenryRight1 from '../assets/HenryRight1.png';
import HenryRight2 from '../assets/HenryRight2.png';
import HenryRight3 from '../assets/HenryRight3.png';
import HenryRight4 from '../assets/HenryRight4.png';
import HenryRight5 from '../assets/HenryRight5.png';
import HenryRight6 from '../assets/HenryRight6.png';
import HenryRight7 from '../assets/HenryRight7.png';
import HenryLeft1 from '../assets/HenryLeft1.png';
import HenryLeft2 from '../assets/HenryLeft2.png';
import HenryLeft3 from '../assets/HenryLeft3.png';
import HenryLeft4 from '../assets/HenryLeft4.png';
import HenryLeft5 from '../assets/HenryLeft5.png';
import HenryLeft6 from '../assets/HenryLeft6.png';
import HenryLeft7 from '../assets/HenryLeft7.png';
import HenryHideSit from '../assets/HenryHideSit.png';
import HenryAimSit from '../assets/HenryAimSit.png';
import { isPointInPolygon } from '../utils/collision';

const animationFrames = {
    down: [HenryFront1, HenryFront2, HenryFront3, HenryFront4, HenryFront5, HenryFront6],
    up: [HenryBack1, HenryBack2, HenryBack3, HenryBack6, HenryBack4, HenryBack5],
    left: [HenryLeft1, HenryLeft2, HenryLeft3, HenryLeft4, HenryLeft5, HenryLeft6, HenryLeft7],
    right: [HenryRight1, HenryRight2, HenryRight3, HenryRight4, HenryRight5, HenryRight6, HenryRight7],
};

const idleFrames = {
    down: HenryFront1,
    up: HenryBack1,
    left: HenryLeft1,
    right: HenryRight1,
    hideSit: HenryHideSit,
    aimSit: HenryAimSit,
};




const HenryPlayer = ({
    initialX = 600,
    initialY = 200,
    containerHeight = 450,
    collisionBounds = [],
    scaleConfig = { baseHeight: 80, minScale: 0.5, maxScale: 3.0, scaleOffsetY: 0 },
    debug = false, 
    onPositionChange,
    isHiding = false,
    isAiming = false,
    paused,
}) => {
    const {
        baseHeight = 80,
        minScale = 0.5,
        maxScale = 3.0,
        scaleOffsetY = 0,
    } = scaleConfig;

    const positionRef = useRef({ x: initialX, y: initialY });
    const [renderPos, setRenderPos] = useState(positionRef.current);







    useEffect(() => {
        if (paused) return;
  if (onPositionChange) {
    onPositionChange(renderPos);
  }
}, [paused, renderPos, onPositionChange]);


    const [target, setTarget] = useState(null);
    const [direction, setDirection] = useState('down');
    const [frameIndex, setFrameIndex] = useState(0);
    const [currentImage, setCurrentImage] = useState(HenryFront1);

    const adjustedY = Math.max(renderPos.y - scaleOffsetY, 0);
    const scale = minScale + (adjustedY / containerHeight) * (maxScale - minScale);

    const getBaseWidth = () =>
        direction === 'left' || direction === 'right' ? 35 : 27.5;

    // Walk animation
    useEffect(() => {
        if (paused) return;
        if (!target) return;
        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % animationFrames[direction].length);
        }, 75);
        return () => clearInterval(interval);
    }, [paused, target, direction]);

    useEffect(() => {
        if (paused) return;
        if (isAiming) {
            setCurrentImage(idleFrames.aimSit);
        } else if (isHiding) {
            setCurrentImage(idleFrames.hideSit);
        } else {
            setCurrentImage(target ? animationFrames[direction][frameIndex] : idleFrames[direction]);
        }
    }, [paused, frameIndex, direction, target, isHiding, isAiming]);




    // Movement + Collision
    useEffect(() => {
        if (paused) return;
        let animId;





    

        const animate = () => {
            if (paused) return;
            if (target) {
                const current = positionRef.current;
                const dx = target.x - current.x;
                const dy = target.y - current.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                const adjustedY = Math.max(current.y - scaleOffsetY, 0);
                const blendedScale = minScale + (adjustedY / containerHeight) * (maxScale - minScale);
                const speed = 2 * blendedScale;


                const newDirection =
                    Math.abs(dx) > Math.abs(dy)
                        ? dx < 0 ? 'left' : 'right'
                        : dy < 0 ? 'up' : 'down';

                if (newDirection !== direction) {
                    setDirection(newDirection);
                    setFrameIndex(0);
                }

                if (dist < speed) {
                    positionRef.current = { ...target };
                    setRenderPos({ ...target });
                    setTarget(null);
                } else {
                    const moveX = (dx / dist) * speed;
                    const moveY = (dy / dist) * speed;
                    const newX = current.x + moveX;
                    const newY = current.y + moveY;

                    // ✅ Use the polygon-aware collision check
                    if (!checkCollision(newX, newY)) {
                        positionRef.current = { x: newX, y: newY };
                        setRenderPos({ x: newX, y: newY });
                    } else {
                        setTarget(null);
                    }
                }
            }

            animId = requestAnimationFrame(animate);
        };

        animId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animId);
    }, [paused, target, direction, collisionBounds, containerHeight, maxScale, minScale, scaleOffsetY]);

    const handleClick = (e) => {
        if (isAiming) return; // ⬅ ignore clicks while aiming
        const rect = e.currentTarget.getBoundingClientRect();
        setTarget({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };


    const getPlayerZIndex = () => Math.floor(275 + (renderPos.y / containerHeight) * 39);


    // Determine hiding multipliers based on direction
    const hidingWidthMultiplier = isHiding
        ? (direction === 'up' || direction === 'down' ? 1.65 : 1.275)
        : 1;

    const hidingHeightMultiplier = isHiding
        ? (direction === 'up' || direction === 'down' ? 0.75 : 0.75)
        : 1;


    const getShadowStyle = () => {
        const isIdle = !target;

        // Direction-based hiding multipliers
        const hidingWidthMultiplier = isHiding
            ? (direction === 'up' || direction === 'down' ? 1.65 : 1.4)
            : 1;

        const hidingHeightMultiplier = isHiding
            ? (direction === 'up' || direction === 'down' ? 0.75 : 0.65)
            : 1;

        const shadowBase = {
            width: `${getBaseWidth() * scale * 1.0 * hidingWidthMultiplier}px`,
            height: `${baseHeight * scale * 0.175 * hidingHeightMultiplier}px`,
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: '50%',
            position: 'absolute',
            left: renderPos.x,
            top: renderPos.y,
            pointerEvents: 'none',
            zIndex: 2,
        };

        const transforms = {
            left: isIdle && currentImage === HenryLeft1 ? 'translate(-43%, -75%)' : 'translate(-50%, -80%)',
            right: isIdle && currentImage === HenryRight1 ? 'translate(-57%, -75%)' : 'translate(-50%, -80%)',
            up: isIdle && currentImage === HenryBack1 ? 'translate(-42%, -75%)' : 'translate(-45%, -75%)',
            down: isIdle && currentImage === HenryFront1 ? 'translate(-58%, -65%)' : 'translate(-55%, -65%)',
        };

        return { ...shadowBase, transform: transforms[direction] };
    };

    function checkCollision(newX, newY) {
        for (const bound of collisionBounds) {
            if (bound.points) {
                // polygon collision
                if (isPointInPolygon({ x: newX, y: newY }, bound.points)) {
                    return true; // colliding
                }
            } else {
                // rectangle collision (existing code)
                if (
                    newX >= bound.x &&
                    newX <= bound.x + bound.width &&
                    newY >= bound.y &&
                    newY <= bound.y + bound.height
                ) {
                    return true;
                }
            }
        }
        return false;
    }


    return (
        <div onClick={handleClick} style={{ position: 'absolute', width: '100%', height: '100%' }}>
            {/* Shadow */}
            <div style={getShadowStyle()} />

            {/* Player image */}
            <img
                src={currentImage}
                alt="Henry"
                style={{
                    position: 'absolute',
                    left: renderPos.x,
                    top: renderPos.y,
                    width: `${getBaseWidth() * scale * hidingWidthMultiplier}px`,
                    height: `${scaleConfig.baseHeight * scale * hidingHeightMultiplier}px`,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    zIndex: getPlayerZIndex(),
                }}
                draggable={false}
            />

            {debug &&
                collisionBounds.map((bounds, index) => {
                    const offsetTop = bounds.useOffsets ? bounds.y + 120 : bounds.y;
                    const offsetHeight = bounds.useOffsets
                        ? bounds.height - 150
                        : bounds.height;

                    const styleBase = {
                        position: 'absolute',
                        left: bounds.x,
                        top: offsetTop,
                        width: bounds.width,
                        height: offsetHeight,
                        backgroundColor: 'rgba(255, 0, 0, 0.3)',
                        border: '1px solid red',
                        zIndex: 9999,
                        pointerEvents: 'none',
                        transformOrigin: 'center center',
                    };

                    if (bounds.angle !== undefined) {

                        return (
                            <div
                                key={index}
                                style={{
                                    ...styleBase,
                                    // Move to center, rotate, then translate back
                                    transform: `translate(${bounds.width / 2}px, ${offsetHeight / 2}px) rotate(${bounds.angle}deg) translate(-${bounds.width / 2}px, -${offsetHeight / 2}px)`,
                                }}
                            />
                        );
                    }

                    // Default axis-aligned rect
                    return <div key={index} style={styleBase} />;
                })}


        </div>
    );
};

export default HenryPlayer;
