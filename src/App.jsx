import { useState } from 'react';
import Playground from './components/Playground';
import SchoolOutsideEntrance from './components/SchoolOutEnt';
import SchoolInsideA from './components/SchoolInsideA';
import SchoolInsideB from './components/SchoolInsideB';
import Canteen from './components/Canteen';
import Office from './components/Office';
import Library1 from './components/Library1';
import LibrarySortMinigame from './components/LibrarySortMinigame';
import SammyBattle1 from './components/SammyBattle1';
import SammyBattleWaterGun from './components/SammyBattleWaterGun';
import SammyBattlePenalty from './components/SammyBattlePenalty';
import SceneStartup from './components/SceneStartup';
import SammyBattle2Startup from './components/SammyBattle2Startup';
import LoadingImage from './assets/Loading.png';


function App() {
    const [currentScene, setCurrentScene] = useState('Library1');
    const [previousScene, setPreviousScene] = useState(null);

    const [isFadingOut, setIsFadingOut] = useState(false);
    const [isFadingIn, setIsFadingIn] = useState(false);

    const handleSceneChange = (nextScene, fromScene = null) => {
        setIsFadingOut(true);
        setPreviousScene(fromScene ?? currentScene);

        setTimeout(() => {
            setCurrentScene(nextScene);
            setIsFadingOut(false);
            setIsFadingIn(true);
            setTimeout(() => {
                setIsFadingIn(false);
            }, 1000);
        }, 1000);
    };



    const getSceneComponent = () => {
        switch (currentScene) {
            case 'Playground':
                return <Playground onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SchoolOutEnt':
                return <SchoolOutsideEntrance onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SchoolInsideA':
                return <SchoolInsideA onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SchoolInsideB':
                return <SchoolInsideB onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'Canteen':
                return <Canteen onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'Office':
                return <Office onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'Library1':
                return <Library1 onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SammyBattle1':
                return <SammyBattle1 onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SammyBattleWaterGun':
                return <SammyBattleWaterGun onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SammyBattlePenalty':
                return <SammyBattlePenalty onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'LibrarySortMinigame':
                return <LibrarySortMinigame onSceneChange={handleSceneChange} previousScene={previousScene} />;

            case 'SammyBattleStartup':
                return (
                    <SceneStartup
                        text="Dodge whatever Slimy Sammy throws at you, then pick it up and throw it back at him! Ready for war?"
                        nextScene="SammyBattle1"
                        currentScene="SammyBattleStartup"
                        onSceneChange={handleSceneChange}
                    />
                );
            //    return <SammyBattleStartup onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'SammyBattle2Startup':
                return <SammyBattle2Startup onSceneChange={handleSceneChange} previousScene={previousScene} />;
            case 'LibraryStartup':
                return (
                    <SceneStartup
                        text="This library is quiet… Miss Lovely is nearby. Hide carefully and complete your task without being seen."
                        nextScene="Library1"
                        currentScene="LibraryStartup"
                        onSceneChange={handleSceneChange}
                    />
                );

            default:
                return <div>Unknown Scene</div>;
        }
    };


    return (
        <div style={{ position: 'relative' }}>
            {getSceneComponent()}

            {(isFadingOut || isFadingIn) && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundImage: `url(${LoadingImage})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: isFadingOut ? 0 : 1,
                        animation: isFadingOut ? 'fadeOut 1s forwards' : 'fadeIn 1s forwards',
                        zIndex: 9999,
                        pointerEvents: 'none',
                    }}
                />
            )}

            <style>
                {`
                    @keyframes fadeOut {
                        0% { opacity: 0; }
                        100% { opacity: 1; }
                    }

                    @keyframes fadeIn {
                        0% { opacity: 1; }
                        100% { opacity: 0; }
                    }
                `}
            </style>
        </div>
    );
}

export default App;
