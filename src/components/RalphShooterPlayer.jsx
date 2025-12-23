import React, { useState, useEffect, useRef } from "react";
import RalphGunRear from "../assets/RalphGun_Rear.png";

const RalphShooterPlayer = ({ onShoot, onMove, paused, onFlipChange }) => {
    const [x, setX] = useState(400); // Ralph’s horizontal position
    const [y, _setY] = useState(300);
    const [isMovingLeft, setIsMovingLeft] = useState(false);
    const [isMovingRight, setIsMovingRight] = useState(false);
    const [isShooting, setIsShooting] = useState(false);
    const [hopOffset, setHopOffset] = useState(0);

    const isFlipped = x >= 350;


    const pointerPosRef = useRef({ x: null, y: null });
    const containerRef = useRef(null);
    const ralphXRef = useRef(x); // track Ralph's real-time X

    const moveSpeed = 6;



    // Keep ref updated
    useEffect(() => {
        ralphXRef.current = x;
    }, [x]);


    useEffect(() => {
        if (onMove) onMove(x, y);
    }, [x, y]);


    useEffect(() => {
        onFlipChange?.(isFlipped); 
    }, [isFlipped, onFlipChange]);


    // Movement loop
    useEffect(() => {
        if (paused) return; // Stop moving when paused

        const interval = setInterval(() => {
            setX((prev) => {
                if (isMovingLeft) return Math.max(prev - moveSpeed, 0);
                if (isMovingRight) return Math.min(prev + moveSpeed, 660);
                return prev;
            });
        }, 16);
        return () => clearInterval(interval);
    }, [isMovingLeft, isMovingRight, paused]);


    // Bobbing effect when moving
    useEffect(() => {
        if (paused) return; // No bobbing when paused
        let frame;
        let angle = 0;
        const loop = () => {
            if (isMovingLeft || isMovingRight) {
                angle += 0.4; // speed of the hop
                const offset = Math.sin(angle) * 3; // hop height (3dpx up/down)
                setHopOffset(offset);
            } else {
                setHopOffset(0);
                angle = 0;
            }
            frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [isMovingLeft, isMovingRight, paused]);



    // Keyboard movement controls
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
    }, []);

    // Shooting loop
    useEffect(() => {
        if (paused) return; // Stop shooting when paused

        let frame;
        const loop = () => {
            if (isShooting) {
                const pos = pointerPosRef.current;
                if (
                    pos.x !== null &&
                    pos.y !== null &&
                    containerRef.current
                ) {
                    const elem = document.elementFromPoint(
                        pos.x + containerRef.current.getBoundingClientRect().left,
                        pos.y + containerRef.current.getBoundingClientRect().top
                    );
                    if (!elem?.dataset?.btn) {
                        // Adjust spawn X depending on whether Ralph is flipped
                        const spawnX = isFlipped
                            ? ralphXRef.current + 0
                            : ralphXRef.current + 108;

                        onShoot(spawnX, 255, pos.x, pos.y);
                    }
                }
                frame = requestAnimationFrame(loop);
            }
        };
        if (isShooting) frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, );

    const handlePointerMove = (e) => {
        const rect = containerRef.current.getBoundingClientRect();
        const xPos = e.clientX - rect.left;
        const yPos = e.clientY - rect.top;
        pointerPosRef.current = { x: xPos, y: yPos };
    };

    const handlePointerDown = (e) => {
        if (paused) return;
        setIsShooting(true);
        handlePointerMove(e);
    };
    const handlePointerUp = () => setIsShooting(false);





    return (
        <div
            ref={containerRef}
            style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                touchAction: "none",
            }}
            onMouseDown={handlePointerDown}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchEnd={handlePointerUp}
            onMouseMove={handlePointerMove}
            onTouchMove={(e) => handlePointerMove(e.touches[0])}
        >
            {/* Ralph sprite */}
            <img
                src={RalphGunRear}
                alt="Ralph with water gun"
                draggable={false}
                style={{
                    position: "absolute",
                    bottom: `calc(-10% + ${hopOffset}px)`,
                    left: `${x}px`,
                    width: "120px",
                    userSelect: "none",
                    pointerEvents: "none",
                    transform: isFlipped ? "scaleX(-1)" : "scaleX(1)",
                    transition: "transform 0.2s ease",
                    zIndex: 10,
                }}
            />

            {/* On-screen move buttons */}
            <div
                style={{
                    position: "absolute",
                    bottom: "10px",
                    left: "15px",
                    display: "flex",
                    gap: "30px",
                    zIndex: 20,
                }}
            >
                <button
                    data-btn
                    onMouseDown={() => !paused && setIsMovingLeft(true)}
                    onMouseUp={() => setIsMovingLeft(false)}
                    onMouseLeave={() => setIsMovingLeft(false)}
                    onTouchStart={() => !paused && setIsMovingLeft(true)}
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
                    data-btn
                    onMouseDown={() => !paused && setIsMovingRight(true)}
                    onMouseUp={() => setIsMovingRight(false)}
                    onMouseLeave={() => setIsMovingRight(false)}
                    onTouchStart={() => !paused && setIsMovingRight(true)}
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

export default RalphShooterPlayer;
