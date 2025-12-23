// Canteen.jsx (Greta movement: legal rules + variable wait times + scaling by Y + Henry mode)
import React, { useEffect, useState } from 'react';
import CanteenBG from '../assets/Canteen.png';
import HenryPlayer from './HenryPlayer';
import GretaNPC from './GretaNPC';
import TableLeft1 from '../assets/TableLeft1.png';
import TableLeft2 from '../assets/TableLeft2.png';
import TableLeft3 from '../assets/TableLeft3.png';
import TableLeft4 from '../assets/TableLeft4.png';
import TableRight1 from '../assets/TableRight1.png';
import TableRight2 from '../assets/TableRight2.png';
import TableRight3 from '../assets/TableRight3.png';
import TableRight4 from '../assets/TableRight4.png';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';

// Movement rules (0..8 correspond to waypoints 1..9)
const movementRules = {
    0: [1, 3],
    1: [0, 2, 4],
    2: [1, 5],
    3: [0, 4, 6],
    4: [1, 3, 5, 7],
    5: [2, 4, 8],
    6: [3, 7],
    7: [4, 6, 8],
    8: [5, 7],
};

// The 3x3 grid waypoints
const waypoints = [
    { x: 230, y: 250 }, // 1
    { x: 400, y: 250 }, // 2
    { x: 560, y: 250 }, // 3
    { x: 180, y: 325 }, // 4
    { x: 400, y: 325 }, // 5
    { x: 640, y: 325 }, // 6
    { x: 60, y: 425 },  // 7
    { x: 400, y: 425 }, // 8
    { x: 740, y: 425 }, // 9
];

// Pathfinding using movementRules
function findPath(startIndex, targetIndex, rules) {
    if (startIndex === targetIndex) return [startIndex];
    const queue = [[startIndex]];
    const visited = new Set([startIndex]);

    while (queue.length > 0) {
        const path = queue.shift();
        const node = path[path.length - 1];
        if (node === targetIndex) return path;

        for (const neighbor of rules[node]) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push([...path, neighbor]);
            }
        }
    }
    return [startIndex]; // fallback
}

function getNearestWaypointIndex(pos) {
    let nearest = 0;
    let minDist = Infinity;
    waypoints.forEach((wp, i) => {
        const dx = wp.x - pos.x;
        const dy = wp.y - pos.y;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
            minDist = dist;
            nearest = i;
        }
    });
    return nearest;
}

