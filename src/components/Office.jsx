
import React, { useEffect, useState } from 'react';
import SchoolOutEntBG from '../assets/Office.png';
import Plant2 from '../assets/Plant2.png';
import Plant3 from '../assets/Plant3.png';
import OfficeTable from '../assets/OfficeTable.png';
import HenryPlayer from './HenryPlayer';
import RalphNPC from './RalphNPC';
import BrianNPC from './BrianNPC';
import BertNPC from './BertNPC';
import GrahamNPC from './GrahamNPC';
import JoshNPC from './JoshNPC';
import SidNPC from './SidNPC';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';

const Office = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);

    const [showPrompt, setShowPrompt] = useState(false);
    const [wasInTransporter, setWasInTransporter] = useState(false);
    const [henryY, setHenryY] = useState(0);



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
            setHenryStartPos({ x: 700, y: 250 });
        } else if (previousScene === 'SchoolInsideB') {
            setHenryStartPos({ x: 30, y: 150 });
        } else {
            setHenryStartPos({ x: 120, y: 300 }); // default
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
                { x: -20, y: 370 },
                { x: 90, y: 260 },
                { x: 705, y: 260 },
                { x: 815, y: 370 },
                { x: 820, y: 300 },
                { x: 720, y: 230 },
                { x: 90, y: 230 },
                { x: -5, y: 300 },
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 50, y: 260 },
                { x: 130, y: 260 },
                { x: 100, y: 295 },
                { x: 30, y: 295 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -5, y: 445 },
                { x: 60, y: 445 },
                { x: 40, y: 470 },
                { x: -10, y: 470 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 660, y: 260 },
                { x: 760, y: 260 },
                { x: 790, y: 295 },
                { x: 695, y: 295 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 321, y: 290 },
                { x: 480, y: 290 },
                { x: 500, y: 320 },
                { x: 470, y: 320 },
                { x: 480, y: 345 },
                { x: 321, y: 345 },
                { x: 331, y: 320 },
                { x: 301, y: 320 }
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 730, y: 350 },
                { x: 810, y: 350 },
                { x: 820, y: 390 },
                { x: 760, y: 390 }
            ],
            useOffsets: true
        },

    ];


    // Define transporter box once
    const transporter = {
        x: 365,
        y: 430,
        width: 70,
        height: 35
    };

    // Use it for collision logic
    const isInsideTransporterA = (pos) =>
        pos.x >= transporter.x &&
        pos.x <= transporter.x + transporter.width &&
        pos.y >= transporter.y &&
        pos.y <= transporter.y + transporter.height;

    const handleHenryMove = (pos) => {
        setHenryY(pos.y);
        const insideA = isInsideTransporterA(pos);

        if (insideA && !wasInTransporter) {
            setShowPrompt('SchoolOutEnt');
            setWasInTransporter(true);
        } else if (!insideA && wasInTransporter) {
            setWasInTransporter(false);
        }
    };


    const tables = [
        {
            src: OfficeTable,
            x: 357.5,
            y: 182,
            width: 172,
            height: 120,
            customZIndex: (henryY) =>
                henryY < 295 ? 850 : 300 // behind if Henry is above the bottom edge, in front if below
        }
    ];


    const decorObjects = [
        {
            src: Plant2,
            x: 745,
            y: 255,
            width: 99.5,
            height: 127.5,
            customZIndex: (henryY) => (henryY < 300 ? 850 : 306),
     },
    ];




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
                        maxScale: 3,
                        scaleOffsetY: 140
                    }}
                    collisionBounds={collisionBounds}
                    onPositionChange={handleHenryMove}
                />
            )}


            {tables.map((table, i) => (
                <img
                    key={i}
                    src={table.src}
                    alt={`table-${i}`}
                    style={{
                        position: 'absolute',
                        left: table.x,
                        top: table.y,
                        width: `${table.width}px`,
                        height: `${table.height}px`,
                        transform: 'translate(-25%, 26%)',
                        zIndex: table.customZIndex
                            ? table.customZIndex(henryY)
                            : table.baseZ || 900,
                        pointerEvents: 'none'
                    }}
                />
            ))}

            
            {decorObjects.map((obj, index) => (
                <img
                    key={index}
                    src={obj.src}
                    alt={`Decor${index}`}
                    style={{
                        position: 'absolute',
                        left: obj.x,
                        top: obj.y,
                        width: `${obj.width}px`,
                        height: `${obj.height}px`,
                        transform: obj.transform || 'none',
                        zIndex: obj.customZIndex
                            ? obj.customZIndex(henryY)
                            : obj.baseZ,
                        pointerEvents: 'none',
                    }}
                />
            ))}

            

            <img
                src={Plant3}
                alt="Plant3"
                style={{
                    position: 'absolute',
                    left: -10,
                    top: 270,
                    width: '103px',
                    height: '161px',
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
                    left: transporter.x,
                    top: transporter.y,
                    width: transporter.width,
                    height: transporter.height,
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />



            {/* NPCs */}
            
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

export default Office;
