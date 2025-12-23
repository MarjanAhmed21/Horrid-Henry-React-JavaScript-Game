import React, { useEffect, useState, useRef } from "react";
import AssemblyHallCloser from "../assets/AssemblyHallCloser.png";
import SammyNPC from "./SammyNPC";
import RalphShooterPlayer from "./RalphShooterPlayer";
import BookItem from "../assets/BookItem.png";
import PaperBall from "../assets/PaperBall.png";
import SpikeBall1 from "../assets/SpikeBall1.png";
import SplashScreen from "../assets/SplashScreen.png";

const SammyBattleWaterGun = ({ onSceneChange }) => {

    // --- Player + Sammy State ---
    const [projectiles, setProjectiles] = useState([]); // player's water drops
    const [sammyX, setSammyX] = useState(400);
    const [sammyY] = useState(143);
    const [sammyHit, setSammyHit] = useState(false);
    const [isKnockedOut, setIsKnockedOut] = useState(false);
    const [pausedHenry, setPausedHenry] = useState(false);

    const MAX_HP = 1000;
    const [sammyHP, setSammyHP] = useState(MAX_HP);

    // enemy throwing states
    const [sammyItem, setSammyItem] = useState(null);
    const sammyItemRef = useRef(sammyItem);
    const [itemPos, setItemPos] = useState(null);
    const [itemThrown, setItemThrown] = useState(false);

    // Ralph life + flash
    const [henryLives, setHenryLives] = useState(5);
    const [henryPulse, setHenryPulse] = useState(false);
    const [isRalphFlipped, setIsRalphFlipped] = useState(false);

    // Water meter state
    const [waterLevel, setWaterLevel] = useState(100);
    const [isRefilling, setIsRefilling] = useState(false);

    // UI / timer / win
    const [timeLeft, setTimeLeft] = useState(180);
    const [showWinText, setShowWinText] = useState(false);
    const [winTextPhase, setWinTextPhase] = useState("pop-in");
    const [winPrompt, setWinPrompt] = useState(false);
    const [winPromptAnim, setWinPromptAnim] = useState("pop-in");
    const [losePrompt, setLosePrompt] = useState(false);
    const [confirmPrompt, setConfirmPrompt] = useState(false);
    const [confirmPromptAnim, setConfirmPromptAnim] = useState("");


    const [_sammyAttackMode, setSammyAttackMode] = useState(false);
    const containerRef = useRef(null);
    const lastSpawnTime = useRef(0);
    const lastHenryPos = useRef({ x: 400, y: 300 });
    const ralphHitboxRef = useRef({ x: 400, y: 300 });
    const sammyXRef = useRef(sammyX);
    const uiAnim = "pop-in";

    // -------------------------
    // Player shooting (Ralph)
    // -------------------------
    const handleShoot = (startX, startY, targetX, targetY) => {
        // ❌ can't shoot if no water or refilling
        if (waterLevel <= 0 || isRefilling) return;

        const now = performance.now();
        if (now - lastSpawnTime.current < 30) return;
        lastSpawnTime.current = now;

        // Drain water faster when shooting
        setWaterLevel((prev) => {
            const next = Math.max(prev - 1, 0);
            if (next === 0 && !isRefilling) triggerRefill();
            return next;
        });


        const id = now + Math.random();
        setProjectiles((prev) => [
            ...prev,
            { id, x: startX, y: startY, targetX, targetY },
        ]);
    };

    // Handle water refill after delay
    const triggerRefill = () => {
        setIsRefilling(true);
        setTimeout(() => {
            let refill = 0;
            const refillInterval = setInterval(() => {
                refill += 5;
                setWaterLevel(refill);
                if (refill >= 100) {
                    clearInterval(refillInterval);
                    setIsRefilling(false);
                }
            }, 80); // quick refill
        }, 3000); // wait 3 seconds before refill starts
    };

    // -------------------------
    // Player projectile movement + Sammy hit detection
    // (keeps your original water-damage behavior)
    // -------------------------
    useEffect(() => {
        let frame;
        const speed = 8;
        const sammyWidth = 90;
        const sammyHeight = 140;

        const loop = () => {
            setProjectiles((prev) =>
                prev
                    .map((p) => {
                        const dx = p.targetX - p.x;
                        const dy = p.targetY - p.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        if (dist < speed) {
                            const sammyLeft = sammyX - sammyWidth / 2;
                            const sammyTop = sammyY - sammyHeight;

                            if (
                                p.x >= sammyLeft &&
                                p.x <= sammyLeft + sammyWidth &&
                                p.y >= sammyTop &&
                                p.y <= sammyTop + sammyHeight
                            ) {
                                // hit Sammy
                                setSammyHP((hp) => {
                                    const next = Math.max(hp - 1, 0);
                                    if (next === 0) setIsKnockedOut(true);
                                    return next;
                                });
                                setSammyHit(true);
                                setTimeout(() => setSammyHit(false), 120);
                            }
                            return null;
                        }

                        // move
                        const newX = p.x + (dx / dist) * speed;
                        const newY = p.y + (dy / dist) * speed;

                        if (newX < -50 || newX > 850 || newY < -50 || newY > 500) return null;
                        return { ...p, x: newX, y: newY };
                    })
                    .filter(Boolean)
            );

            frame = requestAnimationFrame(loop);
        };

        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [sammyX, sammyY]);


    // keep Sammy’s X ref
    const sammyHPRef = useRef(sammyHP);
    useEffect(() => {
        sammyHPRef.current = sammyHP;
    }, [sammyHP]);

    useEffect(() => {
        sammyXRef.current = sammyX;
    }, [sammyX]);



    // -------------------------
    // Sammy pacing left-right (dynamic speed based on HP, smooth)
    // -------------------------
    useEffect(() => {
        let dir = Math.random() > 0.5 ? 1 : -1;

        const interval = setInterval(() => {
            if (isKnockedOut || pausedHenry) return;

            // Determine speed based on current HP using ref
            let moveSpeed = 3; // base speed
            const currentHP = sammyHPRef.current;
            if (currentHP <= MAX_HP * 0.25) moveSpeed = 8;
            else if (currentHP <= MAX_HP * 0.5) moveSpeed = 6.15;
            else if (currentHP <= MAX_HP * 0.75) moveSpeed = 4.575;

            setSammyX((prev) => {
                let next = prev + dir * moveSpeed;
                if (next < 100 || next > 700) dir *= -1; // reverse on bounds
                return Math.max(100, Math.min(700, next));
            });
        }, 30);

        return () => clearInterval(interval);
    }, [isKnockedOut, pausedHenry]); // HP removed from deps




    // -------------------------
    // Timer (4 minutes)
    // -------------------------
    useEffect(() => {
        if (isKnockedOut || pausedHenry) return;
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
    }, [isKnockedOut, pausedHenry]);

    // -------------------------
    // Sammy attack loop (choose item, hold, then throw to lastHenryPos)
    // -------------------------
    useEffect(() => {
        if (isKnockedOut || pausedHenry) return;

        let timeoutId;

        const toggleAttack = () => {
            setSammyAttackMode((prev) => {
                const nextMode = !prev;

                if (nextMode) {
                    // start "holding" phase
                    const possibleItems = ["book", "paper", "spikeball1"];
                    const randomItem = possibleItems[Math.floor(Math.random() * possibleItems.length)];
                    setSammyItem(randomItem);
                    sammyItemRef.current = randomItem;
                    setItemThrown(false);
                } else {
                    // throw phase
                    if (sammyItemRef.current) {
                        setItemThrown(true);
                        const startX = sammyXRef.current - 17;
                        const startY = 80;
                        const endX = lastHenryPos.current.x + 60;
                        const endY = lastHenryPos.current.y + 150;
                        animateThrow(startX, startY, endX, endY, 1500, "sammy");
                    }
                }

                return nextMode;
            });

            // Adjust delay based on current HP (lower HP = faster attacks)
            const currentHP = sammyHPRef.current;
            let minDelay = 3700; // 3.7s minimum
            let maxDelay = 4000; // 4s default

            if (currentHP <= MAX_HP * 0.25) {
                minDelay = 750;   // 0.75s
                maxDelay = 1250;  // 1.25s
            } else if (currentHP <= MAX_HP * 0.5) {
                minDelay = 1750;   // 1.75s
                maxDelay = 2500;  // 2.5s
            } else if (currentHP <= MAX_HP * 0.75) {
                minDelay = 2750;   // 2.75s
                maxDelay = 3500;  // 3.5s
            }

            const nextDelay = Math.random() * (maxDelay - minDelay) + minDelay;
            timeoutId = setTimeout(toggleAttack, nextDelay);
        };

        const firstDelay = Math.random() * 2000 + 1000;
        timeoutId = setTimeout(toggleAttack, firstDelay);

        return () => clearTimeout(timeoutId);
    }, [isKnockedOut, pausedHenry]);


    // -------------------------
    // animateThrow - arc + landing resolution (copied/adapted from Battle1)
    // -------------------------
    const thrownByRef = useRef(null);
    const itemHitHenryRef = useRef(false);


    // -------------------------
    // Throw item in an arc (for Sammy only)
    // -------------------------
    const animateThrow = (startX, startY, endX, endY, duration = 1500) => {
        const itemType = sammyItemRef.current; // capture once at throw start

        let startTime;
        const peakHeight = -200;
        const rotations = 3;
        const correctedStartY = startY + 30;

        const groundY = endY; // ✅ fixed variable name
        const startScale = 0.5;
        const midScale = 2.0;
        const endScale = 2.0;

        setItemPos({ x: startX, y: correctedStartY, scale: startScale, rotation: 0, itemType });
        thrownByRef.current = "sammy";
        itemHitHenryRef.current = false;

        const animate = (time) => {
            if (!startTime) startTime = time;
            const t = Math.min((time - startTime) / duration, 1);

            // interpolate position
            const x = startX + (endX - startX) * t;
            const y =
                correctedStartY +
                (groundY - correctedStartY) * t +
                peakHeight * Math.sin(Math.PI * t);

            // scale and rotation animation
            const scale =
                t < 0.5
                    ? startScale + (midScale - startScale) * (t / 0.5)
                    : midScale - (midScale - endScale) * ((t - 0.5) / 0.5);
            const rotation = 360 * rotations * t;

            setItemPos({ x, y, scale, rotation, itemType });

           

            // Only check collision once item is low enough (near Ralph's body)
            if (t > 0.75) {
                const hitbox = ralphHitboxRef.current;
                const offsetX = isRalphFlipped ? 35 : 0; // match the debug box
                const hitLeft = hitbox.x + offsetX;
                const hitTop = hitbox.y;
                const hitRight = hitLeft + 80;
                const hitBottom = hitTop + 150;

                const itemLeft = x - 10 * scale;
                const itemTop = y - 10 * scale;
                const itemRight = itemLeft + 20 * scale;
                const itemBottom = itemTop + 20 * scale;

                const collides =
                    itemLeft < hitRight &&
                    itemRight > hitLeft &&
                    itemTop < hitBottom &&
                    itemBottom > hitTop;

                if (collides && !itemHitHenryRef.current) {
                    setHenryLives((prev) => Math.max(prev - 1, 0));
                    setHenryPulse(true);
                    setTimeout(() => setHenryPulse(false), 400);
                    itemHitHenryRef.current = true;
                }
            }


            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                setItemPos({ x: endX, y: groundY, scale: endScale, rotation: 0 });
                setTimeout(() => {
                    setSammyItem(null);
                    setItemPos(null);
                    setItemThrown(false);
                }, 500);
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
            setItemThrown(false);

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
        if (henryLives <= 0) {
            setPausedHenry(true);
            setLosePrompt(true);
        }
    }, [henryLives]);


    // format time helper
    const formatTime = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? "0" : ""}${sec}`;
    };

    const containerHeight = 300;

    return (
        <div
            ref={containerRef}
            onContextMenu={(e) => e.preventDefault()}
            style={{
                width: "800px",
                height: "450px",
                position: "relative",
                margin: "auto",
                backgroundImage: `url(${AssemblyHallCloser})`,
                backgroundSize: "cover",
                overflow: "hidden",
                cursor: "crosshair",
                userSelect: "none",
            }}
        >
            {/* Ralph shooter (player) */}
            <RalphShooterPlayer
                onShoot={handleShoot}
                onMove={(x, y) => {
                    lastHenryPos.current = { x, y };
                    ralphHitboxRef.current = { x: x, y: y }; // store base position
                }}
                paused={pausedHenry}
                onFlipChange={(flipped) => setIsRalphFlipped(flipped)} // <-- new
            />



            {/* Ralph Hitbox Debug Box */}
            <div
                style={{
                    position: "absolute",
                    left: `${ralphHitboxRef.current.x + (isRalphFlipped ? 35 : 0)}px`,
                    top: `${ralphHitboxRef.current.y}px`,
                    width: "80px",
                    height: "150px",
                    backgroundColor: "rgba(128, 0, 128, 0.5)",
                    border: "2px solid purple",
                    pointerEvents: "none",
                    zIndex: 300,
                    opacity: 0
                }}
            />



            {/* Player water projectiles */}
            {projectiles.map((p) => {
                const minScale = 0.4;
                const scale = Math.max(minScale, p.y / containerHeight);
                return (
                    <div
                        key={p.id}
                        style={{
                            position: "absolute",
                            left: `${p.x}px`,
                            top: `${p.y}px`,
                            width: `${12 * scale}px`,
                            height: `${12 * scale}px`,
                            borderRadius: "50%",
                            backgroundColor: "aqua",
                            pointerEvents: "none",
                            zIndex: 2,
                        }}
                    />
                );
            })}

            {/* Enemy in-air item (animated via animateThrow) */}
            {itemPos && (
                <img
                    src={
                        itemPos.itemType === "book"
                            ? BookItem
                            : itemPos.itemType === "paper"
                                ? PaperBall
                                : SpikeBall1
                    }
                    alt="ThrownItem"
                    style={{
                        position: "absolute",
                        left: itemPos.x,
                        top: itemPos.y,
                        width: "20px",
                        height: "20px",
                        zIndex: 2,
                        pointerEvents: "none",
                        transform: `translate(-50%, -50%) scale(${itemPos.scale || 1}) rotate(${itemPos.rotation || 0}deg)`,
                    }}
                />
            )}

            {/* If sammy is holding an item but hasn't thrown yet, show a little sprite above his hand */}
            {sammyItem && !itemThrown && (
                <img
                    src={
                        sammyItem === "book"
                            ? BookItem
                            : sammyItem === "paper"
                                ? PaperBall
                                : SpikeBall1
                    }
                    alt="SammyWillThrow"
                    style={{
                        position: "absolute",
                        left: sammyX - 5,
                        top: 116,
                        width: "14px",
                        height: "14px",
                        zIndex: 100,
                        pointerEvents: "none",
                        transform: "translate(-50%, -50%)",
                    }}
                />
            )}

            {/* 💧 Water Meter (right side, vertical) */}
            <div
                style={{
                    position: "absolute",
                    top: "110px",
                    right: "15px",
                    width: "25px",
                    height: "200px",
                    backgroundColor: "rgba(0,0,0,0.4)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "2px solid #4FC3F7",
                    boxShadow: "0 0 6px rgba(0,0,0,0.3)",
                    zIndex: 999,
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        width: "100%",
                        height: `${waterLevel}%`,
                        backgroundColor: isRefilling ? "lightblue" : "#00BFFF",
                        transition: "height 0.1s linear",
                    }}
                />
            </div>

            {/* Sammy NPC - pass holdingItem to allow frame switching in SammyNPC (if it supports it) */}
            <div
                style={{
                    position: "absolute",
                    left: `${sammyX}px`,
                    top: `${sammyY}px`,
                    transform: "translate(-50%, -100%) scale(0.1)",
                    zIndex: 1,
                }}
            >
                <SammyNPC
                    attackMode={_sammyAttackMode && !isKnockedOut}
                    isKnockedOut={isKnockedOut}
                    holdingItem={!!sammyItem} // useful so SammyNPC can switch frames to ballWalk
                    style={{
                        filter: sammyHit ? "brightness(2)" : "none",
                        transition: "filter 0.1s",
                    }}
                />
            </div>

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


            {/* Henry's Life (Top Right) */}
            <div
                className={uiAnim} // only pop-in/out
                style={{
                    position: "absolute",
                    bottom: "-10px",
                    left: "85%",
                    width: "120px",
                    pointerEvents: "none",
                    zIndex: 999,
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
                    Ralph: {henryLives}
                </div>
            </div>

            {/* Sammy HP bar */}
            <div
                style={{
                    position: "absolute",
                    top: "15px",
                    left: "585px",
                    width: "200px",
                    height: "20px",
                    backgroundColor: "rgba(0,0,0,0.3)",
                    borderRadius: "10px",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        width: `${(sammyHP / MAX_HP) * 100}%`,
                        height: "100%",
                        backgroundColor: sammyHP > MAX_HP / 2 ? "lime" : "red",
                        transition: "width 0.2s ease",
                    }}
                />
            </div>

            {/* YOU WIN text */}
            {showWinText && (
                <div
                    className={`you-win-text ${winTextPhase === "pop-in" ? "you-win-pop-in" : "you-win-pop-out"}`}
                    style={{
                        position: "absolute",
                        top: "10%",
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

export default SammyBattleWaterGun;
