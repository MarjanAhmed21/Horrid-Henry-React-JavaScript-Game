import React, { useState, useEffect, useRef } from 'react';
import './IsometricGame.css';

const gridSize = 5;
const tileWidth = 100;
const tileHeight = 50;

const IsometricGame = () => {
    const [playerPos, setPlayerPos] = useState({ x: 2, y: 2 });
    const wrapperRef = useRef(null);

    useEffect(() => {
        wrapperRef.current?.focus();
    }, []);

    const handleKeyDown = (e) => {
        setPlayerPos((prev) => {
            let { x, y } = prev;
            if (e.key === 'ArrowUp') y = Math.max(0, y - 1);
            if (e.key === 'ArrowDown') y = Math.min(gridSize - 1, y + 1);
            if (e.key === 'ArrowLeft') x = Math.max(0, x - 1);
            if (e.key === 'ArrowRight') x = Math.min(gridSize - 1, x + 1);
            return { x, y };
        });
    };

    const getIsoPosition = (x, y) => {
        const isoX = (x - y) * (tileWidth / 2);
        const isoY = (x + y) * (tileHeight / 2);
        return { x: isoX, y: isoY };
    };

    return (
        <div
            ref={wrapperRef}
            className="iso-wrapper"
            tabIndex={0}
            onKeyDown={handleKeyDown}
        >
            <div className="iso-grid">
                {/* Render tiles */}
                {[...Array(gridSize)].flatMap((_, y) =>
                    [...Array(gridSize)].map((_, x) => {
                        const pos = getIsoPosition(x, y);
                        return (
                            <div
                                key={`${x}-${y}`}
                                className="tile"
                                style={{
                                    left: `${pos.x + 270}px`,
                                    top: `${pos.y}px`,
                                }}
                            />
                        );
                    })
                )}

                {/* Render player */}
                {(() => {
                    const pos = getIsoPosition(playerPos.x, playerPos.y);
                    return (
                        <div
                            className="player"
                            style={{
                                transform: `translate(${pos.x + 270 + 35}px, ${pos.y + 10}px)`,
                            }}
                        />
                    );
                })()}
            </div>
        </div>
    );
};

export default IsometricGame;