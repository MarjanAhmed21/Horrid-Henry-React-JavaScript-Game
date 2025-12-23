import React, { _useState, _useEffect } from 'react';
import ClothCart from '../assets/ClothedCart.png';
import ClothCart2 from '../assets/ClothedCart2.png';
import ClothCartRed from '../assets/ClothedCartRed.png';
import ClothCart2Red from '../assets/ClothedCart2Red.png';


const cartImages = {
    ClothCart2: ClothCart2,  
    ClothCart2Red: ClothCart2Red,
    ClothCart: ClothCart,          
    ClothCartRed: ClothCartRed,
    
};

const ClothedCart = ({ x = 200, y = 300, zIndex = 300, style, shadowStyle, image = 'default' }) => {
    const imgSrc = cartImages[image] || cartImages.default;


    return (
        <>
            {/* Drop shadow */}
            <div
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    // width: '91px',
                    // height: '29px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -89%)',
                    zIndex: zIndex - 1,
                    pointerEvents: 'none',
                    ...shadowStyle,
                }}
            />

            <img
                src={imgSrc}
                alt="Clothed Cart"
                style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -100%)',
                    pointerEvents: 'none',
                    //width: '80px',
                    //height: '250px',
                    zIndex: zIndex,
                    ...style,
                }}
                draggable={false}
            />
        </>
    );
};

export default ClothedCart;
