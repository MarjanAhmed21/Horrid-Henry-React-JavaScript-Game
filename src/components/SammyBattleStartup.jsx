// SammyBattleStartup.jsx
import React from 'react';
import SplashScreen from '../assets/SplashScreen.png';
import LightBlueBG from '../assets/LightBlueBG.png';

const SammyBattleStartup = ({ onSceneChange }) => {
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
                    <p style={{ fontSize: '21px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.4)", marginBottom: '5px', fontFamily: "ITCKRIST, sans-serif", maxWidth: '325px', lineHeight: '1.5', }}>
                        Dodge whatever Slimy Sammy throws at you, then pick it up and throw it back at him! Ready for war?
                    </p>
                    <div>
                        <button
                            onClick={() => {
                            onSceneChange?.('SammyBattle1', 'SammyBattle1');
                              
                            }}
                            style={{
                                marginRight: '0px',
                                padding: '4px 10px',
                                fontSize: '16px',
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
        </div>
    );
};

export default SammyBattleStartup;
