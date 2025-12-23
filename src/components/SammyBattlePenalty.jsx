import React, { useState, useEffect, useRef, useCallback } from "react";
import AssemblyHallEntrance from "../assets/AssemblyHallEntrance.png";
import AlPenaltyShooterPlayer from "./AlPenaltyShooterPlayer";
import SammyNPC from "./SammyNPC";
import BookItem from "../assets/BookItem.png";
import PaperBall from "../assets/PaperBall.png";
import SpikeBall1 from "../assets/SpikeBall1.png";
import SplashScreen from "../assets/SplashScreen.png";


const SammyBattlePenalty = ({ onSceneChange }) => {
    const containerRef = useRef(null);
    const footballRef = useRef({ x: 0, y: 0, width: 40, height: 40 });
    const [alLives, changeAlLives] = useState(5);
    const [henryPulse, setAlPulse] = useState(false);
    const [alIsKicking, setAlIsKicking] = useState(false);
    const alIsKickingRef = useRef(false);

    const [isKnockedOut, setIsKnockedOut] = useState(false);
    const [sammyLives, changeSammyLives] = useState(1);
    const [sammyPulse, setSammyPulse] = useState(false);
    const [sammyPos, setSammyPos] = useState({ x: 400, y: 190 });
    const [sammyItem, setSammyItem] = useState(null);
    const sammyItemRef = useRef(null);
    const [itemPos, setItemPos] = useState(null);
    const [pausedAl, setPausedAl] = useState(false);

    const lastAlPos = useRef({ x: 400, y: 350 });
    const alHitboxRef = useRef({ x: 400, y: 350 });
    const sammyTarget = useRef(null);
    const sammyMoving = useRef(false);


    // UI / timer / win
    const [timeLeft, setTimeLeft] = useState(180);
    const [showWinText, setShowWinText] = useState(false);
    const [winTextPhase, setWinTextPhase] = useState("pop-in");
    const [winPrompt, setWinPrompt] = useState(false);
    const [winPromptAnim, setWinPromptAnim] = useState("pop-in");
    const [losePrompt, setLosePrompt] = useState(false);
    const [confirmPrompt, setConfirmPrompt] = useState(false);
    const [confirmPromptAnim, setConfirmPromptAnim] = useState("");
    const uiAnim = "pop-in";

    // Sammy patrol movement
    useEffect(() => {
        if (isKnockedOut || pausedAl) return;
        let restTimer;
        let frame;

        const spriteWidth = 600 * 0.07;
        const half = spriteWidth / 2;

        // Use red box boundaries
        const leftBoundary = 50 + half;
        const rightBoundary = 50 + 700 - half;
        const topBoundary = 190;
        const bottomBoundary = 190 + 70;

        const startPatrol = () => {
            const tx = Math.random() * (rightBoundary - leftBoundary) + leftBoundary;
            const ty = Math.random() * (bottomBoundary - topBoundary) + topBoundary;
            sammyTarget.current = { x: tx, y: ty };
            sammyMoving.current = true;
        };

        const updateMovement = () => {
            if (sammyMoving.current && sammyTarget.current) {
                setSammyPos(prev => {
                    const dx = sammyTarget.current.x - prev.x;
                    const dy = sammyTarget.current.y - prev.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 1) {
                        sammyMoving.current = false;
                        restTimer = setTimeout(startPatrol, 2000);
                        return prev;
                    }

                    const speed = 1.75;
                    return {
                        x: prev.x + (dx / dist) * speed,
                        y: prev.y + (dy / dist) * speed,
                    };
                });
            }

            frame = requestAnimationFrame(updateMovement);
        };

        startPatrol();
        updateMovement();

        return () => {
            clearTimeout(restTimer);
            cancelAnimationFrame(frame);
        };
    }, [isKnockedOut, pausedAl]);


    // Calculate Sammy's sprite scale for perspective
    const getSammyScale = useCallback(() => {
        return 0.05 + ((sammyPos.y - 160) / 140) * 0.10;
    }, [sammyPos.y]);

    // Debug hitbox size (matches sprite before scaling)
    const SAMMY_SPRITE_WIDTH = 600;
    const SAMMY_SPRITE_HEIGHT = 1080;


    const isColliding = (rect1, rect2) => {
        return !(
            rect1.x + rect1.width < rect2.x ||
            rect1.x > rect2.x + rect2.width ||
            rect1.y + rect1.height < rect2.y ||
            rect1.y > rect2.y + rect2.height
        );
    };

    useEffect(() => {
        const interval = setInterval(() => {
            // If Sammy is moving, skip collision
            if (sammyMoving.current) return;

            const sammyRect = {
                x: sammyPos.x - (600 * getSammyScale() * 0.75) / 2 + 110 * getSammyScale() * 0.75,
                y: sammyPos.y - 1080 * getSammyScale() * 0.75,
                width: 600 * getSammyScale() * 0.75 * 0.7,
                height: 1080 * getSammyScale() * 0.75 * 0.4,
            };

            if (isColliding(footballRef.current, sammyRect)) {
                changeSammyLives(prev => {
                    const next = Math.max(prev - 1, 0);
                    if (next === 0) setIsKnockedOut(true);
                    return next;
                });

                setSammyPulse(true);
                setTimeout(() => setSammyPulse(false), 2000);

                // Reset football to avoid multiple hits
                footballRef.current.x = -1000;
                footballRef.current.y = -1000;
            }
        }, 16);

        return () => clearInterval(interval);
    }, [sammyPos, getSammyScale]);

    useEffect(() => {
        alIsKickingRef.current = alIsKicking;
        if (alIsKicking) {
            // Clear hitbox right away
            alHitboxRef.current = null;
            // temporarily block further hits while Al is kicking
            itemHitAlRef.current = true;
        } else {
            // allow hits again when Al stops kicking
            itemHitAlRef.current = false;
        }
    }, [alIsKicking]);


    useEffect(() => {
        if (sammyLives <= 0) return; // no throwing if dead

        let timeoutId;

        const toggleAttack = () => {
            // holding phase
            setSammyItem(() => {
                const items = ["book", "paper", "spikeball1"];
                const choice = items[Math.floor(Math.random() * items.length)];
                sammyItemRef.current = choice;
                return choice;
            });


            // after delay → throw
            setTimeout(() => {
                const startX = sammyPos.x;
                const startY = sammyPos.y - 60;

                const endX = lastAlPos.current.x + 130;

                const endY = lastAlPos.current.y + 50;
                
                animateSammyThrow(startX, startY, endX, endY, 1300);
            }, 600);

            const delay = Math.random() * (3000 - 1500) + 1500;
            timeoutId = setTimeout(toggleAttack, delay);
        };

        timeoutId = setTimeout(toggleAttack, 1000);

        return () => clearTimeout(timeoutId);
    }, [sammyPos, sammyLives]);



    const itemHitAlRef = useRef(false);

    const animateSammyThrow = (startX, startY, endX, endY, duration = 1500) => {
        const itemType = sammyItemRef.current;

        let startTime;
        const peakHeight = -220;
        const rotations = 3;

        setItemPos({
            x: startX,
            y: startY,
            scale: 0.3,
            rotation: 0,
            itemType,
        });

        itemHitAlRef.current = false;

        const animate = (time) => {
            if (!startTime) startTime = time;

            const t = Math.min((time - startTime) / duration, 1);

            // arc XY position
            const x = startX + (endX - startX) * t;
            const y =
                startY +
                (endY - startY) * t +
                peakHeight * Math.sin(Math.PI * t);

            const scale = 0.3 + t * 2;
            const rotation = 360 * rotations * t;

            setItemPos({ x, y, scale, rotation, itemType });




            if (!alIsKickingRef.current && t > 0.7) {
                const alX = lastAlPos.current.x;
                const alY = lastAlPos.current.y;

                const hitbox = {
                    left: alX + 90,
                    right: alX + 160,
                    top: alY - 40,
                    bottom: alY + 40
                };

                alHitboxRef.current = hitbox;

                // item bounds
                const itemLeft = x - 10 * scale;
                const itemRight = x + 10 * scale;
                const itemTop = y - 10 * scale;
                const itemBottom = y + 10 * scale;

                const overlap =
                    itemRight > hitbox.left &&
                    itemLeft < hitbox.right &&
                    itemBottom > hitbox.top &&
                    itemTop < hitbox.bottom;

                if (overlap && !itemHitAlRef.current) {
                    changeAlLives((prev) => Math.max(prev - 1, 0));
                    setAlPulse(true);
                    itemHitAlRef.current = true;
                    setTimeout(() => setAlPulse(false), 500);
                }
            }



            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                setTimeout(() => {
                    setSammyItem(null);
                    setItemPos(null);
                }, 200);
            }
        };

        requestAnimationFrame(animate);
    };



    // -------------------------
    // When Sammy is KO'd: show YOU WIN -> then splash (kept from your earlier code)
    // -------------------------
    useEffect(() => {
        if (isKnockedOut) {

            // Clear any items
            setSammyItem(null);
            setItemPos(null);

            setShowWinText(true);
            setWinTextPhase("pop-in");

            // After 2s, start fade-out
            const timeout = setTimeout(() => setWinTextPhase("pop-out"), 2000);

            // After pop-out animation (0.4s), hide text and show splash
            const hideTimeout = setTimeout(() => {
                setShowWinText(false);
                setWinPrompt(true);
            }, 2400); // 2000ms + 400ms pop-out

            return () => {
                clearTimeout(timeout);
                clearTimeout(hideTimeout);
            };
        }
    }, [isKnockedOut]);


    // -------------------------
    // Player LOSES
    // -------------------------
    useEffect(() => {
        if (alLives <= 0) {
            setPausedAl(true);
            setLosePrompt(true);

        }
    }, [alLives]);



    // -------------------------
    // Timer (4 minutes)
    // -------------------------
    useEffect(() => {
        if (isKnockedOut || pausedAl) return;
        const t = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(t);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(t);
    }, [isKnockedOut, pausedAl]);
    
    // -------------------------
    // Format time helper
    // -------------------------
    const formatTime = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? "0" : ""}${sec}`;
    };


    // When Al moves (in your onMove callback)
    const handleAlMove = (x, y) => {
        lastAlPos.current = { x, y };

        // keep this hitbox live
        alHitboxRef.current = {
            left: x + 90,
            right: x + 160,
            top: y - 40,
            bottom: y + 40
        };
    };

    useEffect(() => {
        if (sammyLives === 0) {
            setIsKnockedOut(true);
        }
    }, [sammyLives]);




    return (
        <div
            ref={containerRef}
            onContextMenu={(e) => e.preventDefault()}
            style={{
                width: "800px",
                height: "450px",
                position: "relative",
                margin: "auto",
                backgroundImage: `url(${AssemblyHallEntrance})`,
                backgroundSize: "cover",
                overflow: "hidden",
                userSelect: "none",
            }}
        >
            

            {/* Movement debug boundaries */}
            {/*
            <div
                style={{
                    position: "absolute",
                    left: 50,
                    top: 190,
                    width: 700,
                    height: 70,
                    border: "2px dashed red",
                    pointerEvents: "none",
                    zIndex: 9999,
                }}
            />
            */}

            {/* 
            {alHitboxRef.current && !alIsKicking && (
                <div
                    style={{
                        position: "absolute",
                        left: `${alHitboxRef.current.left}px`,
                        top: `${alHitboxRef.current.top}px`,
                        width: `${alHitboxRef.current.right - alHitboxRef.current.left}px`,
                        height: `${alHitboxRef.current.bottom - alHitboxRef.current.top}px`,
                        border: "2px solid red",
                        backgroundColor: "rgba(255,0,0,0.2)",
                        pointerEvents: "none",
                        zIndex: 9999,
                    }}
                />
            )}
            */}



            {/* Timer (Top Left) */}
            <div
                className={uiAnim}
                style={{
                    position: "absolute",
                    top: "41px",
                    left: "100px",
                    width: "130px",
                    backgroundColor: "rgba(142, 190, 72, 0.9)",
                    borderRadius: "12px",
                    padding: "8px 18px",
                    fontSize: "24px",
                    fontFamily: "ITCKRIST, sans-serif",
                    color: "#d11b1b",
                    fontWeight: "bold",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                    pointerEvents: 'none',
                    zIndex: 999,
                    boxShadow: "2px 2px 6px rgba(0,0,0,0.2)",
                }}
            >
                Time: {formatTime(timeLeft)}
            </div>


            {/* Henry's Life (Bottom Right) */}
            <div
                className={uiAnim} // only pop-in/out
                style={{
                    position: "absolute",
                    bottom: "-10px",
                    left: "85%",
                    width: "120px",
                    pointerEvents: "none",
                    zIndex: 9999,
                }}
            >
                {/* The visible box */}
                <div
                    className={henryPulse ? "pulseGlowRed" : ""}
                    style={{
                        width: "100%",
                        backgroundColor: "rgba(142, 190, 72, 0.9)",
                        borderRadius: "12px",
                        padding: "8px 18px",
                        fontSize: "24px",
                        fontFamily: "ITCKRIST, sans-serif",
                        color: "#d11b1b",
                        fontWeight: "bold",
                        textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                        boxShadow: "2px 2px 6px rgba(0,0,0,0.2)",
                        transition: "background-color 0.2s ease", // smooth flash
                    }}
                >
                    Al: {alLives}
                </div>
            </div>

            

            {/* Sammy sprite + shadow (both inside transform wrapper) */}
            <div
                style={{
                    position: "absolute",
                    left: sammyPos.x,
                    top: sammyPos.y,
                    width: isKnockedOut ? 931 : 600,
                    height: isKnockedOut ? 463 : 1080,
                    pointerEvents: "none",
                    transformOrigin: "bottom center",
                    transform: `translate(-50%, -100%) scale(${getSammyScale() * 0.75})`,
                    zIndex: 20,
                }}
            >

                {/* DEBUG HITBOX */}
                {/*
                <div
                    style={{
                        position: "absolute",
                        left: 120,
                        top: 0,
                        width: "70%",
                        height: "40%",
                        border: "2px solid purple", // purple outline
                        backgroundColor: "rgba(128, 0, 128, 0.2)", // semi-transparent purple
                        pointerEvents: "none",
                        zIndex: 10, // behind Sammy sprite
                    }}
                />
                */}




                {/* Drop shadow */}
                <div
                    style={{
                        position: "absolute",
                        left: "48%",
                        top: "96%",
                        width: isKnockedOut ? 1100 : 525, 
                        height: isKnockedOut ? 300 : 140,
                        backgroundColor: "rgba(0, 0, 0, 0.25)",
                        borderRadius: "50%",
                        transform: isKnockedOut ? "translate(-60%, -50%)" : "translate(-50%, -50%)",
                        pointerEvents: "none",
                        zIndex: 0,
                    }}
                />

                {/* Sammy character */}
                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        width: "100%",
                        height: "100%",
                        pointerEvents: "none",
                        transformOrigin: "bottom center",
                        transform: isKnockedOut ? "translateY(-500px)" : "none",
                        animation: sammyPulse ? `pulseFullRed 2s ease-in-out` : "none",
                    }}
                >
                    <SammyNPC
                        x={300}
                        y={1080}
                        isKnockedOut={isKnockedOut}
                        style={{ width: "100%", height: "100%" }}
                    />
                </div>
            </div>



            {itemPos && (
                <img
                    src={
                        sammyItem === "book"
                            ? BookItem
                            : sammyItem === "paper"
                                ? PaperBall
                                : SpikeBall1
                    }
                    style={{
                        position: "absolute",
                        left: itemPos.x,
                        top: itemPos.y,
                        width: 20 * itemPos.scale,
                        height: 20 * itemPos.scale,
                        transform: `translate(-50%, -50%) rotate(${itemPos.rotation}deg)`,
                        pointerEvents: "none",
                        zIndex: 50,
                    }}
                />
            )}




            {/* Player */}
            <AlPenaltyShooterPlayer
                startX={400}
                startY={400}
                scale={2.6}
                sammyY={sammyPos.y}
                onMove={handleAlMove}
                paused={pausedAl}
                onBallStop={(pos, scale) => {
                    footballRef.current = {
                        x: pos.x,
                        y: pos.y,
                        width: 40 * scale,
                        height: 40 * scale,
                    };
                }}
                onKickChange={(isKicking) => setAlIsKicking(isKicking)}
            />

            {/* Sammy's Life (Top Right) */}
            <div
                className={uiAnim} // only pop-in/out
                style={{
                    position: "absolute",
                    top: "10%",
                    left: "85%",
                    width: "120px",
                    pointerEvents: "none",
                    zIndex: 999,
                }}
            >
                {/* The visible box */}
                <div
                    className={sammyPulse ? "pulseGlowRed" : ""}
                    style={{
                        width: "100%",
                        backgroundColor: "rgba(142, 190, 72, 0.9)",
                        borderRadius: "12px",
                        padding: "8px 18px",
                        fontSize: "24px",
                        fontFamily: "ITCKRIST, sans-serif",
                        color: "#d11b1b",
                        fontWeight: "bold",
                        textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                        boxShadow: "2px 2px 6px rgba(0,0,0,0.2)",
                        transition: "background-color 0.2s ease", // smooth flash
                    }}
                >
                    Sammy: {sammyLives}
                </div>
            </div>

            

            {/* YOU WIN text */}
            {showWinText && (
                <div
                    className={`you-win-text ${winTextPhase === "pop-in" ? "you-win-pop-in" : "you-win-pop-out"}`}
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        fontSize: "36px",
                        fontWeight: "bold",
                        color: "cyan",
                        textShadow: "2px 2px 4px black",
                        fontFamily: "ITCKRIST, sans-serif",
                        zIndex: 9999,
                    }}
                >
                    YOU WIN!
                </div>
            )}

            {/* Lose prompt */}
            {losePrompt && (
                <div
                    className="pop-in"
                    style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: '450px',
                        height: '240px',
                        backgroundImage: `url(${SplashScreen})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        zIndex: 9999,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        paddingTop: '5px',
                        padding: '15px',
                        boxSizing: 'border-box',
                        textAlign: 'center',
                    }}
                >
                    <p style={{ fontSize: '30px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", marginBottom: '5px', fontFamily: "ITCKRIST, sans-serif", maxWidth: '350px', lineHeight: '1.5', }}>
                        You have LOST to Slimy Sammy! Try again!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                console.log("Try Again clicked!");
                                onSceneChange?.('SammyBattle2Startup', 'SammyBattleWaterGun'); // reload this scene
                                setLosePrompt(false);
                            }}
                            style={{
                                marginRight: '20px',
                                padding: '5px 10px',
                                fontSize: '16px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Try Again
                        </button>
                        <button
                            onClick={() => {
                                onSceneChange?.('SchoolInsideA', 'SammyBattleWaterGun'); // reload this scene
                                setLosePrompt(false);
                            }}
                            style={{
                                padding: '5px 20px',
                                fontSize: '16px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Quit
                        </button>
                    </div>
                </div>
            )}

            {/* Win prompt splash */}
            {winPrompt && (
                <div
                    className={winPromptAnim}
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        width: "450px",
                        height: "240px",
                        backgroundImage: `url(${SplashScreen})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        zIndex: 9999,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        paddingTop: "5px",
                        padding: "15px",
                        boxSizing: "border-box",
                        textAlign: "center",
                        transform: "translate(-50%, -50%)",
                    }}
                >
                    <p
                        style={{
                            fontSize: "25.7px",
                            color: "#321547",
                            textShadow: "2px 2px 4px rgba(0,0,0,0.4)",
                            marginBottom: "10px",
                            fontFamily: "ITCKRIST, sans-serif",
                            maxWidth: "345px",
                            lineHeight: "1.65",
                        }}
                    >
                        WELL DONE! You have defeated that Slimy Sammy!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                setWinPromptAnim("pop-out");
                            }}
                            style={{
                                marginRight: "20px",
                                padding: "5px 9px",
                                fontSize: "23px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Continue
                        </button>
                        <button
                            onClick={() => {
                                setWinPromptAnim("pop-out");
                                setTimeout(() => {
                                    setWinPrompt(false);
                                    setConfirmPrompt(true);
                                    setConfirmPromptAnim("pop-in");
                                }, 100); // matches your zoom-out duration
                            }}

                            style={{
                                padding: "5px 9px",
                                fontSize: "23px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            )}
            {/* Confirm prompt splash */}
            {confirmPrompt && (
                <div
                    className={confirmPromptAnim}
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        width: "450px",
                        height: "240px",
                        backgroundImage: `url(${SplashScreen})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        zIndex: 9999,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        paddingTop: "5px",
                        padding: "15px",
                        boxSizing: "border-box",
                        textAlign: "center",
                        transform: "translate(-50%, -50%)",
                    }}
                >
                    <p
                        style={{
                            fontSize: "21.5px",
                            color: "#321547",
                            textShadow: "2px 2px 4px rgba(0,0,0,0.4)",
                            marginBottom: "10px",
                            fontFamily: "ITCKRIST, sans-serif",
                            maxWidth: "345px",
                            lineHeight: "1.5",
                        }}
                    >
                        Are you sure? Trying again will REPLACE your previous record...
                    </p>

                    <div>
                        <button
                            onClick={() => {
                                onSceneChange?.("SammyBattle2Startup", "SammyBattleWaterGun");
                            }}
                            style={{
                                marginRight: "40px",
                                padding: "5px 8px",
                                fontSize: "20px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Try Again
                        </button>

                        <button
                            onClick={() => {
                                setConfirmPromptAnim("pop-out");
                                setTimeout(() => {
                                    setConfirmPrompt(false);
                                }, 300);
                            }}
                            style={{
                                marginRight: "10px",
                                padding: "5px 9px",
                                fontSize: "20px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Quit
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default SammyBattlePenalty;
