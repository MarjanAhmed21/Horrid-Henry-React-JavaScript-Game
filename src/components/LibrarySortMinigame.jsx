import { useEffect, useState, useRef } from "react";
import BookShelvesBG1 from '../assets/BookShelvesBG1.png';
import BookShelvesBG2 from '../assets/BookShelvesBG2.png';
import BookShelvesBG3 from '../assets/BookShelvesBG3.png';
import Book_C from '../assets/Book_C.png';
import Book_D from '../assets/Book_D.png';
import Book_H from '../assets/Book_H.png';
import Book_J from '../assets/Book_J.png';
import Book_L from '../assets/Book_L.png';
import Book_M from '../assets/Book_M.png';
import Book_N from '../assets/Book_N.png';
import Book_R from '../assets/Book_R.png';
import Book_S from '../assets/Book_S.png';
import Book_V from '../assets/Book_V.png';
import SplashScreen from '../assets/SplashScreen.png';



const BOOKS = [
    { id: 1, code: "C", title: "Captain Pyjamas", image: Book_C },
    { id: 2, code: "D", title: "Doctor Hoof", image: Book_D },
    { id: 3, code: "H", title: "Harvey Trotter", image: Book_H },
    { id: 4, code: "J", title: "Journal of a Shaky Kid", image: Book_J },
    { id: 5, code: "L", title: "Leave The Football", image: Book_L },
    { id: 6, code: "M", title: "Muslimano Ronaljo", image: Book_M },
    { id: 7, code: "N", title: "Not Today, Jeffrey", image: Book_N },
    { id: 8, code: "R", title: "Ricky the Rebel", image: Book_R },
    { id: 9, code: "S", title: "Small Nasty Gremlin", image: Book_S },
    { id: 10, code: "V", title: "Vampire Tales", image: Book_V },
];


const BOOK_TARGETS = {
    C: { shelf: 0, slot: 0 },
    D: { shelf: 0, slot: 1 },
    N: { shelf: 0, slot: 2 },

    H: { shelf: 1, slot: 0 },
    J: { shelf: 1, slot: 1 },
    R: { shelf: 1, slot: 2 },
    S: { shelf: 1, slot: 3 },

    L: { shelf: 2, slot: 0 },
    M: { shelf: 2, slot: 1 },
    V: { shelf: 2, slot: 2 },
};

const BOOK_PLACEMENT_OFFSETS = {
    C: { x: 10.25, y: 35.45 },
    D: { x: 11, y: 36 },
    N: { x: 10, y: 34.85 },
    H: { x: 11, y: 35.45 },
    J: { x: 10.05, y: 36 },
    R: { x: 9.45, y: 35 },
    S: { x: 9.2, y: 34.5 },
    L: { x: 9, y: 36 },
    M: { x: 8.65, y: 36 },
    V: { x: 9.075, y: 35 },
};




const SHELF_BACKGROUNDS = [
    BookShelvesBG1,
    BookShelvesBG2,
    BookShelvesBG3,
];


// Correct alphabetical order
const SORTED_TITLES = [...BOOKS].map(b => b.title).sort((a, b) => a.localeCompare(b));

const PASSWORD = "ASHTON2006";
const PASSWORD_OPTIONS = [
    "THANOS2006",
    "ASHTON2006",
    "2006ASHTON",
    "ASHTON0206",
    "ASH2006TON",
];

