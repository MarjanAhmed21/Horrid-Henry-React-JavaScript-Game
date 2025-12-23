import React, { useState, useEffect, useRef } from "react";
import AlRear from "../assets/AlRear.png";
import AlRunUp from "../assets/AlRunUp.png";
import AlKicked from "../assets/AlKicked.png";
import Football from "../assets/Football.png";
import Reticle from "../assets/Reticle.png";

const AlPenaltyShooterPlayer = ({
    startX = 400,
    startY = 500,
    paused,
    scale = 1.0,
    onBallStop,
    onMove,
    onKickChange,
}) => {
    const [x, setX] = useState(startX);
    const [isMovingLeft, setIsMovingLeft] = useState(false);
    const [isMovingRight, setIsMovingRight] = useState(false);
    const [hopOffset, setHopOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [reticlePos, setReticlePos] = useState(null);
    const restingBallPos = useRef({ x: startX - 20, y: startY - 65 });
    const [alKickX, setAlKickX] = useState(null);
    const [alFrame, setAlFrame] = useState(AlRear);
    const isAlFlipped = x < 270;
    const isAlOnLeftSide = x < 270;

    const [isSnapping, setIsSnapping] = useState(false);
    const [isBallFlying, setIsBallFlying] = useState(false);
    const [ballScale, setBallScale] = useState(1);
    const lastReticlePos = useRef(null);

    const fieldRef = useRef(null);
    const dragSquareRef = useRef(null);
    const alXRef = useRef(x);
    const moveSpeed = 6;


    const [ballPos, setBallPos] = useState(restingBallPos.current);



    useEffect(() => {
        alXRef.current = x;
    }, [x]);

    // Movement
    useEffect(() => {
        if (paused) return;
        const interval = setInterval(() => {
            setX((prev) => {
                if (isMovingLeft) return Math.max(prev - moveSpeed, -108);
                if (isMovingRight) return Math.min(prev + moveSpeed, 650);
                return prev;
            });
        }, 16);
        return () => clearInterval(interval);
    }, [isMovingLeft, isMovingRight, paused]);


    useEffect(() => {
        if (paused) return; // Stop bobbing when paused
        let frame;
        let angle = 0;
        const loop = () => {
            if (isMovingLeft || isMovingRight) {
                angle += 0.4; // speed of the hop
                setHopOffset(Math.sin(angle) * 3); // 3 pixels hop height
            } else {
                setHopOffset(0);
                angle = 0;
            }
            frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [isMovingLeft, isMovingRight, paused]);


    // Keyboard movement
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (paused) return;
            if (e.key === "a" || e.key === "ArrowLeft") setIsMovingLeft(true);
            if (e.key === "d" || e.key === "ArrowRight") setIsMovingRight(true);
        };
        const handleKeyUp = (e) => {
            if (paused) return;
            if (e.key === "a" || e.key === "ArrowLeft") setIsMovingLeft(false);
            if (e.key === "d" || e.key === "ArrowRight") setIsMovingRight(false);
        };
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, [paused]);

    const handleMove = (e) => {
        const rect = fieldRef.current.getBoundingClientRect();
        const client = e.touches ? e.touches[0] : e;

        const mouseX = client.clientX - rect.left;
        const mouseY = client.clientY - rect.top;

        const squareRect = dragSquareRef.current.getBoundingClientRect();
        const squareCenterX = squareRect.left - rect.left + squareRect.width / 2;
        const squareCenterY = squareRect.top - rect.top + squareRect.height / 2;

        const dx = mouseX - squareCenterX;
        const dy = mouseY - squareCenterY;

        // --- SQUARE BOUNDS ---
        const maxX = 200;
        const maxY = 100;
        const minY = -40;
        const exaggeration = 2;

        const offsetX = Math.max(-maxX, Math.min(dx, maxX));
        let offsetY = Math.max(minY, Math.min(dy, maxY));

        const newPos = {
            x: squareCenterX - offsetX * exaggeration,
            y: squareCenterY - offsetY * exaggeration,
        };

        setReticlePos(newPos);
        lastReticlePos.current = newPos; // store target position
    };



    // For first click, just call handleMove to initialize the reticle
    const handleStart = (e) => {
        e.preventDefault();
        setIsDragging(true);

        handleMove(e); // now works, no check blocking it

        window.addEventListener("mousemove", handleMove);
        window.addEventListener("mouseup", handleEnd);
        window.addEventListener("touchmove", handleMove);
        window.addEventListener("touchend", handleEnd);
    };





    const handleEnd = () => {
        setIsDragging(false);
        setReticlePos(null);
        window.removeEventListener("mousemove", handleMove);
        window.removeEventListener("mouseup", handleEnd);
        window.removeEventListener("touchmove", handleMove);
        window.removeEventListener("touchend", handleEnd);

        if (onKickChange) onKickChange(true);


        // Start Al's kick animation sequence
        if (lastReticlePos.current) {
            startKickSequence();
        }
    };


    const startKickSequence = () => {
        if (!dragSquareRef.current || !fieldRef.current) return;

        setIsSnapping(true);       // enable smooth transition
        setAlKickX(400);           // move Al to center
        setAlFrame(AlRunUp);


        // After 0.25s → switch to kick frame and launch
        setTimeout(() => {
            setAlFrame(AlKicked);
            setIsBallFlying(true);
            launchBall(ballPos.x, ballPos.y, lastReticlePos.current);

            // After ball launch, reset alKicking in parent
            setTimeout(() => {
                if (onKickChange) onKickChange(false);
            }, 800); // matches kick anim duration
        }, 250);


        setTimeout(() => {
            setAlFrame(AlRear);
            setAlKickX(null); // back to normal x
            setIsSnapping(false);   // back to instant movement
        }, 1000);
    };


    const launchBall = (startX, startY, target) => {
        const speed = 12; // pixels per frame

        let currentX = startX;
        let currentY = startY;

        const dx = target.x - startX;
        const dy = target.y - startY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const stepX = (dx / distance) * speed;
        const stepY = (dy / distance) * speed;

        // Define field size for perspective scale
        const minScale = 0.2;  // smallest when high up
        const maxScale = 1;    // largest when near ground
        const topY = 125;      // top of visible area
        const bottomY = 450;   // bottom of visible area


        // Helper to calculate scale based on Y (shrinks when going up)
        const getBallScale = (y) => {
            const t = Math.max(0, Math.min(1, (y - topY) / (bottomY - topY)));
            return minScale + (maxScale - minScale) * t;
        };

        const animate = () => {
            const remainingX = target.x - currentX;
            const remainingY = target.y - currentY;

            // Check if we've reached the target
            if (
                Math.abs(remainingX) <= Math.abs(stepX) &&
                Math.abs(remainingY) <= Math.abs(stepY)
            ) {
                setBallPos({ x: target.x, y: target.y });
                if (onBallStop) {
                    onBallStop(
                        { x: target.x, y: target.y },  // the position
                        getBallScale(target.y)         // the scale of the ball
                    );
                }

                setBallScale(getBallScale(target.y));

                // Now after a short delay, reset to resting position
                setTimeout(() => {
                    setIsBallFlying(false);
                    setBallPos(restingBallPos.current);
                    setBallScale(1);
                }, 300);

                return;
            }

            currentX += stepX;
            currentY += stepY;

            // Scale smoothly based on Y (no jump)
            const scaleFactor = getBallScale(currentY);

            setBallPos({ x: currentX, y: currentY });
            setBallScale(scaleFactor);

            requestAnimationFrame(animate);
        };

        setIsBallFlying(true);
        requestAnimationFrame(animate);
    };


    // ---------------------------------------------
    // REPORT AL'S POSITION TO PARENT (SammyBattlePenalty)
    // ---------------------------------------------
    useEffect(() => {
        if (onMove) {
            onMove(x, startY + hopOffset);
        }
    }, [x, hopOffset, onMove, startY]);





    return (
        <div
            ref={fieldRef}
            style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                touchAction: "none",
            }}
        >
            {/* Al sprite */}
            <img
                src={alFrame}
                alt="Al"
                draggable={false}
                style={{
                    position: "absolute",
                    left: `${alKickX !== null
                        ? alKickX + (alFrame === AlRear ? 0 : isAlOnLeftSide ? -110 : -40)
                        : x + (alFrame === AlRear ? 0 : isAlOnLeftSide ? 40 : -40)
                        }px`,
                    top: `${startY - 80 * scale + hopOffset + (alFrame === AlRear ? 0 : -15)}px`,
                    width: `${100 * scale * (alFrame === AlRear ? 1 : 0.6)}px`,
                    userSelect: "none",
                    pointerEvents: "none",
                    zIndex: 999,
                    transform: isAlFlipped ? "scaleX(-1)" : "scaleX(1)",
                    transition: isSnapping ? "left 0.15s ease" : "none", // dynamically applied
                }}
            />



            {/* Blue drag square */}
            <div
                ref={dragSquareRef}
                onMouseDown={handleStart}
                onTouchStart={handleStart}
                style={{
                    position: "absolute",
                    left: "50%",
                    top: `${startY - 70}px`,
                    transform: `translateX(-50%) scale(${isDragging ? 0.9 : 1})`,
                    width: "35px",
                    height: "35px",
                    background: isDragging ? "deepskyblue" : "blue",
                    borderRadius: "6px",
                    boxShadow: isDragging
                        ? "0 0 14px 4px rgba(0, 140, 255, 0.45)"
                        : "none",
                    cursor: "grab",
                    zIndex: 15,
                    transition: "transform 0.15s ease, background 0.2s, box-shadow 0.2s",
                }}
            />

            {/* Reticle */}
            {reticlePos && (
                <img
                    src={Reticle}               
                    alt="reticle"
                    draggable={false}
                    style={{
                        position: "absolute",
                        left: `${reticlePos.x - 16}px`, 
                        top: `${reticlePos.y - 16}px`,
                        width: "32px",        
                        height: "32px",
                        zIndex: 9999,
                        pointerEvents: "none",
                    }}
                />
            )}

            {/* Football */}
            {ballPos && (
                <img
                    src={Football}
                    alt="football"
                    draggable={false}
                    style={{
                        position: "absolute",
                        left: `${ballPos.x}px`,
                        top: `${ballPos.y}px`,
                        width: `${40 * ballScale}px`,
                        height: `${40 * ballScale}px`,
                        zIndex:
                            alFrame === AlRunUp
                                ? 1001 // in front of Al
                                : 997, // behind Al (for AlRear & AlKicked)
                        pointerEvents: "none",
                        transition: isBallFlying ? "none" : "top 0.2s",
                    }}
                />
            )}



            {/* On-screen move buttons */}
            <div
                style={{
                    position: "absolute",
                    bottom: "10px",
                    left: "15px",
                    display: "flex",
                    gap: "30px",
                    zIndex: 9999,
                }}
            >
                <button
                    onMouseDown={(e) => {
                        e.stopPropagation();
                        !paused && setIsMovingLeft(true);
                    }}
                    onMouseUp={() => setIsMovingLeft(false)}
                    onMouseLeave={() => setIsMovingLeft(false)}
                    onTouchStart={(e) => {
                        e.stopPropagation();
                        !paused && setIsMovingLeft(true);
                    }}
                    onTouchEnd={() => setIsMovingLeft(false)}
                    style={{
                        width: "75px",
                        height: "75px",
                        borderRadius: "50%",
                        backgroundColor: "rgba(0,0,0,0.3)",
                        color: "white",
                        fontSize: "28px",
                        border: "2px solid white",
                        userSelect: "none",
                        touchAction: "none",
                        paddingTop: "15px",
                        paddingLeft: "21px",
                    }}
                >
                    ◀
                </button>

                <button
                    onMouseDown={(e) => {
                        e.stopPropagation();
                        !paused && setIsMovingRight(true);
                    }}
                    onMouseUp={() => setIsMovingRight(false)}
                    onMouseLeave={() => setIsMovingRight(false)}
                    onTouchStart={(e) => {
                        e.stopPropagation();
                        !paused && setIsMovingRight(true);
                    }}
                    onTouchEnd={() => setIsMovingRight(false)}
                    style={{
                        width: "75px",
                        height: "75px",
                        borderRadius: "50%",
                        backgroundColor: "rgba(0,0,0,0.3)",
                        color: "white",
                        fontSize: "28px",
                        border: "2px solid white",
                        userSelect: "none",
                        touchAction: "none",
                        paddingTop: "15px",
                        paddingLeft: "26px",
                    }}
                >
                    ▶
                </button>
            </div>
        </div>
    );
};

export default AlPenaltyShooterPlayer;
