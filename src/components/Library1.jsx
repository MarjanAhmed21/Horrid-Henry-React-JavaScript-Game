import React, { useEffect, useState } from 'react';
import Library1Img from '../assets/Library1.png';
import Library1WithItems from '../assets/Library1WithItems.png';
import TableWithComputer1 from '../assets/TableWithComputer1.png';
import TableWithComputer2 from '../assets/TableWithComputer2.png';
import TableRightBlue from '../assets/TableRightBlue3.5.png';
import Chair from '../assets/Chair.png';
import Plant from '../assets/Plant.png';
import ClothedCartObj from './ClothedCart';
import HenryPlayer from './HenryPlayer';
import ClaireNPC from './ClaireNPC';
import BrianNPC from './BrianNPC';
import GurinderNPC from './GurinderNPC';
import AndrewNPC from './AndrewNPC';
import JackNPC from './JackNPC';
import SamNPC from './SamNPC';
import LovelyNPC from './LovelyNPC';
import MinigameActivator from '../assets/MinigameActivator.png';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';
import '../App.css';

const Library1 = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);
    const [henryY, setHenryY] = useState(0);
    const [henryHiding, setHenryHiding] = useState(false);

    const [showPrompt, setShowPrompt] = useState(false);
    const [wasInTransporter, setWasInTransporter] = useState(false);

    const [showMinigamePrompt, setShowMinigamePrompt] = useState(false);
    const [wasInMinigame, setWasInMinigame] = useState(false);


    const [lovelyPos, setLovelyPos] = useState({ x: 530, y: 415 });
    const [lovelyFacing, setLovelyFacing] = useState("front");


    const [caughtPrompt, setCaughtPrompt] = useState(false);
    const [showQuestionMark, setShowQuestionMark] = useState(false);
    const [caughtLock, setCaughtLock] = useState(false);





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

        if (previousScene === 'SchoolOutEnt') {
            setHenryStartPos({ x: 750, y: 220 });
        } else if (previousScene === 'LibraryStartup') {
            setHenryStartPos({ x: 30, y: 220 });
        } else {
            setHenryStartPos({ x: 30, y: 220 }); // default
        }
    }, [previousScene]);

    useEffect(() => {
        console.log('Entered SchoolInsideA from:', previousScene);
    }, [previousScene]);


    useEffect(() => {
        if (showMinigamePrompt) return;
        let t1, t2, t3;

        const runCycle = () => {
            // Front: 4–6s
            const frontTime = 4000 + Math.random() * 2000;

            t1 = setTimeout(() => {
                setLovelyFacing("alerted");
                setShowQuestionMark(true);

                // Bubble: 2s
                t2 = setTimeout(() => {
                    setShowQuestionMark(false);
                    setLovelyFacing("back");

                    // Back: 3–5s
                    const backTime = 3000 + Math.random() * 2000;

                    t3 = setTimeout(() => {
                        setLovelyFacing("front");
                        runCycle();
                    }, backTime);
                }, 2000);
            }, frontTime);
        };

        runCycle();

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        };
    }, [showMinigamePrompt]);


    // -----------------------------
    // Collision & Interaction Boxes
    // -----------------------------
    const collisionBounds = [
        {
            points: [
                { x: -10, y: 50 },
                { x: 810, y: 50 },
                { x: 810, y: 162 },
                { x: -20, y: 162 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -10, y: 100 },
                { x: 18, y: 100 },
                { x: 18, y: 187 },
                { x: -10, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 100, y: 100 },
                { x: 155, y: 100 },
                { x: 155, y: 187 },
                { x: 100, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 237, y: 100 },
                { x: 291, y: 100 },
                { x: 291, y: 187 },
                { x: 237, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 375, y: 100 },
                { x: 427, y: 100 },
                { x: 427, y: 187 },
                { x: 375, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 510, y: 100 },
                { x: 564, y: 100 },
                { x: 564, y: 187 },
                { x: 510, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 645, y: 100 },
                { x: 700, y: 100 },
                { x: 700, y: 187 },
                { x: 645, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 782, y: 100 },
                { x: 810, y: 100 },
                { x: 810, y: 187 },
                { x: 782, y: 187 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -10, y: 415 },
                { x: 820, y: 415 },
                { x: 820, y: 600 },
                { x: 10, y: 600 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 145, y: 250 },
                { x: 250, y: 250 },
                { x: 250, y: 275 },
                { x: 150, y: 275 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 325, y: 210 },
                { x: 430, y: 210 },
                { x: 430, y: 225 },
                { x: 325, y: 225 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 545, y: 250 },
                { x: 680, y: 250 },
                { x: 760, y: 275 },
                { x: 590, y: 275 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 515, y: 265 },
                { x: 740, y: 265 },
                { x: 755, y: 295 },
                { x: 540, y: 295 }
            ],
            useOffsets: true
        },

    ];


    const isInsideTransporterA = (pos) => {
        const transporterX = -20;
        const transporterY = 240;
        const transporterWidth = 52.5;
        const transporterHeight = 15;

        return (
            pos.x >= transporterX &&
            pos.x <= transporterX + transporterWidth &&
            pos.y >= transporterY &&
            pos.y <= transporterY + transporterHeight
        );
    };

    const isInsideTransporterB = (pos) => {
        const transporterX = 770;
        const transporterY = 240;
        const transporterWidth = 52.5;
        const transporterHeight = 15;

        return (
            pos.x >= transporterX &&
            pos.x <= transporterX + transporterWidth &&
            pos.y >= transporterY &&
            pos.y <= transporterY + transporterHeight
        );
    };


    useEffect(() => {
        if (
            showMinigamePrompt // 🔒 HARD BLOCK
        ) {
            return;
        }
        if (
            lovelyFacing === "back" &&
            !henryHiding &&
            !caughtLock
        ) {
            setCaughtLock(true);
            setCaughtPrompt(true);
        }

        // Unlock ONLY when Lovely turns away again
        if (lovelyFacing !== "back") {
            setCaughtLock(false);
        }
    }, [lovelyFacing, henryHiding, caughtLock, showMinigamePrompt]);


    const MINIGAME_BOUNDS = [
        { x: 172, y: 160, width: 45, height: 10 },
        { x: 717, y: 160, width: 45, height: 10 },
    ];



    const HIDING_BOUNDS = [
        { x: 150, y: 220, width: 85, height: 30 },   // behind cart
        { x: 330, y: 200, width: 85, height: 15 },  // behind students
        { x: 580, y: 240, width: 155, height: 25 },  // behind table
    ];


    const handleHenryMove = (pos) => {
        setHenryY(pos.y);

        const insideA = isInsideTransporterA(pos);
        const insideB = isInsideTransporterB(pos);

        if (insideA && !wasInTransporter) {
            setShowPrompt('SchoolOutEnt');
            setWasInTransporter(true);
        } else if (insideB && !wasInTransporter) {
            setShowPrompt('SchoolInsideB');
            setWasInTransporter(true);
        } else if (!insideA && !insideB && wasInTransporter) {
            setWasInTransporter(false);
        }

        // --- Hiding check ---
        const isHidingNow = HIDING_BOUNDS.some(box =>
            pos.x >= box.x &&
            pos.x <= box.x + box.width &&
            pos.y >= box.y &&
            pos.y <= box.y + box.height
        );

        // --- Minigame check ---
        const insideMinigame = MINIGAME_BOUNDS.some(box =>
            pos.x >= box.x &&
            pos.x <= box.x + box.width &&
            pos.y >= box.y &&
            pos.y <= box.y + box.height
        );

        if (insideMinigame && !wasInMinigame) {
            setShowMinigamePrompt(true);
            setWasInMinigame(true);
        } else if (!insideMinigame && wasInMinigame) {
            setWasInMinigame(false);
        }


        setHenryHiding(isHidingNow);
    };


    const TABLE_Y = 265;
    const tableZIndex =
        henryY > TABLE_Y
            ? 260   // Henry in front
            : 700;  // Table in front




    return (
        <div
            style={{
                width: '800px',
                height: '450px',
                position: 'relative',
                margin: 'auto',
                backgroundImage: `url(${Library1Img})`,
                backgroundSize: 'cover',
                overflow: 'hidden',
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
                        minScale: 0.05,
                        maxScale: 3.50,
                        scaleOffsetY: 86
                    }}
                    collisionBounds={collisionBounds}
                    onPositionChange={handleHenryMove}
                    isHiding={henryHiding}
                />
            )}

            <ClothedCartObj
                x={200}
                y={270}
                zIndex={Math.floor(275 + (260 / 450) * 39)}
                style={{ width: 220 * 0.5, height: 170 * 0.5 }}
                shadowStyle={{ width: 245 * 0.5, height: 115 * 0.5 }}
                image = "ClothCart2Red" 
            />



            <LovelyNPC
                x={lovelyPos.x}
                y={lovelyPos.y}
                zIndex={800}
                facing={lovelyFacing}
                scale={0.225}
            />

            <BrianNPC x={395} y={220} zIndex={Math.floor(275 + (210 / 450) * 39)} style={{ width: 29 * 0.975, height: 89 * 0.975, transform: 'translate(-50%, -100%) scaleX(-1)', }} shadowStyle={{ width: 40 * 0.975, height: 18 * 0.975, transform: 'translate(-50%, -75%) scaleX(-1)', }} />
            <ClaireNPC x={420} y={215} zIndex={Math.floor(275 + (210 / 450) * 39)} style={{ width: 45 * 0.85, height: 106 * 0.85 }} shadowStyle={{ width: 45 * 0.85, height: 20 * 0.85 }} />
            <GurinderNPC x={365} y={220} zIndex={Math.floor(275 + (210 / 450) * 39)} style={{ width: 35 * 0.75, height: 113 * 0.75 }} shadowStyle={{ width: '45px', height: '20px' }} />
            <AndrewNPC x={340} y={215} zIndex={Math.floor(275 + (215 / 450) * 39)} style={{ width: 36 * 0.78, height: 106 * 0.78 }} shadowStyle={{ width: '30px', height: '12px' }} />
            <JackNPC x={600} y={167} zIndex={Math.floor(275 + (164 / 450) * 39)} style={{ width: 27 * 0.62, height: 91 * 0.62 }} shadowStyle={{ width: '30px', height: '12px' }} />
            <SamNPC x={60} y={170} zIndex={Math.floor(275 + (186 / 450) * 39)} style={{ width: 29 * 0.5, height: 102 * 0.5 }} shadowStyle={{ width: '20px', height: '10px' }} />


            {/*
            { HIDING_BOUNDS.map((box, index) => (
                <div
                    key={index}
                    style={{
                        position: 'absolute',
                        left: box.x,
                        top: box.y,
                        width: box.width,
                        height: box.height,
                        backgroundColor: 'rgba(0, 0, 255, 0.4)',
                        border: '2px solid blue',
                        zIndex: 999,
                        pointerEvents: 'none',
                    }}
                />
            ))}
            */}

            

            {/* QuestionMark */}
            {showQuestionMark && (
                <div
                    style={{
                        position: "absolute",
                        left: lovelyPos.x,
                        top: lovelyPos.y - 270,
                        padding: "4px 5px",            // space around the text
                        backgroundColor: "rgba(142, 190, 72, 0.9)", // #8EBE48 with transparency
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


            <img
                src={TableWithComputer1}
                alt="TableWithComputer1"
                style={{
                    position: 'absolute',
                    left: 123,
                    top: 280,
                    width: 643 / 2.5,
                    height: 470 / 2.5,
                    zIndex: 900,
                    pointerEvents: 'none',
                }}
            />


            <img
                src={TableWithComputer1}
                alt="TableWithComputer1 Flipped"
                style={{
                    position: 'absolute',
                    left: 423,
                    top: 280,
                    width: 643 / 2.5,
                    height: 470 / 2.5,
                    zIndex: 900,
                    transform: 'scaleX(-1)',
                    pointerEvents: 'none',
                }}
            />

            <img
                src={TableRightBlue}
                alt="Table Right Blue"
                style={{
                    position: 'absolute',
                    left: 570,
                    top: 200,
                    width: 435 / 2.5,
                    height: 176 / 2.5,
                    zIndex: tableZIndex,
                    pointerEvents: 'none',
                }}
            />


            <img
                src={Chair}
                alt="Chair 0.5"
                style={{
                    position: 'absolute',
                    left: 530,
                    top: 210,
                    width: 259 / 4,
                    height: 330 / 4,
                    zIndex: tableZIndex,
                    transform: 'scaleX(-1)',
                    pointerEvents: 'none',
                }}
            />

            <img
                src={Chair}
                alt="Chair 1"
                style={{
                    position: 'absolute',
                    left: 610,
                    top: 210,
                    width: 259 / 4,
                    height: 330 / 4,
                    zIndex: tableZIndex,
                    pointerEvents: 'none',
                }}
            />

            <img
                src={Chair}
                alt="Chair 2"
                style={{
                    position: 'absolute',
                    left: 675,
                    top: 210,
                    width: 259 / 4,
                    height: 330 / 4,
                    zIndex: tableZIndex,
                    pointerEvents: 'none',
                }}
            />



            <img
                src={TableWithComputer2}
                alt="TableWithComputer2"
                style={{
                    position: 'absolute',
                    left: -202,
                    top: 280,
                    width: 820 / 2.5,
                    height: 475 / 2.5,
                    zIndex: 900,
                    pointerEvents: 'none',
                }}
            />

            <img
                src={TableWithComputer2}
                alt="TableWithComputer2 2"
                style={{
                    position: 'absolute',
                    left: 677,
                    top: 280,
                    width: 820 / 2.5,
                    height: 475 / 2.5,
                    zIndex: 900,
                    transform: 'scaleX(-1)',
                    pointerEvents: 'none',
                }}
            />

            <img
                src={Transporter}
                alt="TransporterA"
                style={{
                    position: 'absolute',
                    left: -20,
                    top: 240,
                    width: '52.5px',
                    height: '15px',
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
                    left: 770,
                    top: 240,
                    width: '52.5px',
                    height: '15px',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />

            <img
                src={MinigameActivator}
                alt="LibrarySortMinigame"
                style={{
                    position: 'absolute',
                    left: 172,
                    top: 160,
                    width: '45px',
                    height: '10px',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />

            <img
                src={MinigameActivator}
                alt="MinigameActivator2"
                style={{
                    position: 'absolute',
                    left: 717,
                    top: 160,
                    width: '45px',
                    height: '10px',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />


            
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


            {showMinigamePrompt && (
                <div
                    id="minigameSplash"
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
                    <p
                        style={{
                            fontSize: '30px',
                            marginBottom: '20px',
                            fontFamily: "ITCKRIST, sans-serif",
                            color: "#321547",
                            textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                        }}
                    >
                        Play the minigame?
                    </p>

                    <div>
                        <button
                            onClick={() => {
                                setShowMinigamePrompt(false);
                                onSceneChange?.('LibrarySortMinigame', 'Library1');
                            }}
                            style={{
                                marginRight: '20px',
                                padding: '5px 20px',
                                fontSize: '30px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Yes
                        </button>

                        <button
                            onClick={() => {
                                document.getElementById('minigameSplash').className = 'pop-out';
                                setTimeout(() => setShowMinigamePrompt(false), 300);
                            }}
                            style={{
                                padding: '5px 20px',
                                fontSize: '30px',
                                borderRadius: '8px',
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
                    <p style={{ width: "90%", fontSize: '30px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", marginBottom: '2px', fontFamily: "ITCKRIST, sans-serif" }}>
                        You have been CAUGHT! Try again!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                setCaughtPrompt(false);
                                onSceneChange?.('LibraryStartup', 'SchoolInsideB');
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
                                setCaughtPrompt(false);
                                onSceneChange?.('SchoolInsideA', 'SchoolInsideB');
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


        </div>
    );
};

export default Library1;
