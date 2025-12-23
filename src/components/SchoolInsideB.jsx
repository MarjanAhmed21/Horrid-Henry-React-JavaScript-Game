
import React, { useEffect, useState } from 'react';
import SchoolOutEntBG from '../assets/SchoolInside2.png';
import TrophyCabinet from '../assets/TrophyCabinet.png';
import Plant from '../assets/Plant.png';
import HenryPlayer from './HenryPlayer';
import ClothedCartObj from './ClothedCart';
import PaperBall from './PaperBall';
import Reticle from './Reticle';
import BattleaxeNPC from './BattleaxeNPC';
import GordonNPC from './GordonNPC';
import TedNPC from './TedNPC';
import SamNPC from './SamNPC';
import JackNPC from './JackNPC';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';
import PaperBallImage from '../assets/PaperBall.png';
import '../App.css';

const SchoolInsideB = ({ onSceneChange, previousScene }) => {
    // -----------------------------
    // Henry State
    // -----------------------------
    const [henryStartPos, setHenryStartPos] = useState(null);
    const [currentHenryPos, setCurrentHenryPos] = useState({ x: 0, y: 0 });
    const [henryHiding, setHenryHiding] = useState(false);
    const [henryAiming, setHenryAiming] = useState(false);

    // -----------------------------
    // PaperBall State
    // -----------------------------
    const [paperBallCollected, setPaperBallCollected] = useState(false);
    const [paperBallPos] = useState({ x: 460, y: 210 });
    const [ballInFlight, setBallInFlight] = useState(false);
    const [target, setTarget] = useState(null);
    const [floorPaperBallGone, setFloorPaperBallGone] = useState(false);


    // -----------------------------
    // Reticle State
    // -----------------------------
    const [reticlePos, setReticlePos] = useState(null);
    const [reticleFrozen, setReticleFrozen] = useState(false);

    // -----------------------------
    // Battleaxe State
    // -----------------------------
    const [battleaxePos, setBattleaxePos] = useState({ x: 420, y: 200 });
    const [battleaxeDir, setBattleaxeDir] = useState('back');
    const [battleaxeTarget, setBattleaxeTarget] = useState(null);
    const [battleaxeMovingDown, setBattleaxeMovingDown] = useState(false);
    const [showQuestionMark, setShowQuestionMark] = useState(false);
    const [showBattleaxeSurprise, setShowBattleaxeSurprise] = useState(false);
    const [hasBeenCaught, setHasBeenCaught] = useState(false);
    const [showOwPopup, setShowOwPopup] = useState(false);
    const [showRubbishText, setShowRubbishText] = useState(false);
    const [battleaxeShrink, setBattleaxeShrink] = useState(1); 
    const [battleaxeGone, setBattleaxeGone] = useState(false);



    // -----------------------------
    // Battleaxe Scaling
    // -----------------------------
    const getBattleaxeScale = (y) => {
        const baseY = 200;   // her starting Y position
        const minScale = 1;  // scale at baseY (normal size)
        const maxScale = 4;  // scale at bottom
        const bottomY = 500; // <-- now matches targetY

        if (y <= baseY) return minScale;
        if (y >= bottomY) return maxScale;

        // Linear interpolation
        const progress = (y - baseY) / (bottomY - baseY);
        return minScale + progress * (maxScale - minScale);
    };




    // -----------------------------
    // Scene / Prompt State
    // -----------------------------
    const [showPrompt, setShowPrompt] = useState(null);
    const [isScenePromptOpen, setIsScenePromptOpen] = useState(false);
    const [caughtPrompt, setCaughtPrompt] = useState(false);
    const [wasInTransporter, setWasInTransporter] = useState(false);
    const [showWarning, setShowWarning] = useState(false);






    // -----------------------------
    // Battleaxe Back/Front Loop
    // -----------------------------
    useEffect(() => {
        // Don’t run loop while reacting to a thrown ball
        if (ballInFlight || battleaxeTarget || showRubbishText) return;

        if (battleaxePos.y >= 500) return;

        if (ballInFlight) return;
        if (battleaxeMovingDown) return; // don’t flip while she’s walking down

        let backTimer, huhTimer;

        const startBackMode = () => {
            if (henryAiming) {
                setBattleaxeDir('back');
                return;
            }
            setBattleaxeDir('back');
            huhTimer = setTimeout(() => setShowQuestionMark(true), 2000);
            backTimer = setTimeout(() => {
                setShowQuestionMark(false);
                setBattleaxeDir('front');
                if (!henryHiding && !isScenePromptOpen) setCaughtPrompt(true);
                startFrontMode();
            }, 3500);
        };

        const startFrontMode = () => {
            if (henryAiming) {
                if (!isScenePromptOpen) setCaughtPrompt(true);
                return;
            }
            backTimer = setTimeout(() => startBackMode(), 3000);
        };

        if (battleaxeDir === 'back') startBackMode();
        else startFrontMode();

        return () => {
            clearTimeout(backTimer);
            clearTimeout(huhTimer);
        };
    }, [battleaxeDir, ballInFlight, henryHiding, henryAiming, isScenePromptOpen, battleaxeMovingDown, battleaxePos]);

    useEffect(() => {
        if (battleaxeDir === 'front' && !henryHiding && !hasBeenCaught && !isScenePromptOpen) {
            setCaughtPrompt(true);
            setHasBeenCaught(true);
        }
        if (battleaxeDir === 'back') setHasBeenCaught(false);
    }, [battleaxeDir, henryHiding, hasBeenCaught, isScenePromptOpen]);

    // -----------------------------
    // Battleaxe Movement to PaperBall
    // -----------------------------
    useEffect(() => {
        if (!battleaxeTarget) return;
        let startTime;
        const duration = 2000;
        const startX = battleaxePos.x;
        const startY = battleaxePos.y;
        const endX = battleaxeTarget.x;
        const endY = battleaxeTarget.y;

        const animate = (time) => {
            if (!startTime) startTime = time;
            const progress = Math.min((time - startTime) / duration, 1);

            setBattleaxePos({ x: startX + (endX - startX) * progress, y: startY + (endY - startY) * progress });
            setBattleaxeDir('up');

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Arrived at target
                if (endX !== 50 || endY !== 10) {
                    // ✅ Reached the paperball
                    setBattleaxeDir("back");
                    setShowRubbishText(true);

                    setTimeout(() => {
                        setShowRubbishText(false);

                        // ✅ Start shrinking while moving to bin
                        let shrinkStart;
                        const shrinkDuration = 2000; // ms, same as her walk animation
                        const startScale = 1;        // starting scale
                        const endScale = 0.65;       // final smaller size

                        const shrinkAnim = (time) => {
                            if (!shrinkStart) shrinkStart = time;
                            const progress = Math.min((time - shrinkStart) / shrinkDuration, 1);
                            const newScale = startScale + (endScale - startScale) * progress;

                            setBattleaxeShrink(newScale);

                            if (progress < 1) {
                                requestAnimationFrame(shrinkAnim);
                            }
                        };
                        requestAnimationFrame(shrinkAnim);

                        // ✅ Now head towards bin
                        setBattleaxeTarget({ x: 400, y: 174 });
                    }, 4000);
                } else {

                    setBattleaxeDir("back");
                }



                setBattleaxeTarget(null);
                if (endX === 400 && endY === 174) {
                    // ✅ She reached the bin — remove everything
                    setBattleaxeGone(true);
                }


                setPaperBallCollected(false);
                setBallInFlight(false);
                setReticleFrozen(false);
                setTarget(null);
            }
        };

        requestAnimationFrame(animate);
    }, [battleaxeTarget]);


    // -----------------------------
    // Battleaxe moves down AFTER OW!! disappears
    // -----------------------------
    useEffect(() => {
        if (!battleaxeMovingDown) return;

        let animId;
        const targetY = 500;
        const speed = 1.5;

        const move = () => {
            setBattleaxeDir("down"); // use down frames
            setBattleaxePos(prev => {
                if (prev.y >= targetY) {
                    cancelAnimationFrame(animId);
                    setBattleaxeDir("back"); // freeze in back idle
                    setBattleaxeMovingDown(false);
                    setCaughtPrompt(true);   // show caught prompt
                    return { ...prev, y: targetY };
                }
                return { ...prev, y: prev.y + speed };
            });

            animId = requestAnimationFrame(move);
        };

        animId = requestAnimationFrame(move);
        return () => cancelAnimationFrame(animId);
    }, [battleaxeMovingDown]);




    // -----------------------------
    // Battleaxe Scale (used in render)
    // -----------------------------
    const battleaxeScale = getBattleaxeScale(battleaxePos.y) * battleaxeShrink; // automatically updates as battleaxePos.y changes




    useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
        @keyframes pulseOpacity {
            0% { opacity: 0.1; }
            50% { opacity: 1.0; }
            100% { opacity: 0.1; }
        }
    `;
        document.head.appendChild(style);
    }, []);

   

    useEffect(() => {
        console.log('previousScene is:', previousScene);

        if (previousScene === 'SchoolInsideA') {
            setHenryStartPos({ x: 700, y: 500 });
        } else if (previousScene === 'SchoolInsideC') {
            setHenryStartPos({ x: 30, y: 350 });
        } else {
            setHenryStartPos({ x: 700, y: 500 }); // default
        }
    }, [previousScene]);

    useEffect(() => {
        console.log('Entered SchoolInsideA from:', previousScene);
    }, [previousScene]);


    useEffect(() => {
        if (henryAiming) {
            // Here you can enable aiming mechanics, e.g., mouse target, throw, etc.
            console.log("Ready to throw the PaperBall!");
        }


    }, [henryAiming]);


    // -----------------------------
    // Collision & Interaction Boxes
    // -----------------------------
    const collisionBounds = [
        {
            points: [
                { x: -20, y: 225 },
                { x: 305, y: 145 },
                { x: 500, y: 145 },
                { x: 820, y: 225 },
                { x: 820, y: 290 },
                { x: 500, y: 179 },
                { x: 500, y: 173 },
                { x: 300, y: 173 },
                { x: 300, y: 179 },
                { x: 0, y: 284 },
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 180, y: 240 },
                { x: 330, y: 240 },
                { x: 330, y: 270 },
                { x: 180, y: 270 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 300, y: 150 },
                { x: 355, y: 150 },
                { x: 340, y: 179 },
                { x: 290, y: 179 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 480, y: 300 },
                { x: 740, y: 300 },
                { x: 720, y: 375 },
                { x: 515, y: 375 }
            ],
            useOffsets: true
        },

    ];

    const DEBUG_BOXES = [
        { x: 560, y: 360, width: 145, height: 35 },
        { x: 200, y: 250, width: 85, height: 25 }
    ];

    const ThrowBall_BOX = [
        { x: 301.75, y: 65, width: 195.5, height: 104 }
    ];

    // -----------------------------
    // Helpers: Transporters
    // -----------------------------
    const isInsideTransporterA = pos => pos.x >= 350 && pos.x <= 450 && pos.y >= 430 && pos.y <= 480;
    const isInsideTransporterB = pos => pos.x >= 383 && pos.x <= 418 && pos.y >= 170 && pos.y <= 180;
    const isInPaperBallThrowZone = pos => pos.x >= 560 && pos.x <= 705 && pos.y >= 360 && pos.y <= 395;


    // -----------------------------
    // Warning Trigger
    // -----------------------------
    const triggerWarning = () => {
        setShowWarning(true);
        setTimeout(() => setShowWarning(false), 2000);
    };


    const handleHenryMove = (pos) => {
        setCurrentHenryPos(pos);

        const insideA = isInsideTransporterA(pos);
        const insideB = isInsideTransporterB(pos);

        if (insideA && !wasInTransporter) {
            setShowPrompt('SchoolInsideA');
            setIsScenePromptOpen(true);
            setWasInTransporter(true);
        } else if (insideB && !wasInTransporter) {
            setShowPrompt('SchoolInsideA');
            setIsScenePromptOpen(true);
            setWasInTransporter(true);
        } else if (!insideA && !insideB && wasInTransporter) {
            setWasInTransporter(false);
        }

        // Hiding check
        const inDebugBox = DEBUG_BOXES.some(box =>
            pos.x >= box.x &&
            pos.x <= box.x + box.width &&
            pos.y >= box.y &&
            pos.y <= box.y + box.height
        );

        setHenryHiding(inDebugBox);

        // --- PaperBall collection check ---
        if (!paperBallCollected) {
            const pbSize = { width: 30, height: 30 }; 
            if (
                pos.x >= paperBallPos.x &&
                pos.x <= paperBallPos.x + pbSize.width &&
                pos.y >= paperBallPos.y &&
                pos.y <= paperBallPos.y + pbSize.height
            ) {
                setPaperBallCollected(true);
            }
        }

    };



    const showDebug = true;



    // -----------------------------
    // Main Render
    // -----------------------------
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
            onClick={(e) => {
                if (!henryAiming || !reticlePos) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const clickY = e.clientY - rect.top;
                const clickedPurple = ThrowBall_BOX.some(box =>
                    clickX >= box.x && clickX <= box.x + box.width &&
                    clickY >= box.y && clickY <= box.y + box.height
                );

                if (clickedPurple) {
                    setTarget(reticlePos);
                    setReticleFrozen(true);
                }
            }}
        >
            {/* Henry */}
            {henryStartPos && (
                <HenryPlayer
                    initialX={henryStartPos.x}
                    initialY={henryStartPos.y}
                    containerHeight={450}
                    scaleConfig={{
                        baseHeight: 80,
                        minScale: 0.01,
                        maxScale: 6,
                        scaleOffsetY: 120
                    }}
                    collisionBounds={collisionBounds}
                    onPositionChange={handleHenryMove}
                    isHiding={henryHiding}
                    isAiming={henryAiming}


                />
            )}


            {showDebug && DEBUG_BOXES.map((box, index) => (
                <div
                    key={index}
                    style={{
                        position: 'absolute',
                        left: `${box.x}px`,
                        top: `${box.y}px`,
                        width: `${box.width}px`,
                        height: `${box.height}px`,
                        backgroundColor: 'rgba(0, 0, 255, 0.5)',
                        border: '2px solid blue',
                        zIndex: 999,
                        pointerEvents: 'none'
                    }}
                />
            ))}

            {showDebug &&
                ThrowBall_BOX.map((box, i) => (
                    <div
                        key={`purple-${i}`}
                        style={{
                            position: "absolute",
                            left: box.x,
                            top: box.y,
                            width: box.width,
                            height: box.height,
                            background: "rgba(128,0,128,0.3)", // purple
                            border: "1px solid purple",
                        }}
                    />
                ))}
           
            {/* Transporters */}
            <img
                src={Transporter}
                alt="TransporterA"
                style={{
                    position: 'absolute',
                    left: 350,
                    top: 430,
                    width: '100px',
                    height: '50px',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />

            <img
                src={Transporter}
                alt="TransporterB"
                style={{
                    position: 'absolute',
                    left: 383,
                    top: 170,
                    width: '35px',
                    height: '10px',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />



           
            {/* PaperBall */}
            {!floorPaperBallGone && !paperBallCollected && (
                <>
                    {/* Drop shadow */}
                    <div
                        style={{
                            position: "absolute",
                            left: paperBallPos.x,
                            top: paperBallPos.y + 8,
                            backgroundColor: "rgba(0, 0, 0, 0.2)",
                            borderRadius: "50%",
                            transform: "translate(-48%, -65%)",
                            pointerEvents: "none",
                            width: "25px",     
                            height: "10px",  
                        }}
                    />

                    {/* PaperBall */}
                    <PaperBall x={paperBallPos.x} y={paperBallPos.y} />
                </>
            )}

            {paperBallCollected && (henryAiming || ballInFlight) && (
                // Thrown PaperBall
                <PaperBall
                    x={currentHenryPos.x - 33}
                    y={currentHenryPos.y - 188}
                    size={35}
                    target={target}
                    onThrowComplete={(finalPos) => {
                        // ✅ Always hide UI when ball is thrown
                        setHenryAiming(false);

                        // Clear any existing texts
                        setShowBattleaxeSurprise(false);
                        setShowQuestionMark(false);

                        // Check if hit Battleaxe
                        const hit =
                            finalPos.x >= battleaxePos.x - 30 &&
                            finalPos.x <= battleaxePos.x + 30 &&
                            finalPos.y >= battleaxePos.y - 30 &&
                            finalPos.y <= battleaxePos.y + 30;

                        if (hit) {
                            // ✅ Ball hit Battleaxe
                            setShowOwPopup(true);
                            setBallInFlight(false);
                            setTimeout(() => {
                                setShowOwPopup(false);
                                setBattleaxeMovingDown(true);
                            }, 1000);
                        } else {
                            // ✅ Ball missed → Battleaxe goes to collect it
                            setShowBattleaxeSurprise(true);
                            setBallInFlight(true);
                            setTimeout(() => {
                                setShowBattleaxeSurprise(false);
                                setBattleaxeTarget(finalPos);
                                setFloorPaperBallGone(true); // ✅ remove floor ball permanently
                            }, 2000);
                        }
                    }}
                    style={{ zIndex: 295 }}
                />
            )}


            {/* Reticle when aiming */}
            {henryAiming && (
                <Reticle
                    centerX={400}
                    centerY={119}
                    radiusX={80}   // wider oval
                    radiusY={35}   // flatter height
                    speed={0.065}
                    size={30}
                    zIndex={299}
                    frozen={reticleFrozen}
                    onMove={(pos) => setReticlePos(pos)} //saves the last position the reticle is on
                />
            )}



            {/* PaperBall Inventory UI */}
            {paperBallCollected && (
                <div
                    onClick={() => {
                        if (ballInFlight) return;

                        if (isInPaperBallThrowZone(currentHenryPos)) {
                            if (henryAiming) {
                                // Already aiming → go back to hiding
                                setHenryAiming(false);
                                console.log("Henry goes back to hiding.");
                            } else {
                                // Not aiming yet → go into aiming mode
                                setHenryAiming(true);
                                triggerWarning();
                                console.log("Henry is now in aiming mode!");
                            }
                        } else {
                            console.log("Henry is not in the throw zone.");
                        }
                    }}
                    style={{
                        position: 'absolute',
                        bottom: '5px',
                        left: '5px',
                        width: '60px',
                        height: '60px',
                        backgroundColor: henryAiming ? "rgba(202, 225, 169)" : "rgba(142, 190, 72)",
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '5px',
                        zIndex: 1000,
                        animation: henryAiming ? 'pulseGlow 1s infinite ease-in-out' : 'none', // conditional glow
                        transition: 'background-color 0.3s ease', // smooth transition when toggling
                     }}
                >
                    <img
                        src={PaperBallImage}
                        alt="PaperBall"
                        style={{ width: '40px', height: '40px' }}
                    />
                </div>
            )}





            <ClothedCartObj x={625} y={360} zIndex={Math.floor(275 + (350 / 450) * 39)} style={{ width: '220px', height: '170px' }} shadowStyle={{ width: '245px', height: '115px' }} image= "ClothCart2" />

            <GordonNPC x={310} y={258} zIndex={Math.floor(275 + (258 / 450) * 39)} style={{ width: '41px', height: '134px' }} shadowStyle={{ width: '40px', height: '18px' }} />

            <TedNPC x={275} y={252} zIndex={Math.floor(275 + (252 / 450) * 39)} style={{ width: '35px', height: '123px' }} shadowStyle={{ width: '40px', height: '18px' }} />

            <SamNPC x={205} y={258} zIndex={Math.floor(275 + (258 / 450) * 39)} style={{ width: '37px', height: '131px' }} shadowStyle={{ width: '40px', height: '18px' }} />

            <JackNPC x={237} y={252} zIndex={Math.floor(275 + (252 / 450) * 39)} style={{ width: '38px', height: '124px' }} shadowStyle={{ width: '40px', height: '17px'}} />

            {!battleaxeGone && (
                <>
                    {/* Battleaxe NPC */}
                    <BattleaxeNPC
                        x={battleaxePos.x}
                        y={battleaxePos.y}
                        zIndex={Math.floor(275 + (battleaxePos.y / 450) * 39)}
                        style={{ width: `${34 * battleaxeScale}px`, height: `${121 * battleaxeScale}px` }}
                        shadowStyle={{ width: `${41 * battleaxeScale}px`, height: `${17 * battleaxeScale}px` }}
                        direction={battleaxeDir}
                    />

                    {/* Battleaxe Surprise */}
                    {showBattleaxeSurprise && (
                        <div
                            style={{
                                position: "absolute",
                                left: battleaxePos.x, // small offset so it's centered above her
                                top: battleaxePos.y - 150, // above her head
                                padding: "4px 5px",
                                backgroundColor: "rgba(142, 190, 72, 0.7)",
                                borderRadius: "12px",
                                fontSize: "25px",
                                fontFamily: "ITCKRIST, sans-serif",
                                color: "#d11b1b",
                                fontWeight: "bold",
                                textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                                zIndex: 999,
                                pointerEvents: "none",
                                transform: "scale(0)",
                                transformOrigin: "bottom center",
                                animation: "popIn 0.2s forwards",
                            }}
                        >
                            What's this??
                        </div>
                    )}

                    {/* Battleaxe picks up the paper ball */}
                    {showRubbishText && (
                        <div
                            style={{
                                position: "absolute",
                                left: battleaxePos.x,
                                top: battleaxePos.y - 150,
                                padding: "4px 5px",
                                backgroundColor: "rgba(142, 190, 72, 0.7)",
                                borderRadius: "10px",
                                fontSize: "20px",
                                fontFamily: "ITCKRIST, sans-serif",
                                color: "#d11b1b",
                                fontWeight: "bold",
                                textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                                zIndex: 999,
                                pointerEvents: "none",
                                transform: "scale(0)",
                                transformOrigin: "bottom center",
                                animation: "popIn 0.2s forwards",
                            }}
                        >
                            Rubbish! This is going in the bin at once!
                        </div>
                    )}

                    {/* QuestionMark */}
                    {showQuestionMark && (
                        <div
                            style={{
                                position: "absolute",
                                left: battleaxePos.x,
                                top: battleaxePos.y - 150,
                                padding: "4px 5px",            // space around the text
                                backgroundColor: "rgba(142, 190, 72, 0.7)", // #8EBE48 with transparency
                                borderRadius: "12px",           // rounded corners
                                fontSize: "25px",
                                fontFamily: "ITCKRIST, sans-serif",
                                color: "#d11b1b",
                                fontWeight: "bold",
                                textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                                zIndex: 999,
                                pointerEvents: "none",
                                transform: "scale(0)",
                                transformOrigin: "bottom center",
                                animation: "popIn 0.2s forwards",
                            }}
                        >
                            Huh??
                        </div>
                    )}

                    {/* Battleaxe hit by ball */}
                    {showOwPopup && (
                        <div
                            style={{
                                position: "absolute",
                                left: battleaxePos.x,
                                top: battleaxePos.y - 150,
                                padding: "4px 5px",
                                backgroundColor: "rgba(142, 190, 72, 0.7)",
                                borderRadius: "12px",
                                fontSize: "25px",
                                fontFamily: "ITCKRIST, sans-serif",
                                color: "#d11b1b",
                                fontWeight: "bold",
                                textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                                zIndex: 999,
                                pointerEvents: "none",
                                transform: "scale(0)",
                                transformOrigin: "bottom center",
                                animation: "popIn 0.2s forwards",
                            }}
                        >
                            OW!!
                        </div>
                    )}
                </>
            )}


            {/* Collision Debug */}
            {/* 
            <svg
                style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: '800px',
                    height: '450px',
                    pointerEvents: 'none', // so it doesn't block clicks
                    zIndex: 2000
                }}
            >
                {collisionBounds.map((bound, i) => {
                    const pointsStr = bound.points.map(p => `${p.x},${p.y}`).join(' ');
                    return (
                        <polygon
                            key={i}
                            points={pointsStr}
                            fill="rgba(255,0,0,0.2)" // semi-transparent fill
                            stroke="red"
                            strokeWidth={2}
                        />
                    );
                })}
            </svg>
            */}


            {/* Scene transition prompt */}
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
                    <p style={{ fontSize: '30px', marginBottom: '20px', fontFamily: "ITCKRIST, sans-serif", color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", }}>
                        Leave this area?
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                onSceneChange?.(showPrompt, 'SchoolInsideA'); // change to target scene
                                setShowPrompt(null); // hide prompt
                            }}
                            style={{
                                marginRight: '20px',
                                padding: '5px 20px',
                                fontSize: '30px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Yes
                        </button>
                        <button
                            onClick={() => setShowPrompt(null)}
                            style={{
                                padding: '5px 20px',
                                fontSize: '30px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            No
                        </button>
                    </div>
                </div>
            )}


            {/* Caught prompt */}
            {caughtPrompt && (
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
                    <p style={{ width: "90%", fontSize: '30px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", marginBottom: '2px', fontFamily: "ITCKRIST, sans-serif"}}>
                        You have been CAUGHT! Try again!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                onSceneChange?.('SchoolInsideA', 'SchoolInsideB'); // reload this scene
                                setCaughtPrompt(false);
                            }}
                            style={{
                                marginRight: '20px',
                                padding: '10px 10px',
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
                                onSceneChange?.('SchoolInsideA', 'SchoolInsideB'); // reload this scene
                                setCaughtPrompt(false);
                            }}
                            style={{
                                padding: '10px 20px',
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


            {showWarning && (
                <div
                    style={{
                        position: "absolute",
                        left: "400px", // align with your debug box X
                        top: "400px",  // debug box Y (360) + height (35) + small gap
                        padding: "4px 10px",            // space around the text
                        backgroundColor: "rgba(142, 190, 72, 0.7)", // #8EBE48 with transparency
                        borderRadius: "12px",           // rounded corners
                        fontSize: "22px",
                        fontFamily: "ITCKRIST, sans-serif",
                        color: "#d11b1b",
                        fontWeight: "bold",
                        textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                        zIndex: 999,
                        pointerEvents: "none",
                        animation: "popIn 0.2s forwards, fadeOut 0.5s 1.5s forwards",
                    }}
                >
                    Do NOT hit Miss Battle-axe!
                </div>
            )}


        </div>
    );
};

export default SchoolInsideB;
