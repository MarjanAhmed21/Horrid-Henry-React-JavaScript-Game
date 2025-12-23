import { useEffect, useState, useRef } from "react";

const BOOKS = [
    { id: 1, title: "Ricky the Rebel" },
    { id: 2, title: "Journal of a Shaky Kid" },
    { id: 3, title: "Captain Pyjamas" },
    { id: 4, title: "Muslimano Ronaljo" },
    { id: 5, title: "Harvey Trotter" },
    { id: 6, title: "Small Nasty Gremlin" },
    { id: 7, title: "Captain Pyjamas" },
    { id: 8, title: "Muslimano Ronaljo" },
    { id: 9, title: "Harvey Trotter" },
    { id: 10, title: "Small Nasty Gremlin" },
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

const LibrarySortMinigame = ({ onComplete, onFail }) => {
    const [timeLeft, setTimeLeft] = useState(120);
    const [placedBooks, setPlacedBooks] = useState([]);
    const [letters, setLetters] = useState([]);
    const [phase, setPhase] = useState("sorting"); // sorting | password
    const [wrongGuess, setWrongGuess] = useState(false);
    const [dragging, setDragging] = useState(null);
    const [bookPositions, setBookPositions] = useState(
        BOOKS.map((b, i) => ({ ...b, x: 50 + i * 100, y: 300 }))
    );

    const containerRef = useRef();

    /* =========================
       TIMER
    ========================== */
    useEffect(() => {
        if (timeLeft <= 0) {
            onFail?.();
            return;
        }

        const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, onFail]);

    /* =========================
       MOUSE EVENTS
    ========================== */
    const handleMouseDown = (book) => {
        setDragging(book.id);
    };

    const handleMouseMove = (e) => {
        if (dragging === null) return;
        const rect = containerRef.current.getBoundingClientRect();
        const newX = e.clientX - rect.left - 50; // offset for book center
        const newY = e.clientY - rect.top - 15;

        setBookPositions(prev =>
            prev.map(b =>
                b.id === dragging ? { ...b, x: newX, y: newY } : b
            )
        );
    };

    const handleMouseUp = () => {
        if (dragging === null) return;

        // Determine slot index
        const index = SORTED_TITLES.findIndex(
            title => !placedBooks.find(b => b.title === title)
        );
        const correctSlotX = 50 + index * 100; // example horizontal slot spacing
        const correctSlotY = 150; // shelf vertical position

        const draggedBook = bookPositions.find(b => b.id === dragging);

        // Check if dropped near correct slot
        const distance = Math.hypot(draggedBook.x - correctSlotX, draggedBook.y - correctSlotY);
        if (distance < 40 && draggedBook.title === SORTED_TITLES[index]) {
            setPlacedBooks(prev => [...prev, draggedBook]);
            setLetters(prev => [...prev, PASSWORD[prev.length]]);
            setBookPositions(prev =>
                prev.map(b =>
                    b.id === dragging ? { ...b, x: correctSlotX, y: correctSlotY } : b
                )
            );
        } else {
            // Return to original position
            setBookPositions(prev => prev.map(b =>
                b.id === dragging ? { ...b, x: b.x, y: 300 } : b
            ));
        }

        setDragging(null);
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
            onComplete?.();
        } else {
            setWrongGuess(true);
            setTimeout(() => setWrongGuess(false), 800);
        }
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(0,0,0,0.6)",
                zIndex: 9999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "ITCKRIST, sans-serif",
            }}
        >
            <div
                style={{
                    width: "800px",
                    height: "450px",
                    background: "#f3e6c6 url('/path/to/your/shelves.png') no-repeat center top",
                    backgroundSize: "cover",
                    border: "4px solid black",
                    borderRadius: "15px",
                    padding: "20px",
                    textAlign: "center",
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                {/* TIMER */}
                <div style={{ position: "absolute", top: 10, right: 15 }}>
                    ⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
                </div>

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
                            zIndex: 10,
                        }}
                    >
                        WRONG!
                    </div>
                )}

                {phase === "sorting" && (
                    <>
                        <h2>Sort the Books A–Z</h2>
                        <p>Drag each book to its correct shelf slot!</p>

                        {bookPositions.map(book => !placedBooks.find(b => b.id === book.id) && (
                            <div
                                key={book.id}
                                onMouseDown={() => handleMouseDown(book)}
                                style={{
                                    position: "absolute",
                                    left: book.x,
                                    top: book.y,
                                    width: "90px",
                                    height: "30px",
                                    backgroundColor: "#fff",
                                    border: "2px solid black",
                                    borderRadius: "4px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "grab",
                                    userSelect: "none",
                                    boxShadow: dragging === book.id ? "2px 2px 8px rgba(0,0,0,0.5)" : "none",
                                }}
                            >
                                {book.title}
                            </div>
                        ))}

                        <div style={{ marginTop: "15px" }}>
                            Letters: {letters.join(" ")}
                        </div>
                    </>
                )}

                {phase === "password" && (
                    <>
                        <h2>Select the Correct Password</h2>
                        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                            {PASSWORD_OPTIONS.map(option => (
                                <button
                                    key={option}
                                    onClick={() => choosePassword(option)}
                                    style={{
                                        padding: "8px 14px",
                                        cursor: "pointer",
                                    }}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default LibrarySortMinigame;