const Canteen = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);
    const [henryPos, setHenryPos] = useState({ x: 0, y: 0 });
    const [showPrompt, setShowPrompt] = useState(false);
    const [wasInTransporter, setWasInTransporter] = useState(false);

    // Greta state
    const [gretaPos, setGretaPos] = useState(waypoints[4]); // start in middle (waypoint 5)
    const [gretaTarget, setGretaTarget] = useState(null);
    const [gretaDir, setGretaDir] = useState("down");
    const [gretaMoving, setGretaMoving] = useState(false);
    const [gretaWaypointIndex, setGretaWaypointIndex] = useState(4); // start at middle
    const [gretaMode] = useState("henry"); // "random" or "henry"
    const [gretaPath, setGretaPath] = useState([]);

    // Henry start pos
    useEffect(() => {
        if (previousScene === 'SchoolOutEnt') {
            setHenryStartPos({ x: 700, y: 250 });
        } else if (previousScene === 'SchoolInsideB') {
            setHenryStartPos({ x: 30, y: 150 });
        } else {
            setHenryStartPos({ x: 30, y: 300 });
        }
    }, [previousScene]);

    // Define transporter box once
    const transporter = {
        x: 380,
        y: 220,
        width: 40,
        height: 15
    };

    // Use it for collision logic
    const isInsideTransporterB = (pos) =>
        pos.x >= transporter.x &&
        pos.x <= transporter.x + transporter.width &&
        pos.y >= transporter.y &&
        pos.y <= transporter.y + transporter.height;

    // Handle Henry movement
    const handleHenryMove = (pos) => {
        setHenryPos(pos);
        const insideB = isInsideTransporterB(pos);
        if (insideB && !wasInTransporter) {
            setShowPrompt('SchoolInsideB');
            setWasInTransporter(true);
        } else if (!insideB && wasInTransporter) {
            setWasInTransporter(false);
        }
    };


    // Greta AI: choose path depending on mode
    useEffect(() => {
        if (!gretaTarget) {
            if (gretaMode === "random") {
                const nextOptions = movementRules[gretaWaypointIndex];
                const nextIndex = nextOptions[Math.floor(Math.random() * nextOptions.length)];
                setGretaTarget(waypoints[nextIndex]);
            } else if (gretaMode === "henry") {
                const gretaIndex = getNearestWaypointIndex(gretaPos);
                const henryIndex = getNearestWaypointIndex(henryPos);
                const path = findPath(gretaIndex, henryIndex, movementRules);
                setGretaPath(path.slice(1)); // exclude current
                if (path.length > 1) setGretaTarget(waypoints[path[1]]);
            }
        }
    }, [gretaTarget, gretaMode, gretaPos, henryPos, gretaWaypointIndex]);

    // Greta movement loop
    useEffect(() => {
        let rafId;
        let waitTimeout;
        let lastTime = performance.now();
        const baseSpeed = 0.15;

        const moveGreta = (time) => {
            const dt = time - lastTime;
            lastTime = time;

            if (gretaTarget) {
                const dx = gretaTarget.x - gretaPos.x;
                const dy = gretaTarget.y - gretaPos.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                const speedScale = 0.2 + (gretaPos.y / 450);
                const chaseBoost = gretaMode === "henry" ? 1.75 : 1;
                const speed = baseSpeed * speedScale * chaseBoost;

                const step = speed * dt;

                if (dist > step) {
                    setGretaPos(prev => ({
                        x: prev.x + (dx / dist) * step,
                        y: prev.y + (dy / dist) * step,
                    }));
                } else {
                    setGretaPos(gretaTarget); // snap
                }

                if (dist < 1) {
                    setGretaPos(gretaTarget);
                    setGretaMoving(false);

                    const newIndex = waypoints.findIndex(wp => wp.x === gretaTarget.x && wp.y === gretaTarget.y);
                    setGretaWaypointIndex(newIndex);

                    if (gretaMode === "random") {
                        waitTimeout = setTimeout(() => {
                            const nextOptions = movementRules[newIndex];
                            const nextIndex = nextOptions[Math.floor(Math.random() * nextOptions.length)];
                            setGretaTarget(waypoints[nextIndex]);
                        }, 1000 + Math.random() * 2000);
                        setGretaTarget(null);
                    } else if (gretaMode === "henry") {
                        if (gretaPath.length > 0) {
                            const [nextStep, ...rest] = gretaPath;
                            setGretaPath(rest);
                            setGretaTarget(waypoints[nextStep]);
                        } else {
                            setGretaTarget(null);
                        }
                    }
                } else {
                    const angle = Math.atan2(dy, dx);
                    if (angle >= -Math.PI / 4 && angle < Math.PI / 4) setGretaDir("right");
                    else if (angle >= Math.PI / 4 && angle < 3 * Math.PI / 4) setGretaDir("down");
                    else if (angle >= -3 * Math.PI / 4 && angle < -Math.PI / 4) setGretaDir("up");
                    else setGretaDir("left");
                    setGretaMoving(true);
                }
            }

            rafId = requestAnimationFrame(moveGreta);
        };

        rafId = requestAnimationFrame(moveGreta);
        return () => {
            cancelAnimationFrame(rafId);
            clearTimeout(waitTimeout);
        };
    }, [gretaPos, gretaTarget, gretaMode, gretaPath]);

    // Greta scale
    const baseWidth = 100;
    const baseHeight = 123;
    const minScale = .55;
    const maxScale = 2.5;
    const scaleOffsetY = 200;

    const gretaScale =
        minScale +
        ((gretaPos.y - scaleOffsetY) / (450 - scaleOffsetY)) *
        (maxScale - minScale);

    // tables
    const tables = [
        { src: TableLeft1, x: 153, y: 274, width: 193, height: 109, baseZ: 309 },
        { src: TableLeft2, x: 28.25, y: 220.75, width: 139, height: 54, customZIndex: (henryY) => henryY < 220.75 + 54 ? 303 : 298 },
        { src: TableLeft3, x: -165, y: 273.5, width: 252, height: 112, baseZ: 305 },
        { src: TableLeft4, x: 246, y: 222, width: 100, height: 57, baseZ: 300 },
        { src: TableRight1, x: 455.5, y: 274, width: 193, height: 109, baseZ: 309 },
        { src: TableRight2, x: 623.75, y: 220.75, width: 139, height: 54, customZIndex: (henryY) => henryY < 220.75 + 54 ? 304 : 297 },
        { src: TableRight3, x: 703, y: 273.5, width: 252, height: 112, baseZ: 305 },
        { src: TableRight4, x: 455, y: 222, width: 100, height: 57, baseZ: 300 },
    ];

    // -----------------------------
    // Collision & Interaction Boxes
    // -----------------------------
    const collisionBounds = [
        {
            points: [
                { x: 190, y: 355 },  // top-left
                { x: 355, y: 355 },    // top-right
                { x: 354, y: 400 },  // bottom-right
                { x: 150, y: 400 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 445, y: 355 },  // top-left
                { x: 610, y: 355 },    // top-right
                { x: 650, y: 400 },  // bottom-right
                { x: 446, y: 400 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 440, y: 265 },  // top-left
                { x: 540, y: 265 },    // top-right
                { x: 565, y: 290 },  // bottom-right
                { x: 441, y: 290 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 260, y: 265 },  // top-left
                { x: 360, y: 265 },    // top-right
                { x: 359, y: 290 },  // bottom-right
                { x: 240, y: 290 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 610, y: 260 },  // top-left
                { x: 740, y: 260 },  // top-right
                { x: 770, y: 280 },  // bottom-right
                { x: 640, y: 280 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 50, y: 260 },  // top-left
                { x: 180, y: 260 },  // top-right
                { x: 149, y: 280 },  // bottom-right
                { x: 20, y: 280 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: -10, y: 355 },  // top-left
                { x: 110, y: 355 },  // top-right
                { x: 20, y: 400 },  // bottom-right
                { x: -10, y: 400 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 685, y: 355 },  // top-left
                { x: 840, y: 355 },  // top-right
                { x: 8500, y: 400 },  // bottom-right
                { x: 770, y: 400 }   // bottom-left
            ],
            useOffsets: true
        },
        {
            points: [
                { x: 100, y: 190 },  // top-left
                { x: 700, y: 190 },  // top-right
                { x: 800, y: 270 },  // bottom-right
                { x: 715, y: 230 },   // bottom-left
                { x: 80, y: 230 },   // bottom-left
                { x: -15, y: 270 }
            ],
            useOffsets: true
        },

    ];


    return (
        <div
            style={{
                width: '800px',
                height: '450px',
                position: 'relative',
                margin: 'auto',
                backgroundImage: `url(${CanteenBG})`,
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
                    scaleConfig={{ baseHeight: 80, minScale: 0.001, maxScale: 3.75, scaleOffsetY: 105 }}
                    collisionBounds={collisionBounds}
                    onPositionChange={handleHenryMove}
                />
            )}

            {/* Transporter Visual */}
            <img
                src={Transporter}
                alt="TransporterB"
                style={{
                    position: 'absolute',
                    left: transporter.x,
                    top: transporter.y,
                    width: transporter.width,
                    height: transporter.height,
                    zIndex: 100,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out'
                }}
            />

            {/* Greta */}
            <GretaNPC
                x={gretaPos.x}
                y={gretaPos.y}
                zIndex={Math.floor(280 + (gretaPos.y / 450) * 39) - 4}
                style={{ width: `${baseWidth * gretaScale}px`, height: `${baseHeight * gretaScale}px` }}
                shadowStyle={{ width: `${40 * gretaScale}px`, height: `${18 * gretaScale}px` }}
                direction={gretaDir}
                moving={gretaMoving}
            />

            {/* Waypoint Debug */}
            {/*            
            {waypoints.map((wp, idx) => {
                const isTarget = gretaTarget && wp.x === gretaTarget.x && wp.y === gretaTarget.y;
                return (
                    <div key={idx}
                        style={{
                            position: 'absolute',
                            left: wp.x - 6, top: wp.y - 6,
                            width: '12px', height: '12px',
                            borderRadius: '50%',
                            backgroundColor: isTarget ? 'limegreen' : 'red',
                            border: '1px solid black',
                            zIndex: 2000,
                            pointerEvents: 'none',
                            fontSize: '10px',
                            color: '#fff',
                            textAlign: 'center',
                            lineHeight: '12px'
                        }}
                        title={`Waypoint ${idx + 1}`}
                    >
                        {idx + 1}
                    </div>
                );
            })}
            */}
            
            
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


            {/* Tables */}
            {tables.map((table, i) => (
                <img key={i} src={table.src} alt={`table-${i}`}
                    style={{
                        position: 'absolute',
                        left: table.x, top: table.y,
                        width: `${table.width}px`, height: `${table.height}px`,
                        zIndex: table.customZIndex ? table.customZIndex(henryPos.y)
                            : (henryPos.y < table.y + table.height ? table.baseZ + 1 : table.baseZ - 1),
                        pointerEvents: 'none',
                    }} />
            ))}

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

export default Canteen;