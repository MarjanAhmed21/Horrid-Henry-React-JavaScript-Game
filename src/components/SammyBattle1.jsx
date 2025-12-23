import React, { useEffect, useState, useRef } from 'react';
import SchoolOutEntBG from '../assets/AssemblyHall.png';
import AssemblyHallStage from '../assets/AssemblyHallStage.png';
import HenryPlayer from './HenryPlayer';
import SammyNPC from './SammyNPC';
import AlNPC from './AlNPC';
import RalphNPC from './RalphNPC';
import BookItem from '../assets/BookItem.png';
import PaperBall from '../assets/PaperBall.png';
import SpikeBall1 from '../assets/SpikeBall1.png';
import Icon_Al from '../assets/Icon_Al.png';
import Icon_Ralph from '../assets/Icon_Ralph.png';
import SplashScreen from '../assets/SplashScreen.png';

const SammyBattle1 = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);
    const [showPrompt, setShowPrompt] = useState(false);
    const [losePrompt, setLosePrompt] = useState(false);
    const [winPrompt, setWinPrompt] = useState(false);
    const [winPromptAnim, setWinPromptAnim] = useState('pop-in');
    const [uiAnim, setUiAnim] = useState('pop-in');
    const [pausedSammy, setPausedSammy] = useState(false);
    const [pausedHenry, setPausedHenry] = useState(false);



    const [henryLives, changeHenryLives] = useState(5); // Henry's life
    const [sammyLives, changeSammyLives] = useState(1); // Sammy's life
    const [henryPulse, setHenryPulse] = useState(false);
    const [sammyPulse, setSammyPulse] = useState(false);
    const [timeLeft, setTimeLeft] = useState(150); // 2 minutes in seconds
    const [groundItems, setGroundItems] = useState([]); // items that have landed
    const [collectedItems, setCollectedItems] = useState([]); // items Henry picked up


    const [henryAttackMode, setHenryAttackMode] = useState(false);
    const [cyanRectX, setCyanRectX] = useState(400);
    const [_sammyDirection, setSammyDirection] = useState(1);

    const [henryScale, setHenryScale] = useState(1);
    const [henryDebugPos, setHenryDebugPos] = useState({ x: 0, y: 0 });


    const [henryLastItemType, setHenryLastItemType] = useState(null);

    const thrownByRef = useRef(null);


    const [sammyX, setSammyX] = useState(400);
    const [sammyAttackMode, setSammyAttackMode] = useState(false);
    const [sammyItem, setSammyItem] = useState(null);
    const [itemPos, setItemPos] = useState(null);
    const [itemThrown, setItemThrown] = useState(false);
    const itemHitHenryRef = useRef(false);
    const [henryLastPos, setHenryLastPos] = useState({ x: 0, y: 0 });

    const sammyXRef = useRef(sammyX);
    const sammyItemRef = useRef(sammyItem);
    const henryLastPosRef = useRef(henryLastPos);


    const [showNPCs, setShowNPCs] = useState(false);
    const [alY, setAlY] = useState(700); // start offscreen
    const [ralphY, setRalphY] = useState(700); // start offscreen


    const [cutsceneVisible, setCutsceneVisible] = useState(false);
    const [cutsceneIndex, setCutsceneIndex] = useState(0);


    // -------------------------
    // Add pulse animation style
    // -------------------------
    useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes pulseOpacity {
                0% { opacity: 0.1; }
                50% { opacity: 1; }
                100% { opacity: 0.1; }
            }
        `;
        document.head.appendChild(style);
    }, []);

    // -------------------------
    // Set Henry's start position
    // -------------------------
    useEffect(() => {
        if (previousScene === 'SchoolOutEnt') setHenryStartPos({ x: 700, y: 250 });
        else if (previousScene === 'SchoolInsideB') setHenryStartPos({ x: 30, y: 150 });
        else setHenryStartPos({ x: 120, y: 300 });
    }, [previousScene]);

    // -------------------------
    // Sammy patrols left/right
    // -------------------------
    const sammyPosRef = useRef(400);
    const sammyDirRef = useRef(1);

    useEffect(() => {
        if (pausedSammy) return;
        const speed = 0.75;
        const distance = 140;
        let anim;

        const moveSammy = () => {
            sammyPosRef.current += sammyDirRef.current * speed;

            if (
                sammyPosRef.current > 400 + distance ||
                sammyPosRef.current < 400 - distance
            ) {
                sammyDirRef.current *= -1;
            }

            setSammyX(sammyPosRef.current);
            setSammyDirection(sammyDirRef.current);

            if (henryAttackMode) {
                setCyanRectX(prev => prev - (sammyDirRef.current * speed));
            }

            if (!pausedSammy) anim = requestAnimationFrame(moveSammy);

        };

        anim = requestAnimationFrame(moveSammy);
        return () => cancelAnimationFrame(anim);
    }, [pausedSammy, sammyLives, henryAttackMode]); // ✅ runs only once



    // Compute Henry's scale from his Y position
    const getHenryScale = (henryY) => {
        const minScale = 0.01;
        const maxScale = 5;
        const scaleOffsetY = 235;
        const containerHeight = 450;

        let t = (henryY - scaleOffsetY) / (containerHeight - scaleOffsetY);
        t = Math.max(0, Math.min(1, t));
        return minScale + t * (maxScale - minScale);
    };

    // -------------------------
    // Throw item in an arc
    // -------------------------
    const animateThrow = (
        startX, startY, endX, endY, duration = 1500, thrower = 'sammy', onLand = null, followSammy = false
    ) => {
        let startTime;
        const peakHeight = -80;
        const rotations = 3;

        let startScale, endScale;
        if (thrower === 'sammy') {
            startScale = 0.5;
            endScale = getHenryScale(endY) * 0.4;
        } else {
            const henryScale = getHenryScale(startY);
            startScale = henryScale * 2.5;
            endScale = 0.6;
        }

        setItemPos({ x: startX, y: startY, scale: startScale, rotation: 0 });
        thrownByRef.current = thrower;
        itemHitHenryRef.current = false;

        const animate = (time) => {
            if (!startTime) startTime = time;
            const t = Math.min((time - startTime) / duration, 1);

            // 👇 if followSammy = true, endX/endY update dynamically
            const dynamicEndX = followSammy ? sammyXRef.current : endX;
            const dynamicEndY = followSammy ? 255 : endY;

            const x = startX + (dynamicEndX - startX) * t;
            const y = startY + (dynamicEndY - startY) * t + peakHeight * Math.sin(Math.PI * t);
            const scale = startScale + (endScale - startScale) * t;
            const rotation = 360 * rotations * t;

            setItemPos({ x, y, scale, rotation });

            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                // landed
                setItemPos({ x: dynamicEndX, y: dynamicEndY, scale: endScale, rotation: 0 });

                if (thrower === 'sammy') {
                    if (!itemHitHenryRef.current) {
                        const currentHenry = henryLastPosRef.current;
                        const dx = currentHenry.x - dynamicEndX;
                        const dy = currentHenry.y - dynamicEndY;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        if (distance < 50) {
                            changeHenryLives(prev => Math.max(prev - 1, 0));
                            setHenryPulse(true);
                            setTimeout(() => setHenryPulse(false), 400);
                        }
                        itemHitHenryRef.current = true;
                    }

                    setTimeout(() => {
                        setSammyItem(null);
                        setItemPos(null);
                        setItemThrown(false);
                        setGroundItems(prev => [
                            ...prev,
                            {
                                id: Date.now(),
                                type: sammyItemRef.current,
                                x: dynamicEndX,
                                y: dynamicEndY,
                                inAir: false,
                                scale: getHenryScale(dynamicEndY) * 0.4
                            }
                        ]);
                    }, 500);
                } else if (thrower === 'henry') {
                    if (typeof onLand === 'function') {
                        onLand(dynamicEndX, dynamicEndY);
                    }

                    setTimeout(() => {
                        setItemPos(null);
                    }, 500);
                }
            }
        };

        requestAnimationFrame(animate);
    };


    // -------------------------
    // Player LOSES
    // -------------------------
    useEffect(() => {
        if (henryLives <= 0) {
            setPausedHenry(true);
            setLosePrompt(true);
        }
    }, [henryLives]);

    // -------------------------
    // Sammy LOSES
    // -------------------------
    useEffect(() => {
        if (sammyLives <= 0) {
            setPausedSammy(true); 
            setPausedHenry(false); 
            setWinPrompt(true);
            setSammyAttackMode(false);
            setItemThrown(false);      
            setSammyItem(null); 
        }
    }, [sammyLives]);

    // -------------------------
    // Sammy attack logic
    // -------------------------
    useEffect(() => {
        if (pausedSammy) return;
        let timeoutId;

        const toggleAttack = () => {
            if (pausedSammy) return;
            setSammyAttackMode(prev => {
                const nextMode = !prev;

                if (nextMode) {
                    const possibleItems = ['book', 'paper', 'spikeball1'];
                    const randomItem = possibleItems[Math.floor(Math.random() * possibleItems.length)];
                    
                    setSammyItem(randomItem);
                    setItemThrown(false);
                } else {
                    if (sammyItemRef.current) {
                        setItemThrown(true);
                        const startX = sammyXRef.current - 17;
                        const startY = 230;
                        const endX = henryLastPosRef.current.x;
                        const endY = henryLastPosRef.current.y;

                        animateThrow(startX, startY, endX, endY, 1500, 'sammy');
                    }
                }

                return nextMode;
            });

            const nextDelay = Math.random() * 5000 + 2000;
            timeoutId = setTimeout(toggleAttack, nextDelay);
        };

        const firstDelay = Math.random() * 5000 + 2000;
        timeoutId = setTimeout(toggleAttack, firstDelay);

        return () => clearTimeout(timeoutId);
    }, [pausedSammy]);




    // -------------------------
    // Henry Attacks lmao
    // -------------------------
    useEffect(() => {
        if (pausedHenry || !henryAttackMode) return;

        let direction = 1;
        const baseSpeed = 2.1;
        const leftLimit = 210;
        const rightLimit = 560;

        let animId;

        const moveBar = () => {
            // --- Compute speed multiplier based on Sammy's lives ---
            let speedMultiplier = 1;
            if (sammyLives <= 4) speedMultiplier *= 1.25;
            if (sammyLives <= 3) speedMultiplier *= 1.25;
            if (sammyLives <= 2) speedMultiplier *= 1.25;
            if (sammyLives <= 1) speedMultiplier *= 1.25;
            const speed = baseSpeed * speedMultiplier;

            setCyanRectX(prev => {
                let next = prev + direction * speed;
                if (next > rightLimit || next < leftLimit) {
                    direction *= -1;
                    next = Math.max(Math.min(next, rightLimit), leftLimit);
                }
                return next;
            });

            animId = requestAnimationFrame(moveBar);
        };

        animId = requestAnimationFrame(moveBar);
        return () => cancelAnimationFrame(animId);
    }, [pausedHenry, henryAttackMode, sammyLives]);



    // -------------------------
    // Timer
    // -------------------------
    useEffect(() => {
        if (pausedHenry || pausedHenry || timeLeft <= 0 || sammyLives <= 0) return; // stop when timer reaches 0

        const timer = setInterval(() => {
            setTimeLeft(prev => Math.max(prev - 1, 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [pausedHenry, pausedSammy, timeLeft, sammyLives]);

    // Format timer for display
    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };



    // -------------------------
    // Keep refs updated
    // -------------------------
    useEffect(() => { sammyXRef.current = sammyX; }, [sammyX]);
    useEffect(() => { sammyItemRef.current = sammyItem; }, [sammyItem]);
    useEffect(() => { henryLastPosRef.current = henryLastPos; }, [henryLastPos]);

    // -------------------------
    // Collision & Transporter
    // -------------------------
    const collisionBounds = [
        {
            points: [
                { x: -20, y: 330 },
                { x: 65, y: 280 },
                { x: 732, y: 280 },
                { x: 820, y: 330 },
                { x: 820, y: 300 },
                { x: 720, y: 230 },
                { x: 90, y: 230 },
                { x: -5, y: 300 },
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 190, y: 250 },
                { x: 610, y: 250 },
                { x: 650, y: 295 },
                { x: 150, y: 295 }
            ],
            useOffsets: true
        },
    ];

    

    const handleHenryMove = (pos) => {
        if (pausedHenry) return;

        setHenryLastPos(pos);

        // Compute Henry's current scale
        const scale = getHenryScale(pos.y);
        setHenryScale(scale);

        // Compute top-middle of Henry sprite for debug box
        // Assuming Henry's base width and height = 80x80 for simplicity
        const debugX = pos.x; // center horizontally
        const debugY = pos.y - 70 * scale * 0.5; // above Henry's head (half of visual height)
        setHenryDebugPos({ x: debugX, y: debugY });


        // Check for collision with ground items
        setGroundItems(prevItems => {
            const remaining = [];
            let pickedUp = false;

            prevItems.forEach(item => {
                const dx = pos.x - item.x;
                const dy = pos.y - item.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (!pickedUp && distance < 30 && !item.inAir) {
                    // Henry collects item (only once per frame)
                    setCollectedItems([item]); // keep only the most recent one
                    pickedUp = true;
                } else {
                    remaining.push(item);
                }
            });

            return remaining;
        });


    };

    const alDoneRef = useRef(false);
    const ralphDoneRef = useRef(false);

    useEffect(() => {
        if (!showNPCs) return;

        const targetAlY = 450;
        const targetRalphY = 450;
        const speed = 2;

        const animateNPCs = () => {
            setAlY(prev => {
                const next = Math.max(prev - speed, targetAlY);
                if (next === targetAlY) alDoneRef.current = true;
                return next;
            });

            setRalphY(prev => {
                const next = Math.max(prev - speed, targetRalphY);
                if (next === targetRalphY) ralphDoneRef.current = true;
                return next;
            });

            if (!alDoneRef.current || !ralphDoneRef.current) {
                requestAnimationFrame(animateNPCs);
            } else {
                setCutsceneVisible(true); // ✅ now reliably triggers
            }
        };

        requestAnimationFrame(animateNPCs);
    }, [showNPCs]);



    const cutsceneTexts = [
        "Woah Henry! Great job! He didn't stand a chance!",
        "Wait, he's getting up? Ugh is he stupid or what??",
        "Henry, let me finish him! I'll drench him with my Double Drencher 3000!",
        "You'll get yourself wet! I'll finish him with my footballs!"
    ];

    const cutsceneIcons = [
        Icon_Al,      // dialogue 0
        Icon_Ralph,   // dialogue 1
        Icon_Ralph,      // dialogue 2
        Icon_Al,   // dialogue 3
    ];



    // -------------------------
    // Render
    // -------------------------
    return (
        <div
            style={{
                width: '800px',
                height: '450px',
                position: 'relative',
                margin: 'auto',
                backgroundImage: `url(${SchoolOutEntBG})`,
                backgroundSize: 'cover',
                overflow: 'hidden',
            }}
        >
            {henryStartPos && (
                <HenryPlayer
                    initialX={henryStartPos.x}
                    initialY={henryStartPos.y}
                    containerHeight={450}
                    scaleConfig={{
                        baseHeight: 80,
                        minScale: 0.01,
                        maxScale: 5,
                        scaleOffsetY: 235
                    }}
                    collisionBounds={collisionBounds}
                    onPositionChange={handleHenryMove}
                    paused={pausedHenry}
                />
            )}


            {/* Green debug box for item spawn */}
            <div
                style={{
                    position: 'absolute',
                    left: henryDebugPos.x,
                    top: henryDebugPos.y,
                    width: 10, // base size
                    height: 10,
                    backgroundColor: 'limegreen',
                    zIndex: 150,
                    pointerEvents: 'none',
                    transform: `translate(-50%, -50%) scale(${henryScale})`,
                    opacity: 0
                }}
            />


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


            {/* Life Counters */}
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
                    Henry: {henryLives}
                </div>
            </div>


            {/* Sammy's Life (Bottom Right) */}
            <div
                className={uiAnim} // only pop-in/out
                style={{
                    position: "absolute",
                    bottom: "355px",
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
            

            <img
                src={AssemblyHallStage}
                alt="AssemblyHallStage"
                style={{
                    position: 'absolute',
                    left: 168.4,
                    top: 28,
                    width: '464px',
                    height: '262px',
                    zIndex: 10,
                    pointerEvents: 'none',
                }}
            />
            

            {/* Sammy on stage */}
            <div
                style={{
                    transform: 'scale(0.045)',
                    transformOrigin: 'center bottom',
                    position: 'absolute',
                    left: sammyX,
                    top: 255,
                    zIndex: 20,
                    pointerEvents: 'none',
                    animation: sammyPulse
                        ? `pulseFullRed 2s ease-in-out`
                        : 'none', // run the animation only when sammyPulse is true
                    filter: 'none', // default filter when not pulsing
                }}
            >
                <SammyNPC x={0} y={0} zIndex={20} shadowStyle={{ width: '25px', height: '8px' }} attackMode={sammyAttackMode} isKnockedOut={sammyLives <= 0 } />
            </div>


            {/* Sammy item */}
            {sammyItem && !itemThrown && (
                <img
                    src={
                        sammyItem === 'book'
                            ? BookItem
                            : sammyItem === 'paper'
                                ? PaperBall
                                : SpikeBall1
                    }
                    alt="SammyItem"
                    style={{
                        position: 'absolute',
                        left: sammyX - 17,
                        top: 225,
                        width: '11px',
                        height: '11px',
                        zIndex: 100,
                        pointerEvents: 'none',
                    }}
                />
            )}

            {/* Item in air (from either Henry or Sammy) */}
            {itemPos && (
                <img
                    src={
                        thrownByRef.current === 'henry'
                            ? (
                                henryLastItemType === 'book'
                                    ? BookItem
                                    : henryLastItemType === 'paper'
                                        ? PaperBall
                                        : SpikeBall1
                            )
                            : (
                                sammyItem === 'book'
                                    ? BookItem
                                    : sammyItem === 'paper'
                                        ? PaperBall
                                        : SpikeBall1
                            )
                    }
                    alt="ThrownItem"
                    style={{
                        position: 'absolute',
                        left: itemPos.x,
                        top: itemPos.y,
                        width: '20px',
                        height: '20px',
                        zIndex: 120,
                        pointerEvents: 'none',
                        transform: `translate(-50%, -50%) scale(${itemPos.scale || 1}) rotate(${itemPos.rotation || 0}deg)`,
                    }}
                />
            )}

            {/* Ground items */}
            {groundItems.map(item => (
                <img
                    key={item.id}
                    src={
                        item.type === 'book'
                            ? BookItem
                            : item.type === 'paper'
                                ? PaperBall
                                : SpikeBall1
                    }
                    alt="GroundItem"
                    style={{
                        position: 'absolute',
                        left: item.x,
                        top: item.y,
                        transform: `translate(-50%, -50%) scale(${item.scale || 1})`,
                        width: '20px',
                        height: '20px',
                        zIndex: 5,
                        pointerEvents: 'none',
                    }}
                />
            ))}

            {/* Collected Items (Bottom Left) */}
            {collectedItems.length > 0 && (
                <div
                    onClick={() => setHenryAttackMode(prev => !prev)} // toggle attack mode
                    style={{
                        position: "absolute",
                        bottom: "15px",
                        left: "20px",
                        width: "80px",
                        height: "60px",
                        backgroundColor: henryAttackMode
                            ? "rgba(202, 225, 169, 0.95)"
                            : "rgba(142, 190, 72, 0.9)",
                        borderRadius: "12px",
                        padding: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "2px 2px 6px rgba(0,0,0,0.2)",
                        cursor: "pointer",
                        zIndex: 999,
                        animation: henryAttackMode ? "pulseGlow 1s infinite ease-in-out" : "none",
                        transition: "background-color 0.3s ease",
                    }}
                >
                    <img
                        src={
                            collectedItems[0].type === 'book'
                                ? BookItem
                                : collectedItems[0].type === 'paper'
                                    ? PaperBall
                                    : SpikeBall1
                        }
                        alt="CollectedItem"
                        style={{
                            width: "26px",
                            height: "26px",
                            filter: "drop-shadow(1px 1px 2px rgba(0,0,0,0.4))",
                        }}
                    />
                </div>
            )}


            {henryAttackMode && (
                <div
                    style={{
                        position: 'absolute',
                        top: 205,
                        left: cyanRectX,
                        width: sammyLives >= 9 ? '90px' :
                            sammyLives === 9 ? '70px' :
                                sammyLives === 8 ? '50px' :
                                    sammyLives === 7 ? '30px' :
                                        sammyLives === 6 ? '10px' : '5px', // dynamic width
                        height: '50px',
                        backgroundColor: 'rgba(0, 255, 255, 0.35)',
                        borderRadius: '8px',
                        zIndex: 200,
                        transform: 'translate(-50%, 0)',
                        pointerEvents: 'none',
                    }}
                />
            )}




            {/* Debug clickable box over stage */}
            <div
                style={{
                    position: 'absolute',
                    left: 211, // match stage image
                    top: 85,
                    width: '373px', // stage width
                    height: '167px', // stage height
                    zIndex: 50,
                    cursor: 'pointer',
                }}
                onClick={() => {
                    if (!henryAttackMode || collectedItems.length === 0) return;

                    const targetX = cyanRectX;
                    const targetY = 255;
                    const itemType = collectedItems[0]?.type;
                    setHenryLastItemType(itemType);

                    const sammyCenter = sammyXRef.current + 25;
                    const isOverlapping = Math.abs(targetX - sammyCenter) < 45; // overlap threshold

                    animateThrow(
                        henryDebugPos.x,
                        henryDebugPos.y,
                        targetX,
                        targetY,
                        1000,
                        'henry',
                        (landX) => {
                            const currentSammyCenter = sammyXRef.current + 25;
                            if (Math.abs(landX - currentSammyCenter) < 30) {
                                changeSammyLives(prev => Math.max(prev - 1, 0));
                                setSammyPulse(true);
                                setTimeout(() => setSammyPulse(false), 400);
                            }
                        },
                        isOverlapping // 👈 true = follow Sammy in real-time
                    );

                    setHenryAttackMode(false);
                    setCollectedItems([]);
                }}

            />

            {cutsceneVisible && (
                <div
                    className="pop-in"
                    style={{
                        position: 'absolute',
                        bottom: '-50px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '560px',
                        height: '100px',
                        backgroundColor: 'rgba(142, 190, 72, 0.9)',
                        borderRadius: '16px',
                        padding: '16px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontFamily: 'ITCKRIST, sans-serif',
                        color: '#d11b1b',
                        fontSize: '20px',
                        boxShadow: '2px 2px 6px rgba(0,0,0,0.2)',
                        zIndex: 9999,
                    }}
                >
                    {/* Left arrow placeholder */}
                    <div style={{ width: '40px', textAlign: 'center' }}>
                        {cutsceneIndex > 0 && (
                            <button
                                onClick={() => setCutsceneIndex(prev => Math.max(prev - 1, 0))}
                                style={{
                                    fontSize: '30px',
                                    background: 'none',
                                    border: 'none',
                                    color: '#d11b1b',
                                    cursor: 'pointer',
                                    marginLeft: '-30px',
                                    outline: 'none',
                                    boxShadow: 'none',

                                }}
                            >
                                ◀
                            </button>
                        )}
                    </div>

                    {/* Icon + Text container */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            flex: 1,
                            justifyContent: 'space-between',
                            margin: '0 20px',
                        }}
                    >
                        {/* Character Icon */}
                        <img
                            src={cutsceneIcons[cutsceneIndex]}
                            alt="Character Icon"
                            style={{
                                width: '100px',
                                height: '100px',
                                objectFit: 'contain',
                                marginLeft: '-25px',
                            }}
                        />

                        {/* Text */}
                        <div style={{ flex: 1, textAlign: 'right', margin: '0 0px', textShadow: "2px 2px 4px rgba(0,0,0,0.15)", }}>
                            {cutsceneTexts[cutsceneIndex]}
                        </div>
                    </div>

                    {/* Right arrow placeholder */}
                    <div style={{ width: '40px', textAlign: 'center' }}>
                        {cutsceneIndex < cutsceneTexts.length - 1 && (
                            <button
                                onClick={() =>
                                    setCutsceneIndex(prev => Math.min(prev + 1, cutsceneTexts.length - 1))
                                }
                                style={{
                                    fontSize: '30px',
                                    background: 'none',
                                    border: 'none',
                                    color: '#d11b1b',
                                    cursor: 'pointer',
                                    marginLeft: '-30px',
                                    outline: 'none',
                                    boxShadow: 'none',
                                }}
                            >
                                ▶
                            </button>
                        )}
                    </div>

                    {/* Okay button for last text */}
                    {cutsceneIndex === cutsceneTexts.length - 1 && (
                        <div style={{ position: 'absolute', bottom: '47.5px', right: '10px', }}>
                            <button
                                onClick={() => 
                                    onSceneChange?.('SammyBattle2Startup', 'SammyBattle1')
                                }
                                style={{
                                    padding: '5px 0px',
                                    fontSize: '15px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    border: '1px solid #d11b1b',
                                    color: '#d11b1b',
                                    width: '60px',
                                    height: '40px',
                                    outline: 'none',
                                    boxShadow: 'none',
                                }}
                            >
                                Okay!
                            </button>
                        </div>
                    )}

                </div>
            )}




            {showNPCs && (
                <>
                    <div
                        style={{
                            position: 'absolute',
                            left: 650,
                            top: alY,
                            zIndex: 320,
                            transform: 'scale(0.35)', // 1.5x bigger
                            transformOrigin: 'center bottom' // scale from feet
                        }}
                    >
                        <AlNPC />
                    </div>

                    <div
                        style={{
                            position: 'absolute',
                            left: 20,
                            top: ralphY,
                            zIndex: 320,
                            transform: 'scale(0.25)', // 1.5x bigger
                            transformOrigin: 'center bottom' // scale from feet
                        }}
                    >
                        <RalphNPC />
                    </div>
                </>
            )}





            {showPrompt && (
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
                        paddingTop: '30px',
                        padding: '20px',
                        boxSizing: 'border-box',
                        textAlign: 'center',
                        transform: 'translate(-50%, -50%)',
                    }}
                >
                    <p style={{ fontSize: '30px', color: '#000', marginBottom: '20px' }}>
                        Leave this area?
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                onSceneChange?.(showPrompt, 'SammyBattle1');
                                setShowPrompt(null);
                            }}
                            style={{ marginRight: '20px', padding: '10px 20px', fontSize: '16px' }}
                        >
                            Yes
                        </button>
                        <button
                            onClick={() => setShowPrompt(null)}
                            style={{ padding: '10px 20px', fontSize: '16px' }}
                        >
                            No
                        </button>
                    </div>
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
                                setPausedHenry(false);
                                setPausedSammy(false);
                                onSceneChange?.('SammyBattleStartup', 'SammyBattle1'); // reload this scene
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
                                onSceneChange?.('SchoolInsideA', 'SammyBattle1'); // reload this scene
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

            {/* Win prompt */}
            {winPrompt && (
                <div
                    className={winPromptAnim}
                    onAnimationEnd={() => {
                        if (winPromptAnim === 'pop-out') {
                            setWinPrompt(false); // unmount after pop-out finishes
                            setShowNPCs(true);   // show NPCs
                            setWinPromptAnim('pop-in'); // reset for next time
                        }
                    }}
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
                    <p style={{
                        fontSize: '25.7px',
                        color: "#321547",
                        textShadow: "2px 2px 4px rgba(0,0,0,0.4)",
                        marginBottom: '10px',
                        fontFamily: "ITCKRIST, sans-serif",
                        maxWidth: '345px',
                        lineHeight: '1.65',
                    }}>
                        WELL DONE! You have defeated that Slimy Sammy!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                setWinPromptAnim('pop-out');
                                setUiAnim('pop-out');
                            }} // trigger fade-out
                            style={{
                                marginRight: '20px',
                                padding: '5px 9px',
                                fontSize: '23px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default SammyBattle1;


