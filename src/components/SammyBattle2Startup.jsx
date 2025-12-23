// SammyBattleStartup.jsx
import React from 'react';
import ScrollSplashScreen_Green1 from '../assets/ScrollSplashScreen_Green1.png';
import ScrollSplashScreen_Green2 from '../assets/ScrollSplashScreen_Green2.png';
import Icon_WaterGun from '../assets/Icon_WaterGun.png';
import Icon_Football from '../assets/Icon_Football.png';
import LightBlueBG from '../assets/LightBlueBG.png';

const SammyBattle2Startup = ({ onSceneChange }) => {
    return (
        <div
            style={{
                width: '800px',
                height: '450px',
                position: 'relative',
                margin: 'auto',
                backgroundImage: `url(${LightBlueBG})`,
                backgroundSize: 'cover',
                overflow: 'hidden',
            }}
        >
            <div
                className="pop-in"
                style={{
                    position: "absolute",
                    top: "17%",
                    left: "50%",
                    width: '600px',
                    backgroundColor: "rgba(142, 190, 72, 0.9)",
                    borderRadius: "15px",
                    border: "3px solid black",
                    fontFamily: "ITCKRIST, sans-serif",
                    color: "#d11b1b",
                    fontWeight: "bold",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                    pointerEvents: 'none',
                    zIndex: 999,
                    boxShadow: "0px 0px 10px rgba(0,0,0,1)",
                }}
            >
                <p style={{ fontSize: '25px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.4)", marginTop: '2px', fontFamily: "ITCKRIST, sans-serif", lineHeight: '1.5', }}>
                    Choose a minigame!
                </p>
                <p style={{ fontSize: '25px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.4)", marginTop: '2px', fontFamily: "ITCKRIST, sans-serif", lineHeight: '0', }}>
                    Slimy Sammy is still meddling, FINISH HIM!
                </p>
            </div>

            <div
                    className="pop-in"
                    style={{
                        position: 'absolute',
                        left: '200px',
                        top: '285px',
                        width: '262px',
                        height: '295px',
                        backgroundImage: `url(${ScrollSplashScreen_Green1})`,
                        backgroundSize: 'contain',
                        backgroundRepeat: 'no-repeat',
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
                <img
                    src={Icon_WaterGun}
                    alt="Icon_WaterGun"
                    style={{
                        position: 'absolute',
                        bottom: '-15%',
                        scale: '0.25',
                        zIndex: 10,
                        pointerEvents: 'none',
                    }}
                />

                <p style={{ fontSize: '17.5px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", marginTop: '2px', fontFamily: "ITCKRIST, sans-serif", maxWidth: '200px', lineHeight: '1.5', }}>
                        BLAST Slimy Sammy with the Double Drencher 3000!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                            onSceneChange?.('SammyBattleWaterGun', 'SammyBattleWaterGun');
                              
                            }}
                            style={{
                                marginTop: '110px',
                                padding: '4px 10px',
                                fontSize: '16px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Ralph's Minigame
                        </button>
                    </div>
            </div>

            <div
                className="pop-in"
                style={{
                    position: 'absolute',
                    left: '600px',
                    top: '285px',
                    width: '262px',
                    height: '295px',
                    backgroundImage: `url(${ScrollSplashScreen_Green2})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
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
                <img
                    src={Icon_Football}
                    alt="Icon_Football"
                    style={{
                        position: 'absolute',
                        bottom: '-94%',
                        scale: '0.125',
                        zIndex: 10,
                        pointerEvents: 'none',
                    }}
                />
                <p style={{ fontSize: '18px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", marginTop: '2px', fontFamily: "ITCKRIST, sans-serif", maxWidth: '200px', lineHeight: '1.5', }}>
                    ATTACK Slimy Sammy with hard footballs!
                </p>
                <div>
                    <button
                        onClick={() => {
                            onSceneChange?.('SammyBattlePenalty', 'SammyBattlePenalty');

                        }}
                        style={{
                            marginTop: '108px',
                            padding: '4px 10px',
                            fontSize: '16px',
                            borderRadius: '8px',
                            boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                            cursor: 'pointer',
                            fontFamily: 'ITCKRIST, sans-serif',
                        }}
                    >
                        Al's Minigame
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SammyBattle2Startup;
