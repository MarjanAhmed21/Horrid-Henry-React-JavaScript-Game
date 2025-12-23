// Playground.jsx
import React, { useEffect, useState } from 'react';
import PlaygroundBG from '../assets/PlaygroundImp.png';
import ClimbingFrame from '../assets/ClimbingFrame.png';
import ShedTop from '../assets/ShedTop.png';
import HenryPlayer from './HenryPlayer';
import AlNPC from './AlNPC';
import RalphNPC from './RalphNPC';
import BrianNPC from './BrianNPC';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';


const Playground = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);
    const [showPrompt, setShowPrompt] = useState(false);
    const [wasInTransporter, setWasInTransporter] = useState(false);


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
            setHenryStartPos({ x: 690, y: 200 });
        } else {
            setHenryStartPos({ x: 650, y: 300 }); // default
        }
    }, [previousScene]);

    useEffect(() => {
        console.log('Entered Playground from:', previousScene);
    }, [previousScene]);


    // -----------------------------
    // Collision & Interaction Boxes
    // -----------------------------
    const collisionBounds = [
        {
            points: [
                { x: 465, y: 175 },
                { x: 526, y: 175 },
                { x: 526, y: 207 },
                { x: 465, y: 207 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -5, y: 19 },
                { x: 697, y: 19 },
                { x: 700, y: 42 },
                { x: 716, y: 35 },
                { x: 716, y: 130 },
                { x: 690, y: 140 },
                { x: 680, y: 111 },
                { x: -3, y: 111 },
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -5, y: 238 },
                { x: 365, y: 238 },
                { x: 365, y: 310 },
                { x: -5, y: 310 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 51, y: 320 },
                { x: 111, y: 320 },
                { x: 111, y: 342 },
                { x: 51, y: 342 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 615, y: 415 },
                { x: 795, y: 415 },
                { x: 795, y: 460 },
                { x: 615, y: 460 }
            ],
            useOffsets: true
        },

    ];



    const isInsideTransporter = ( pos ) => {
        const transporterBounds = {
            x: 400 + (105 * 3.0), // left position from Playground
            y: 300 - (70 * 4.2),  // top position from Playground
            width: 105,
            height: 70,
        };

        return (
            pos.x >= transporterBounds.x &&
            pos.x <= transporterBounds.x + transporterBounds.width &&
            pos.y >= transporterBounds.y &&
            pos.y <= transporterBounds.y + transporterBounds.height
        );
    };


    const handleHenryMove = (pos) => {
        const inside = isInsideTransporter(pos);

        if (inside && !wasInTransporter) {
            setShowPrompt('SchoolOutEnt');
            setWasInTransporter(true);
        } else if (!inside && wasInTransporter) {
            setWasInTransporter(false);
        }
    };



    return (
        <div
            style={{
                width: '800px',
                height: '450px',
                position: 'relative',
                margin: 'auto',
                backgroundImage: `url(${PlaygroundBG})`,
                backgroundSize: 'cover',
                overflow: 'hidden',
            }}
        >
            {/* Henry */}
            {henryStartPos && (
            <HenryPlayer
                initialX={henryStartPos.x}
                initialY={henryStartPos.y}
                collisionBounds={collisionBounds}
                scaleConfig={{
                    baseHeight: 80,
                    minScale: 0.5,
                    maxScale: 3.1,
                }}
                debug={true}
                onPositionChange={handleHenryMove}
            />
            )}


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

            <img
                src={Transporter}
                alt="Transporter"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '105px',
                    height: '70px',
                    transform: 'translate(300%, -420%)',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />


            {/* NPCs */}
            <AlNPC x={500} y={190} zIndex={Math.floor(275 + (190 / 450) * 39)} style={{ width: '85px', height: '160px' }} shadowStyle={{ width: '70px', height: '27px' }} />
            <RalphNPC x={80} y={330} zIndex={Math.floor(275 + (330 / 450) * 39)} style={{ width: '83px', height: '190px' }} shadowStyle={{ width: '91px', height: '29px' }} />
            <BrianNPC x={650} y={450} zIndex={Math.floor(275 + (450 / 450) * 39)} style={{ width: '80px', height: '250px' }} shadowStyle={{ width: '91px', height: '29px' }} />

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
                                onSceneChange?.(showPrompt, 'Playground'); // change to target scene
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

export default Playground;
