
import React, { useEffect, useState } from 'react';
import SchoolOutEntBG from '../assets/SchoolInside1.png';
import TrophyCabinet from '../assets/TrophyCabinet.png';
import Plant from '../assets/Plant.png';
import HenryPlayer from './HenryPlayer';
import AlNPC from './AlNPC';
import RalphNPC from './RalphNPC';
import BrianNPC from './BrianNPC';
import BertNPC from './BertNPC';
import GrahamNPC from './GrahamNPC';
import JoshNPC from './JoshNPC';
import SidNPC from './SidNPC';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';

const SchoolInsideA = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);

    const [showPrompt, setShowPrompt] = useState(false);
    const [wasInTransporter, setWasInTransporter] = useState(false);


    const [alX, setAlX] = useState(110); 
    const [alMovingRight, setAlMovingRight] = useState(true);


    const [ralphX, setRalphX] = useState(640);
    const [ralphMovingRight, setRalphMovingRight] = useState(true);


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
        const interval = setInterval(() => {
            setAlX((prevX) => {
                const minX = 120;
                const maxX = 130;

                if (alMovingRight && prevX >= maxX) {
                    setAlMovingRight(false);
                    return prevX - 1;
                } else if (!alMovingRight && prevX <= minX) {
                    setAlMovingRight(true);
                    return prevX + 1;
                }

                return alMovingRight ? prevX + 1 : prevX - 1;
            });
        }, 100); // Adjust speed (lower = faster)

        return () => clearInterval(interval);
    }, [alMovingRight]);

    useEffect(() => {
        const interval = setInterval(() => {
            setRalphX((prevX) => {
                const minX = 630;
                const maxX = 650;

                if (ralphMovingRight && prevX >= maxX) {
                    setRalphMovingRight(false);
                    return prevX - 1;
                } else if (!ralphMovingRight && prevX <= minX) {
                    setRalphMovingRight(true);
                    return prevX + 1;
                }

                return ralphMovingRight ? prevX + 1 : prevX - 1;
            });
        }, 120); // Adjust speed (lower = faster)

        return () => clearInterval(interval);
    }, [ralphMovingRight]);

    useEffect(() => {
        console.log('previousScene is:', previousScene);

        if (previousScene === 'SchoolOutEnt') {
            setHenryStartPos({ x: 700, y: 250 });
        } else if (previousScene === 'SchoolInsideB') {
            setHenryStartPos({ x: 30, y: 150 });
        } else {
            setHenryStartPos({ x: 30, y: 300 }); // default
        }
    }, [previousScene]);

    useEffect(() => {
        console.log('Entered SchoolInsideA from:', previousScene);
    }, [previousScene]);




    // -----------------------------
    // Collision & Interaction Boxes
    // -----------------------------
    const collisionBounds = [
        {
            points: [
                { x: 500, y: 40 },
                { x: 570, y: 40 },  
                { x: 570, y: 72 },
                { x: 500, y: 72 }   
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 10, y: 50 },  
                { x: 495, y: 50 },  
                { x: 510, y: 85 },
                { x: 500, y: 165 },  
                { x: 98, y: 165 },   
                { x: 98, y: 120 },
                { x: 13, y: 120 },
                { x: -3, y: 134 },
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 574, y: 50 },
                { x: 820, y: 50 },
                { x: 820, y: 165 },
                { x: 568, y: 165 },
                { x: 559, y: 85 },
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 120, y: 140 },  
                { x: 290, y: 140 }, 
                { x: 260, y: 172 }, 
                { x: 120, y: 172 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -10, y: 440 },
                { x: 280, y: 440 },
                { x: 260, y: 460 },
                { x: -20, y: 460 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 134, y: 192 },
                { x: 174, y: 192 },
                { x: 175, y: 210 },
                { x: 134, y: 210 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 355, y: 280 },
                { x: 455, y: 280 },
                { x: 455, y: 315 },
                { x: 355, y: 315 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 615, y: 210 },
                { x: 685, y: 210 },
                { x: 685, y: 235 },
                { x: 615, y: 235 }
            ],
            useOffsets: true
        },

    ];


    const isInsideTransporterA = (pos) => {
        const transporterX = 760;
        const transporterY = 230;
        const transporterWidth = 60;
        const transporterHeight = 35;

        return (
            pos.x >= transporterX &&
            pos.x <= transporterX + transporterWidth &&
            pos.y >= transporterY &&
            pos.y <= transporterY + transporterHeight
        );
    };

    const isInsideTransporterB = (pos) => {
        const transporterX = 40;
        const transporterY = 120;
        const transporterWidth = 35;
        const transporterHeight = 10;

        return (
            pos.x >= transporterX &&
            pos.x <= transporterX + transporterWidth &&
            pos.y >= transporterY &&
            pos.y <= transporterY + transporterHeight
        );
    };


    const handleHenryMove = (pos) => {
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
    };

    const ralphTransform = `translate(-50%, -100%) ${ralphMovingRight ? '' : 'scaleX(-1)'}`;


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
            {/* Henry */}
            {henryStartPos && (
            <HenryPlayer
                initialX={henryStartPos.x}
                initialY={henryStartPos.y}
                containerHeight={450}
                scaleConfig={{
                    baseHeight: 80,
                    minScale: 0.25,
                    maxScale: 3.50,
                    scaleOffsetY: 86
                }}
                collisionBounds={collisionBounds}
                onPositionChange={handleHenryMove}
            />
            )}

            <img
                src={TrophyCabinet}
                alt="Trophy Cabinet"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '403.75px',
                    height: '270px',
                    transform: 'translate(-115%, 5%)',
                    zIndex: 900,
                    pointerEvents: 'none',
                }}
            />

            <img
                src={Plant}
                alt="Plant"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '217.5px',
                    height: '193.75px',
                    transform: 'translate(-25%, 26%)',
                    zIndex: 900,
                    pointerEvents: 'none',
                }}
            />


            <img
                src={Transporter}
                alt="TransporterA"
                style={{
                    position: 'absolute',
                    left: 755,
                    top: 230,
                    width: '60px',
                    height: '35px',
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
                    left: 40,
                    top: 120,
                    width: '35px',
                    height: '10px',
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />


            {/* NPCs */}
            <JoshNPC x={400} y={300} zIndex={Math.floor(275 + (300 / 450) * 39)} style={{ width: '87px', height: '152px' }} shadowStyle={{ width: '90px', height: '27px' }} />

            <GrahamNPC x={650} y={220} zIndex={Math.floor(275 + (220 / 450) * 39)} style={{ width: '46px', height: '99.82px' }} shadowStyle={{ width: '50px', height: '19px' }} />

            <BrianNPC x={150} y={200} zIndex={Math.floor(275 + (200 / 450) * 39)} style={{ width: '29px', height: '89px' }} shadowStyle={{ width: '40px', height: '18px'}} />

            <AlNPC x={alX} y={475} zIndex={Math.floor(275 + (475 / 450) * 39)} style={{ width: '140.25px', height: '264px', transform: 'translate(-50%, -100%) scaleX(-1)' }} shadowStyle={{ width: '90px', height: '60px' }} />

            <RalphNPC x={ralphX} y={555} zIndex={Math.floor(275 + (555 / 450) * 39)} style={{ width: '124.5px', height: '285px', transform: ralphTransform }} shadowStyle={{ width: '91px', height: '29px' }} />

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


        </div>
    );
};

export default SchoolInsideA;
