// SchoolOutEnt.jsx
import React, { useEffect, useState } from 'react';
import SchoolOutEntBG from '../assets/SchoolEntranceOutsideImp2.png';
import BGElements from '../assets/GatesFromSchoolEntranceOutside.png';
import SchoolBuilding from '../assets/SchoolFromEntranceOutside.png';
import HenryPlayer from './HenryPlayer';
import AlNPC from './AlNPC';
import RalphNPC from './RalphNPC';
import BrianNPC from './BrianNPC';
import BertNPC from './BertNPC';
import GrahamNPC from './GrahamNPC';
import GurinderNPC from './GurinderNPC';
import ClaireNPC from './ClaireNPC';
import JackNPC from './JackNPC';
import SidNPC from './SidNPC';
import RedCar from '../assets/RedCar.png';
import YellowCar from '../assets/YellowCar.png';
import BlueCar from '../assets/BlueCar.png';
import PurpleCar from '../assets/PurpleCar.png';
import Transporter from '../assets/Transport.png';
import SplashScreen from '../assets/SplashScreen.png';

const SchoolOutEnt = ({ onSceneChange, previousScene }) => {
    const [henryStartPos, setHenryStartPos] = useState(null);

    const [showPrompt, setShowPrompt] = useState(null);
    const [wasInTransporter, setWasInTransporter] = useState(false);


    const [jackX, setJackX] = useState(357.5);
    const [jackMovingRight, setJackMovingRight] = useState(true);


    const carImages = [RedCar, YellowCar, BlueCar, PurpleCar];
   // const [activeCarIndex, setActiveCarIndex] = useState(null);
   // const [carX, setCarX] = useState(800); // start just off the right edge
   // const [carOrder, setCarOrder] = useState([]);

    const [rtlCars, setRtlCars] = useState([]);
    const [ltrCars, setLtrCars] = useState([]);

    function getRandomCarImage() {
        return carImages[Math.floor(Math.random() * carImages.length)];
    }


    // Spawn a new right-to-left car every few seconds
    useEffect(() => {
        const spawnRtl = setInterval(() => {
            setRtlCars((cars) => [
                ...cars,
                {
                    id: Date.now() + Math.random(),
                    x: 800,     // start off right edge
                    speed: 2 + Math.random(),
                    image: getRandomCarImage(),
                },
            ]);
        }, 3000);
        return () => clearInterval(spawnRtl);
    }, []);

    // Spawn a new left-to-right car every few seconds
    useEffect(() => {
        const spawnLtr = setInterval(() => {
            setLtrCars((cars) => [
                ...cars,
                {
                    id: Date.now() + Math.random(),
                    x: -100,    // start off left edge
                    speed: 1.5 + Math.random(),
                    image: getRandomCarImage(),
                },
            ]);
        }, 4000);
        return () => clearInterval(spawnLtr);
    }, []);

    // Move right-to-left cars
    useEffect(() => {
        const moveRtl = setInterval(() => {
            setRtlCars((cars) =>
                cars
                    .map((car) => ({ ...car, x: car.x - car.speed }))
                    .filter((car) => car.x > -120) // remove if fully off left edge
            );
        }, 15);
        return () => clearInterval(moveRtl);
    }, []);

    // Move left-to-right cars
    useEffect(() => {
        const moveLtr = setInterval(() => {
            setLtrCars((cars) =>
                cars
                    .map((car) => ({ ...car, x: car.x + car.speed }))
                    .filter((car) => car.x < 900) // remove if fully off right edge
            );
        }, 15);
        return () => clearInterval(moveLtr);
    }, []);
   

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
            setJackX((prevX) => {
                const minX = 320;
                const maxX = 390;

                if (jackMovingRight && prevX >= maxX) {
                    setJackMovingRight(false);
                    return prevX - 1;
                } else if (!jackMovingRight && prevX <= minX) {
                    setJackMovingRight(true);
                    return prevX + 1;
                }

                return jackMovingRight ? prevX + 1 : prevX - 1;
            });
        }, 70); // Adjust speed (lower = faster)

        return () => clearInterval(interval);
    }, [jackMovingRight]);


    useEffect(() => {
        console.log('previousScene is:', previousScene);

        if (previousScene === 'SchoolInsideA') {
            setHenryStartPos({ x: 600, y: 350 });
        } else if (previousScene === 'Playground') {
            setHenryStartPos({ x: 30, y: 350 });
        } else {
            setHenryStartPos({ x: 30, y: 300 }); // default
        }
    }, [previousScene]);

    useEffect(() => {
        console.log('Entered SchoolOutEnt from:', previousScene);
    }, [previousScene]);


    const [collisionBounds, setCollisionBounds] = useState([]);

    useEffect(() => {
        const staticBounds = [
            {
                x: 520, y: 150, width: 100, height: 160, angle: -15, useOffsets: false
            },
            { x: -35, y: -20, width: 580, height: 200, useOffsets: true },
            { x: 490, y: -5, width: 50, height: 200, useOffsets: true },
            { x: 590, y: 145, width: 220, height: 200, useOffsets: true }, // school doors section
            { x: 91, y: 165, width: 22, height: 23, useOffsets: false }, // graham 
            { x: 87, y: 285, width: 25, height: 33, useOffsets: false }, // gurinder 
            { x: 162, y: 250, width: 25, height: 33, useOffsets: false }, // claire 
            { x: 375, y: 310, width: 45, height: 35, useOffsets: false }, // bert
            { x: 670, y: 325, width: 60, height: 35, useOffsets: false }, // Sid
            { x: 450, y: 120, width: 30, height: 80, angle: -10, useOffsets: false },
            { x: 220, y: 120, width: 30, height: 80, angle: 35, useOffsets: false }
        ];

        const jackCollision = {
            x: jackX - 15, // slightly left of center
            y: 205,        // Jack's y position
            width: 20,
            height: 25,
            useOffsets: false,
        };

        setCollisionBounds([...staticBounds, jackCollision]);
    }, [jackX]);



    const isInsideTransporterA = (pos) => {
        const transporterX = -10;
        const transporterY = 390;
        const transporterWidth = 105;
        const transporterHeight = 70;

        return (
            pos.x >= transporterX &&
            pos.x <= transporterX + transporterWidth &&
            pos.y >= transporterY &&
            pos.y <= transporterY + transporterHeight
        );
    };

    const isInsideTransporterB = (pos) => {
        const transporterX = 660;
        const transporterY = 310;
        const transporterWidth = 80;
        const transporterHeight = 25;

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
            setShowPrompt('Playground');
            setWasInTransporter(true);
        } else if (insideB && !wasInTransporter) {
            console.log('[Transporter B] Henry entered');
            setShowPrompt('SchoolInsideA');
            setWasInTransporter(true);
        } else if (!insideA && !insideB && wasInTransporter) {
            console.log('[Transporter] Henry exited');
            setWasInTransporter(false);
        }
    };


    const jackTransform = `translate(-50%, -100%) ${jackMovingRight ? 'scaleX(-1)' : ''}`;
    const jackShadowTransform = `translate(-45%, -70%) ${jackMovingRight ? 'scaleX(-1)' : ''}`;


    if (!henryStartPos) {
        // Don't render HenryPlayer yet until position is set
        return null;
    }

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
                backgroundColor: '#BE49E6',
            }}
        >
            {/* Henry */}
            <HenryPlayer
                initialX={henryStartPos.x}
                initialY={henryStartPos.y}
                containerHeight={450}
                scaleConfig={{
                    baseHeight: 80,
                    minScale: 0.3,
                    maxScale: 2.50,
                    scaleOffsetY: 80  // Shrink starts after y = 90
                }}
                collisionBounds={collisionBounds}
                debug={false}
                onPositionChange={handleHenryMove}
            />


            
            {/* Right-to-left cars */}
            {rtlCars.map((car) => (
                <React.Fragment key={car.id}>
                    {/* Shadow */}
                    <div
                        style={{
                            position: 'absolute',
                            left: car.x,
                            top: 130,
                            width: '105px',
                            height: '10px',
                            backgroundColor: 'rgba(0, 0, 0, 0.2)',
                            borderRadius: '50%',
                            transform: 'translate(-9%, -71%)',
                            zIndex: 0,
                            pointerEvents: 'none',
                        }}
                    />
                    {/* Car */}
                    <img
                        src={car.image}
                        alt="Car RTL"
                        style={{
                            position: 'absolute',
                            top: 100,
                            left: car.x,
                            width: 92,
                            height: 33,
                            zIndex: 1,
                            pointerEvents: 'none',
                        }}
                    />
                </React.Fragment> 
            ))}

            {/* Left-to-right cars */}
            {ltrCars.map((car) => (
                <React.Fragment key={car.id}>
                    {/* Shadow */}
                    <div
                        style={{
                            position: 'absolute',
                            left: car.x,
                            top: 108,
                            width: '95px',
                            height: '15px',
                            backgroundColor: 'rgba(0, 0, 0, 0.2)',
                            borderRadius: '50%',
                            transform: 'translate(-7%, -20%)',
                            zIndex: 0,
                            pointerEvents: 'none',
                        }}
                    />
                    {/* Car */}
                    <img
                        src={car.image}
                        alt="Car LTR"
                        style={{
                            position: 'absolute',
                            top: 88,
                            left: car.x,
                            width: 81,
                            height: 28,
                            pointerEvents: 'none',
                            transform: 'scaleX(-1)',
                            zIndex: 0,
                        }}
                    />
                </React.Fragment> 
            ))}



            <img
                src={BGElements}
                alt="BG Elements"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '992.8px',
                    height: '117.2px',
                    transform: 'translate(-53.45%, -191%)',
                    zIndex: 1,
                    pointerEvents: 'none',
                }}
            />

            <img
                src={SchoolBuilding}
                alt="School Building"
                style={{
                    position: 'absolute',
                    left: 400,
                    top: 300,
                    width: '375.2px',
                    height: '395.2px',
                    transform: 'translate(21.1%, -88.9%)',
                    zIndex: 1,
                    pointerEvents: 'none',
                }}
            />

           

            <img
                src={Transporter}
                alt="TransporterA"
                style={{
                    position: 'absolute',
                    left: -10,
                    top: 390,
                    width: '105px',
                    height: '70px',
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
                    left: 660, 
                    top: 310, 
                    width: '80px',
                    height: '25px',
                    zIndex: 281,
                    pointerEvents: 'none',
                    animation: 'pulseOpacity 1.25s infinite ease-in-out',
                }}
            />


            {/* NPCs */}
            <BertNPC x={400} y={330} zIndex={Math.floor(275 + (330 / 450) * 39)} style={{ width: '60px', height: '136.6px' }} shadowStyle={{ width: '61px', height: '25px' }} />

            <GrahamNPC x={100} y={180} zIndex={Math.floor(275 + (180 / 450) * 39)} style={{ width: '30.8px', height: '66.8px' }} shadowStyle={{ width: '40px', height: '19px' }} />

            <GurinderNPC x={100} y={300} zIndex={Math.floor(275 + (300 / 450) * 39)} style={{ width: '35px', height: '113px' }} shadowStyle={{ width: '45px', height: '20px' }} />

            <ClaireNPC x={175} y={270} zIndex={Math.floor(275 + (270 / 450) * 39)} style={{ width: '45px', height: '106px' }} shadowStyle={{ width: '45px', height: '20px' }} />

            <JackNPC x={jackX} y={220} zIndex={Math.floor(275 + (220 / 450) * 39)} style={{ width: '24.8px', height: '82.9px', transform: jackTransform }} shadowStyle={{ width: '40px', height: '17px', transform: jackShadowTransform }} />

            <SidNPC x={700} y={350} zIndex={Math.floor(275 + (350 / 450) * 39)} style={{ width: '97px', height: '181px' }} shadowStyle={{ width: '100px', height: '29px' }} />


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
                                onSceneChange?.(showPrompt, 'SchoolOutEnt'); // change to target scene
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

export default SchoolOutEnt;