const LibrarySortMinigame = ({ onComplete, onFail, onSceneChange }) => {
    const gameOverRef = useRef(false);

    const [shelfIndex, setShelfIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(25);
    const [placedBooks, setPlacedBooks] = useState([]);
    const [letters, setLetters] = useState([]);
    const [phase, setPhase] = useState("sorting"); // sorting | password

    const [wrongGuess, setWrongGuess] = useState(false);
    const [correctGuess, setCorrectGuess] = useState(false);


    const [dragging, setDragging] = useState(null);
    const [dragStartPos, setDragStartPos] = useState(null);
    const [bookPositions, setBookPositions] = useState(
        BOOKS.map((b, i) => ({ ...b, x: 74 + i * 70, y: 300 }))
    );

    const [inspectedBookId, setInspectedBookId] = useState(null);
    const [grabOffset, setGrabOffset] = useState({ x: 0, y: 0 });
    const [showIntro, setShowIntro] = useState(true);
    const [showNav, setShowNav] = useState(false);
    const [closingIntro, setClosingIntro] = useState(false);
    const [hideUI, setHideUI] = useState(false);



    const [winPrompt, setWinPrompt] = useState(false);
    const [winPromptAnim, setWinPromptAnim] = useState("pop-in");
    const [losePrompt, setLosePrompt] = useState(false);
    const [confirmPrompt, setConfirmPrompt] = useState(false);
    const [confirmPromptAnim, setConfirmPromptAnim] = useState("");

    const containerRef = useRef();

    const BOOK_WIDTH = 20 * 1.2 * 1.8; // base × img scale × pickup scale
    const BOOK_HEIGHT = 110 * 1.8;




    const goNextShelf = () => {
        setShelfIndex(i => (i + 1) % SHELF_BACKGROUNDS.length);
    };

    const goPrevShelf = () => {
        setShelfIndex(i => Math.max(i - 1, 0));
    };


    const getRandomPasswordChar = () => {
        return PASSWORD[Math.floor(Math.random() * PASSWORD.length)];
    };


    const SHELF_SLOTS = {
        0: [ // BG1 → 3 slots
            { x: 100, y: 45, w: 35, h: 120 },
            { x: 465, y: 45, w: 35, h: 120 },
            { x: 65, y: 222, w: 35, h: 120 },
        ],
        1: [ // BG2 → 4 slot
            { x: 100, y: 45, w: 35, h: 120 },
            { x: 770, y: 45, w: 35, h: 120 },
            { x: 45, y: 222, w: 35, h: 120 },
            { x: 495, y: 222, w: 35, h: 120 },
        ],
        2: [ // BG3 → 3 slots
            { x: 152, y: 45, w: 35, h: 120 },
            { x: 763, y: 45, w: 35, h: 120 },
            { x: 23, y: 222, w: 35, h: 120 },
        ],
    };

    const isOverlapping = (a, b) => {
        return !(
            a.x + a.w < b.x ||
            a.x > b.x + b.w ||
            a.y + a.h < b.y ||
            a.y > b.y + b.h
        );
    };



    

    /* =========================
       MOUSE EVENTS
    ========================== */
    const handleMouseDown = (e, book) => {
        if (showIntro) return;

        e.preventDefault();

        const rect = e.currentTarget.getBoundingClientRect();

        setGrabOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });

        setDragStartPos({ x: book.x, y: book.y });

        setDragging(book.id);
        setInspectedBookId(book.id); // book grows when picked up
    };


    const handleMouseMove = (e) => {
        if (dragging === null) return;

        const rect = containerRef.current.getBoundingClientRect();

        setBookPositions(prev =>
            prev.map(b =>
                b.id === dragging
                    ? {
                        ...b,
                        x: e.clientX - rect.left - grabOffset.x,
                        y: e.clientY - rect.top - grabOffset.y,
                    }
                    : b
            )
        );
    };



    const handleMouseUp = () => {
        if (dragging === null) return;

        const draggedBook = bookPositions.find(b => b.id === dragging);

        const bookRect = {
            x: draggedBook.x,
            y: draggedBook.y,
            w: BOOK_WIDTH,
            h: BOOK_HEIGHT,
        };

        let placed = false;

        // ✅ LOOK UP BY CODE (NOT TITLE)
        const target = BOOK_TARGETS[draggedBook.code];

        if (target && target.shelf === shelfIndex) {
            const slot = SHELF_SLOTS[shelfIndex][target.slot];

            const alreadyFilled = placedBooks.some(
                pb =>
                    pb.shelf === target.shelf &&
                    pb.slotIndex === target.slot
            );

            if (!alreadyFilled && isOverlapping(bookRect, slot)) {
                setPlacedBooks(prev => [
                    ...prev,
                    { ...draggedBook, shelf: target.shelf, slotIndex: target.slot }
                ]);

                setLetters(prev => [...prev, getRandomPasswordChar()]);


                const offset = BOOK_PLACEMENT_OFFSETS[draggedBook.code] || { x: 0, y: 0 };

                setBookPositions(prev =>
                    prev.map(b =>
                        b.id === dragging
                            ? {
                                ...b,
                                x: slot.x + (slot.w - BOOK_WIDTH) / 2 + offset.x,
                                y: slot.y + (slot.h - BOOK_HEIGHT) / 2 + offset.y,
                            }
                            : b
                    )
                );


                placed = true;
            }
        }

        // ❌ NOT PLACED → SNAP BACK
        if (!placed && dragStartPos) {
            setBookPositions(prev =>
                prev.map(b =>
                    b.id === dragging
                        ? { ...b, x: dragStartPos.x, y: dragStartPos.y }
                        : b
                )
            );
        }

        setDragging(null);
        setInspectedBookId(null);
        setDragStartPos(null);
    };





    /* =========================
       CHECK IF SORT COMPLETE
    ========================== */
    useEffect(() => {
        if (placedBooks.length === BOOKS.length) {
            setTimeout(() => setPhase("password"), 500);
        }
    }, [placedBooks]);

    /* =========================
       PASSWORD HANDLING
    ========================== */
    const choosePassword = (option) => {
        if (option === PASSWORD) {
            gameOverRef.current = true;

            setCorrectGuess(true);

            // triggers pop-out after 0.5s
            setTimeout(() => {
                setHideUI(true);
            }, 500);

            // finishes game after splash
            setTimeout(() => {
                setCorrectGuess(false);
                setWinPrompt(true);
            }, 1500);
        } else {
            setWrongGuess(true);
            setTimeout(() => setWrongGuess(false), 1000);
        }
    };




    /* =========================
   TIMER LOGIC
========================== */
    useEffect(() => {
        if (showIntro) return;

        const timer = setInterval(() => {
            setTimeLeft(t => {
                if (gameOverRef.current) {
                    clearInterval(timer);
                    return t;
                }

                if (t <= 1) {
                    clearInterval(timer);
                    gameOverRef.current = true;
                    setLosePrompt(true);
                    onFail?.();
                    return 0;
                }

                return t - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [showIntro, onFail]);


    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };



    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            style={{
                width: '800px',
                height: '450px',
                position: 'relative',
                margin: 'auto',
                backgroundImage: `url(${SHELF_BACKGROUNDS[shelfIndex]})`,
                backgroundSize: 'cover',
                overflow: 'hidden',
                fontFamily: 'ITCKRIST, sans-serif',
                userSelect: 'none', 
                WebkitUserSelect: 'none',
                MozUserSelect: 'none',     
                pointerEvents: losePrompt ? 'none' : 'auto',
            }}
        >

            {/*
            {SHELF_SLOTS[shelfIndex].map((s, i) => (
                <div
                    key={i}
                    style={{
                        position: "absolute",
                        left: s.x,
                        top: s.y,
                        width: s.w,
                        height: s.h,
                        background: "rgba(255, 0, 0, 0.6)", // red transparent box
                        pointerEvents: "none",
                        zIndex: 2,
                    }}
                />
            ))}
            */}



            {showIntro && (
                <div
                    className={closingIntro ? "pop-out" : "pop-in"}
                    style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: 1002 * 0.65,
                        height: 527 * 0.65,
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
                    }}
                >
                    {/* TEXT + BUTTON OVERLAY */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            color: "white",
                            textAlign: "center",
                            padding: "30px",
                            zIndex: 2, // <- always on top of the image
                        }}
                    >
                        <h2 style={{ marginBottom: "5px", color: "#321547", fontSize: "40px" }}>
                            Sort the Books A–Z
                        </h2>

                        <p style={{ marginTop: "5px", color: "#321547", fontSize: "30px", width: "85%" }}>
                            Drag each book to its correct shelf slot!
                        </p>

                        <button
                            onClick={() => {
                                setClosingIntro(true);

                                setTimeout(() => {
                                    setShowIntro(false);
                                    setClosingIntro(false);
                                    setShowNav(true);
                                }, 200);
                            }}
                            style={{
                                padding: "12px 30px",
                                fontSize: "18px",
                                borderRadius: "8px",
                                border: "none",
                                cursor: "pointer",
                                fontWeight: "bold",
                                marginBottom: "20px",
                                marginTop: "-20px"
                            }}
                        >
                            OKAY
                        </button>
                   
                    </div>
                </div>
            )}





            {/* Timer (Top Left) */}
            {!showIntro && !hideUI && (
                <div
                    className={hideUI ? "pop-out" : "pop-in"}
                    style={{
                        position: "absolute",
                        top: "5%",
                        left: "7.45%",
                        width: "78px",
                        backgroundColor: "rgba(142, 190, 72, 0.9)",
                        borderRadius: "12px",
                        padding: "8px 18px",
                        fontSize: "15px",
                        fontFamily: "ITCKRIST, sans-serif",
                        color: "#d11b1b",
                        fontWeight: "bold",
                        textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                        pointerEvents: 'none',
                        zIndex: 999,
                        boxShadow: "2px 2px 6px rgba(0,0,0,0.2)",
                    }}
                >
                    Time: {formatTime(timeLeft)}
                </div>
            )}

            {/* WRONG SPLASH */}
            {wrongGuess && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(255,0,0,0.85)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "48px",
                        color: "white",
                        zIndex: 1000,
                    }}
                >
                    WRONG!
                </div>
            )}

            {/* CORRECT SPLASH */}
            {correctGuess && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(0,176,80,0.95)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "48px",
                        color: "white",
                        zIndex: 1000,
                    }}
                >
                    <p style={{ margin: "5px", color: "white", fontSize: "80px", width: "85%" }}>
                        CORRECT!
                    </p>

                    <p style={{ margin: "0px", color: "white", fontSize: "40px", width: "85%" }}>
                        Job well done! 
                    </p>
                </div>
            )}

            {phase === "sorting" && (
                <>
                   
                    {bookPositions.map(book => {
                        const placed = placedBooks.find(b => b.id === book.id);
                        const isVisible =
                            !placed || placed.shelf === shelfIndex;

                        if (!isVisible) return null;


                        return (
                            <div
                                key={book.id}
                                onMouseDown={placed ? undefined : (e) => handleMouseDown(e, book)}
                                style={{
                                    position: "absolute",
                                    left: book.x,
                                    top: book.y,
                                    width: "20px",
                                    height: "110px",
                                    transform:
                                        inspectedBookId === book.id && !placed
                                            ? "scale(1.8)"
                                            : "scale(1.2)",
                                    transformOrigin: "center center",
                                    transition:
                                        dragging === book.id
                                            ? "transform 0.2s ease"
                                            : "left 0.25s ease, top 0.25s ease, transform 0.2s ease",
                                    cursor: placed ? "default" : "grab",
                                    userSelect: "none",
                                    pointerEvents: placed || losePrompt ? "none" : "auto",
                                    zIndex:
                                        dragging === book.id
                                            ? 10
                                            : placed
                                                ? 0
                                                : 5,
                                }}
                            >
                                <img
                                    src={book.image}
                                    alt={book.title}
                                    draggable={false}
                                    style={{
                                        width: "120%",
                                        height: "100%",
                                        objectFit: "contain",
                                        pointerEvents: "none",
                                    }}
                                />
                            </div>
                        );
                    })}



                    <div
                        style={{
                            position: "absolute",
                            bottom: "57.1%",
                            left: "50%",
                            width: "59%",
                            transform: "translateX(-50%)",
                            padding: "3px 10px",
                            background: "rgba(0, 0, 0, 0.55)",
                            color: "#fff",
                            borderRadius: "8px",
                            fontSize: "20px",
                            letterSpacing: "2px",
                            zIndex: 5,
                            userSelect: "none",
                            pointerEvents: "none",
                        }}
                    >
                        <strong>Letters gathered:</strong> {letters.join(" ")}
                    </div>

                </>
            )}


            {phase === "password" && (
                <div
                    className={hideUI ? "pop-out" : "pop-in"}
                    style={{
                        position: "absolute",
                        top: "25%",
                        left: "50%",
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        zIndex: 20,
                    }}
                >

                    <div
                        style={{
                            marginTop: "60px",
                            marginBottom: "20px",
                            padding: "5px 12px",
                            background: "rgba(0, 0, 0, 0.7)",
                            color: "#fff",
                            borderRadius: "10px",
                            fontSize: "28px",
                            fontWeight: "bold",
                            letterSpacing: "1px",
                            pointerEvents: "none",
                        }}
                    >
                        Select the Correct Password
                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            flexWrap: "wrap",
                            justifyContent: "center",
                        }}
                    >
                        {PASSWORD_OPTIONS.map(option => (
                            <button
                                key={option}
                                onClick={() => choosePassword(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            )}


            {/* Lose prompt */}
            {losePrompt && (
                <div
                    className="pop-in"
                    style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: 1002 * 0.525,
                        height: 527 * 0.525,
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
                        pointerEvents: 'auto',
                    }}
                >
                    <p style={{ fontSize: '29px', color: "#321547", textShadow: "2px 2px 4px rgba(0,0,0,0.3)", marginBottom: '5px', fontFamily: "ITCKRIST, sans-serif", maxWidth: '350px', lineHeight: '1.5', }}>
                        OH NO! Miss Lovely has caught you red-handed! Try again!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                console.log("Try Again clicked!");
                                onSceneChange?.('LibrarySortStartup', 'SammyBattleWaterGun'); // reload this scene
                                setLosePrompt(false);
                            }}
                            style={{
                                marginRight: '20px',
                                padding: '5px 10px',
                                fontSize: '16px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Try Again
                        </button>
                        <button
                            onClick={() => {
                                onSceneChange?.('SchoolInsideA', 'SammyBattleWaterGun'); // reload this scene
                                setLosePrompt(false);
                            }}
                            style={{
                                padding: '5px 20px',
                                fontSize: '16px',
                                borderRadius: '8px',
                                boxShadow: '0px 0px 5px rgba(0, 0, 0, 1)', // adds shadow
                                cursor: 'pointer',
                                fontFamily: 'ITCKRIST, sans-serif',
                            }}
                        >
                            Quit
                        </button>
                    </div>
                </div>
            )}

            {/* Win prompt splash */}
            {winPrompt && (
                <div
                    className={winPromptAnim}
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        width: 1002 * 0.525,
                        height: 527 * 0.525,
                        backgroundImage: `url(${SplashScreen})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        zIndex: 9999,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        paddingTop: "5px",
                        padding: "15px",
                        boxSizing: "border-box",
                        textAlign: "center",
                        transform: "translate(-50%, -50%)",
                    }}
                >
                    <p
                        style={{
                            fontSize: "26.5px",
                            color: "#321547",
                            textShadow: "2px 2px 4px rgba(0,0,0,0.4)",
                            marginBottom: "10px",
                            fontFamily: "ITCKRIST, sans-serif",
                            maxWidth: "345px",
                            lineHeight: "1.65",
                        }}
                    >
                        Great job! You figured out the password! Let's get to that computer!
                    </p>
                    <div>
                        <button
                            onClick={() => {
                                setWinPromptAnim("pop-out");
                                setTimeout(() => {
                                    setWinPrompt(false);
                                    onComplete?.();
                                }, 300);
                            }}
                            style={{
                                marginRight: "20px",
                                padding: "5px 9px",
                                fontSize: "23px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Continue
                        </button>
                        <button
                            onClick={() => {
                                setWinPromptAnim("pop-out");
                                setTimeout(() => {
                                    setWinPrompt(false);
                                    setConfirmPrompt(true);
                                    setConfirmPromptAnim("pop-in");
                                }, 100); // matches your zoom-out duration
                            }}

                            style={{
                                padding: "5px 9px",
                                fontSize: "23px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            )}


            {/* Confirm prompt splash */}
            {confirmPrompt && (
                <div
                    className={confirmPromptAnim}
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        width: 1002 * 0.525,
                        height: 527 * 0.525,
                        backgroundImage: `url(${SplashScreen})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        zIndex: 9999,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        paddingTop: "5px",
                        padding: "15px",
                        boxSizing: "border-box",
                        textAlign: "center",
                        transform: "translate(-50%, -50%)",
                    }}
                >
                    <p
                        style={{
                            fontSize: "25px",
                            color: "#321547",
                            textShadow: "2px 2px 4px rgba(0,0,0,0.4)",
                            marginBottom: "10px",
                            fontFamily: "ITCKRIST, sans-serif",
                            maxWidth: "345px",
                            lineHeight: "1.5",
                        }}
                    >
                        Are you sure? Trying again will REPLACE your previous record...
                    </p>

                    <div>
                        <button
                            onClick={() => {
                                onSceneChange?.("LibrarySortStartup", "SammyBattleWaterGun");
                            }}
                            style={{
                                marginRight: "40px",
                                padding: "5px 20px",
                                fontSize: "20px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            Yes
                        </button>

                        <button
                            onClick={() => {
                                setConfirmPromptAnim("pop-out");
                                setTimeout(() => {
                                    setWinPromptAnim("pop-in");
                                    setConfirmPrompt(false);
                                    setWinPrompt(true);
                                }, 100);
                            }}
                            style={{
                                marginRight: "10px",
                                padding: "5px 20px",
                                fontSize: "20px",
                                borderRadius: "8px",
                                boxShadow: "0px 0px 5px rgba(0, 0, 0, 1)",
                                cursor: "pointer",
                                fontFamily: "ITCKRIST, sans-serif",
                            }}
                        >
                            No
                        </button>
                    </div>
                </div>
            )}



            {/* SHELF NAVIGATION */}
            {showNav && (
                <>
                    {/* LEFT ARROW */}
                    <button
                        className={hideUI ? "pop-out" : "pop-in"}
                        onClick={goPrevShelf}
                        disabled={shelfIndex === 0}
                        style={{
                            position: "absolute",
                            bottom: "12px",
                            left: "35px",
                            padding: "12px 20px",
                            fontSize: "24px",
                            border: "2px solid black",
                            borderRadius: "8px",
                            background: "#fff",
                            cursor: "pointer",
                            zIndex: 999,
                            visibility: shelfIndex === 0 ? "hidden" : "visible",
                        }}
                    >
                        ◀
                    </button>

                    {/* RIGHT ARROW */}
                    <button
                        className={hideUI ? "pop-out" : "pop-in"}
                        onClick={goNextShelf}
                        disabled={shelfIndex === SHELF_BACKGROUNDS.length - 1}
                        style={{
                            position: "absolute",
                            bottom: "12px",
                            right: "-30px",
                            padding: "12px 20px",
                            fontSize: "24px",
                            border: "2px solid black",
                            borderRadius: "8px",
                            background: "#fff",
                            cursor: "pointer",
                            zIndex: 999,
                            visibility:
                                shelfIndex === SHELF_BACKGROUNDS.length - 1
                                    ? "hidden"
                                    : "visible",
                        }}
                    >
                        ▶
                    </button>
                </>
            )}

        </div>
    );


};

export default LibrarySortMinigame;
