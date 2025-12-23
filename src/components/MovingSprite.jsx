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
import PlaygroundBG from '../assets/PlaygroundImp.png';
import SchoolOutsideEntBG from '../assets/SchoolEntranceOutside.png';
import ClimbingFrame from '../assets/ClimbingFrame.png';
import ShedTop from '../assets/ShedTop.png';
import AlNPC from './AlNPC';
import RalphNPC from './RalphNPC';
import BrianNPC from './BrianNPC';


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
};



const isCollidingWithBounds = (spriteX, spriteY, bounds, useOffsets = true) => {
    const spriteWidth = 35;
    const spriteLeft = spriteX - spriteWidth / 2;
    const spriteRight = spriteX + spriteWidth / 2;
    const spriteBottom = spriteY;

    const objectLeft = bounds.x;
    const objectRight = bounds.x + bounds.width;
    const objectTop = useOffsets ? bounds.y + 120 : bounds.y;
    const objectBottom = useOffsets ? bounds.y + bounds.height - 30 : bounds.y + bounds.height;

    return (
        spriteRight > objectLeft &&
        spriteLeft < objectRight &&
        spriteBottom > objectTop &&
        spriteBottom < objectBottom
    );
};




const MovingSprite = () => {
    const containerRef = useRef(null);
    const positionRef = useRef({ x: 600, y: 200 });
    const [renderPos, setRenderPos] = useState({ x: 600, y: 200 });
    const [target, setTarget] = useState(null);
    const [direction, setDirection] = useState('down');
    const [frameIndex, setFrameIndex] = useState(0);
    const [currentImage, setCurrentImage] = useState(HenryFront1);

    const getBaseWidth = () => {
        return direction === 'left' || direction === 'right' ? 35 : 27.5;
    };

    const baseHeight = 80;
    const minScale = 0.5;
    const maxScale = 3.0;

    // Animate sprite frames while moving
    useEffect(() => {
        if (!target) return;

        const interval = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % animationFrames[direction].length);
        }, 75); // Adjust speed here

        return () => clearInterval(interval);
    }, [target, direction]);

    // Update current image when frame index or direction changes
    useEffect(() => {
        const isMoving = Boolean(target);
        if (isMoving) {
            setCurrentImage(animationFrames[direction][frameIndex]);
        } else {
            setCurrentImage(idleFrames[direction]);
        }
    }, [frameIndex, direction, target]);

    // Movement and rendering logic
    useEffect(() => {
        let animId;
        const speed = 4;




        const animate = () => {
            const container = containerRef.current;
            if (target && container) {
                const current = positionRef.current;
                const dx = target.x - current.x;
                const dy = target.y - current.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Determine direction only once per movement start
                const newDirection = Math.abs(dx) > Math.abs(dy)
                    ? (dx < 0 ? 'left' : 'right')
                    : (dy < 0 ? 'up' : 'down');

                if (newDirection !== direction) {
                    setDirection(newDirection);
                    setFrameIndex(0);
                }

                if (dist < speed) {
                    positionRef.current = { ...target };
                    setRenderPos({ ...target });
                    setTarget(null); // Stop movement
                } else {
                    const moveX = (dx / dist) * speed;
                    const moveY = (dy / dist) * speed;
                    const newX = current.x + moveX;
                    const newY = current.y + moveY;

                    if (
                        !isCollidingWithBounds(newX, newY, FOLDEDFENCE_COLLISION_AREA, false) &&
                        !isCollidingWithBounds(newX, newY, FENCES_COLLISION_AREA, false) &&
                        !isCollidingWithBounds(newX, newY, CLIMBING_FRAME_BOUNDS) &&
                        !isCollidingWithBounds(newX, newY, AL_COLLISION_AREA, false) &&
                        !isCollidingWithBounds(newX, newY, RALPH_COLLISION_AREA, false) &&
                        !isCollidingWithBounds(newX, newY, BRIAN_COLLISION_AREA, false) &&
                        !isCollidingWithBounds(newX, newY, SHED_BOUNDS)
                    ) {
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
    }, [target, direction]);


    // Handle mouse click
    const handleClick = (e) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setTarget({ x, y });
    };

    const containerHeight = 450;
    const scale = minScale + (renderPos.y / containerHeight) * (maxScale - minScale);

    const getShadowStyle = () => {
        const isIdle = !target;

        if (direction === 'left') {
            const isIdleLeftFrame = isIdle && currentImage === HenryLeft1;
            return {
                width: `${getBaseWidth() * scale * 0.85}px`,
                height: `${baseHeight * scale * 0.12}px`,
                transform: isIdleLeftFrame
                    ? 'translate(-43%, -75%)'
                    : 'translate(-50%, -80%)',
            };
        } else if (direction === 'right') {
            const isIdleRightFrame = isIdle && currentImage === HenryRight1;

            return {
                width: `${getBaseWidth() * scale * 0.85}px`,
                height: `${baseHeight * scale * 0.12}px`,
                transform: isIdleRightFrame
                    ? 'translate(-57%, -75%)'
                    : 'translate(-50%, -80%)',
            };
            } else if (direction === 'up') {
            const isIdleBackFrame = isIdle && currentImage === HenryBack1;

            return {
                width: `${getBaseWidth() * scale * 1.05}px`,
                height: `${baseHeight * scale * 0.2}px`,
                transform: isIdleBackFrame
                    ? 'translate(-42%, -75%)'
                    : 'translate(-45%, -75%)',
            };
        } else {
            const isIdleFrontFrame = isIdle && currentImage === HenryFront1;

            return {
                width: `${getBaseWidth() * scale * 1.0}px`,
                height: `${baseHeight * scale * 0.175}px`,
                transform: isIdleFrontFrame
                    ? 'translate(-58%, -65%)'
                    : 'translate(-55%, -65%)',
            };
        }
    };

     //const ralphZIndex = 302;

    const getPlayerZIndex = () => {
        return Math.floor(275 + (renderPos.y / 450) * 39);
    };

    const getZIndexFromY = (y) => {
        return Math.floor(275 + (y / 450) * 39);
    };

    

    const CLIMBING_FRAME_BOUNDS = {
        x: 400 - 440,  // same as frame's visual left
        y: 300 - 243 + 60,  // same as frame's visual top
        width: 400,
        height: 220
    };



    const SHED_BOUNDS = {
        x: 790,
        y: 31.04 + 170,
        width: 541.7,
        height: 729.3 - 50
    };



    const FENCES_COLLISION_AREA = {
        x: -35,
        y: -5,
        width: 750,
        height: 120,
    };

    const FOLDEDFENCE_COLLISION_AREA = {
        x: 700,
        y: 40,
        width: 15,
        height: 100,
    };

    const RALPH_COLLISION_AREA = {
        x: 50,
        y: 320,
        width: 60,
        height: 20,
    };


    const AL_COLLISION_AREA = {
        x: 465,
        y: 175,
        width: 60,
        height: 30,
    };

    const BRIAN_COLLISION_AREA = {
        x: 630,
        y: 420,
        width: 60,
        height: 20,
    };



    return (
        <div
            ref={containerRef}
            onClick={handleClick}
            style={{
                width: '800px',
                height: `${containerHeight}px`,
                border: '2px solid black',
                backgroundImage: `url(${PlaygroundBG})`,  // ✅ Correct format
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                position: 'relative',
                margin: '40px auto',
                overflow: 'hidden',
                userSelect: 'none',
            }}
        >
            {/* Drop shadow oval */}
            <div
                style={{
                    position: 'absolute',
                    left: renderPos.x,
                    top: renderPos.y,
                    width: `${getBaseWidth() * 1.0 * scale}px`,
                    height: `${baseHeight * 0.175 * scale}px`,
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-60%, -70%)',
                    pointerEvents: 'none',
                    zIndex: 0,
                    ...getShadowStyle(),
                }}
            ></div>

            <img
                src={currentImage}
                alt="sprite"
                style={{
                    position: 'absolute',
                    left: renderPos.x,
                    top: renderPos.y,
                    width: `${getBaseWidth() * scale}px`,
                    height: `${baseHeight * scale}px`,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    zIndex: getPlayerZIndex(),
                }}
                draggable={false}
            />

            <AlNPC x={500} y={190} zIndex={getZIndexFromY(190)} />

            <RalphNPC x={80} y={330} zIndex={getZIndexFromY(330)} />

            <BrianNPC x={650} y={450} zIndex={getZIndexFromY(450)} />



            <img
                src={ClimbingFrame}
                alt="Climbing Frame"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '416px',
                    height: '270px',
                    transform: 'translate(-100%, -90%)',
                    zIndex: 300,
                    pointerEvents: 'none',
                }}
            />

            <img
                src={ShedTop}
                alt="Shed Top"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '541.7px',
                    height: '729.3px',
                    transform: 'translate(49%, -36.9%)',
                    zIndex: 310,
                    pointerEvents: 'none',
                }}
            />

        {
        <div
          style={{
           position: 'absolute',
           left: BRIAN_COLLISION_AREA.x,
           top: BRIAN_COLLISION_AREA.y,
           width: BRIAN_COLLISION_AREA.width,
           height: BRIAN_COLLISION_AREA.height,
           border: '2px solid red',
           pointerEvents: 'none',
           zIndex: 500,
           boxSizing: 'border-box',
         }}
         ></div>
        }


        </div>
    );

};

export default MovingSprite;
