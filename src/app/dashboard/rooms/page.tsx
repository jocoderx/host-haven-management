"use client";

import Link from "next/link";
import { getDashboardMetrics } from "@/app/actions/dashboard";
import { toggleRoomStatus } from "@/app/actions/rooms";
import { useEffect, useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

interface Room {
    roomNo: string;
    isAvailable: boolean;
    guestName: string | null;
}

export default function RoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [availableCount, setAvailableCount] = useState(0);
    const [totalRooms, setTotalRooms] = useState(12);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        loadRooms();
    }, []);

    async function loadRooms() {
        setIsLoading(true);
        const data = await getDashboardMetrics();
        setRooms(data.rooms as Room[]);
        setAvailableCount(data.availableRooms);
        setTotalRooms(data.totalRooms);
        setIsLoading(false);
    }

    async function handleRoomClick(room: Room) {
        setSelectedRoom(room);
    }

    async function handleToggleStatus() {
        if (!selectedRoom) return;

        setIsUpdating(true);
        const result = await toggleRoomStatus(selectedRoom.roomNo, selectedRoom.isAvailable);

        if (result.success) {
            // Reload rooms to get updated data
            await loadRooms();
            setSelectedRoom(null);
        } else {
            alert(result.error || 'Failed to update room status');
        }
        setIsUpdating(false);
    }

    function closeModal() {
        setSelectedRoom(null);
    }

    function getGuestPortalUrl(roomNo: string) {
        if (typeof window === 'undefined') return '';
        return `${window.location.origin}/guest/${roomNo}`;
    }

    function handlePrintQR() {
        if (!selectedRoom) return;
        const canvas = document.getElementById(`qr-code-${selectedRoom.roomNo}`) as HTMLCanvasElement;
        if (!canvas) return;

        const url = canvas.toDataURL();
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        printWindow.document.write(`
            <html>
                <head>
                    <title>Room ${selectedRoom.roomNo} - Guest Portal QR</title>
                    <style>
                        body { 
                            display: flex; 
                            flex-direction: column; 
                            align-items: center; 
                            justify-content: center; 
                            height: 100vh; 
                            font-family: sans-serif;
                            background: white;
                            color: black;
                        }
                        .container { text-align: center; border: 2px solid #000; padding: 3rem; border-radius: 2rem; }
                        h1 { font-size: 3rem; margin-bottom: 0.5rem; }
                        p { font-size: 1.5rem; color: #666; margin-bottom: 2rem; }
                        img { width: 400px; height: 400px; }
                        .footer { margin-top: 2rem; font-size: 1rem; color: #999; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>Room ${selectedRoom.roomNo}</h1>
                        <p>Scan to access Guest Services</p>
                        <img src="${url}" />
                        <div class="footer">Host Haven Management System</div>
                    </div>
                    <script>
                        window.onload = () => {
                            window.print();
                            window.onafterprint = () => window.close();
                        };
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex-center">
                <p style={{ color: 'var(--foreground-muted)' }}>Loading rooms...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen" style={{ padding: "2rem" }}>
            <header className="container" style={{ marginBottom: "3rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <Link
                        href="/dashboard"
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "2.5rem",
                            height: "2.5rem",
                            borderRadius: "50%",
                            backgroundColor: "var(--surface)",
                            color: "var(--foreground-muted)",
                            transition: "background 0.2s",
                        }}
                    >
                        ←
                    </Link>
                    <div>
                        <h1 style={{ fontSize: "2rem" }}>Room Availability</h1>
                        <p style={{ color: "var(--foreground-muted)", fontSize: "0.9rem" }}>
                            {availableCount} of {totalRooms} rooms available
                        </p>
                    </div>
                </div>
            </header>

            <main className="container">
                {/* Room Status Legend */}
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', fontSize: '0.9rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--secondary)' }}></div>
                        Available
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#f43f5e' }}></div>
                        Occupied
                    </span>
                </div>

                {/* Room Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                    gap: '1.5rem',
                    width: '100%'
                }}>
                    {rooms.map((room, index) => (
                        <div
                            key={room.roomNo}
                            className="glass-panel animate-fade-in"
                            onClick={() => handleRoomClick(room)}
                            style={{
                                padding: '1.5rem',
                                textAlign: 'center',
                                borderTop: `4px solid ${room.isAvailable ? 'var(--secondary)' : '#f43f5e'}`,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.75rem',
                                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                animationDelay: `${index * 50}ms`,
                                minHeight: '140px',
                                cursor: 'pointer'
                            }}
                        >
                            <span style={{ fontSize: '0.75rem', color: 'var(--foreground-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Room
                            </span>
                            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--foreground)' }}>
                                {room.roomNo}
                            </span>

                            {/* Mini QR Icon Hover */}
                            <div className="qr-mini-icon" style={{
                                position: 'absolute',
                                top: '0.75rem',
                                right: '0.75rem',
                                color: 'var(--gold)',
                                opacity: 0.4,
                                transition: 'opacity 0.2s'
                            }}>
                                📱
                            </div>

                            {room.isAvailable ? (
                                <span style={{
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: 'var(--secondary)'
                                }}>
                                    AVAILABLE
                                </span>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                    <span style={{
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        color: '#f43f5e'
                                    }}>
                                        OCCUPIED
                                    </span>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        color: 'var(--foreground-muted)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        padding: '0 0.25rem'
                                    }}>
                                        {room.guestName}
                                    </span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </main>

            {/* Modal for status change confirmation */}
            {selectedRoom && (
                <div
                    onClick={closeModal}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        backdropFilter: 'blur(4px)'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="glass-panel"
                        style={{
                            padding: '2rem',
                            maxWidth: '400px',
                            width: '90%',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.5rem'
                        }}
                    >
                        <div>
                            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                                Room {selectedRoom.roomNo}
                            </h2>
                            <p style={{ color: 'var(--foreground-muted)', fontSize: '0.9rem' }}>
                                Current Status: <span style={{
                                    color: selectedRoom.isAvailable ? 'var(--secondary)' : '#f43f5e',
                                    fontWeight: 600
                                }}>
                                    {selectedRoom.isAvailable ? 'AVAILABLE' : 'OCCUPIED'}
                                </span>
                            </p>
                            {!selectedRoom.isAvailable && selectedRoom.guestName && (
                                <p style={{ color: 'var(--foreground-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                                    Guest: {selectedRoom.guestName}
                                </p>
                            )}
                        </div>

                        <div style={{
                            padding: '1rem',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '0.5rem',
                            border: '1px solid var(--border)'
                        }}>
                            <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                                {selectedRoom.isAvailable ? (
                                    <>Mark this room as <strong style={{ color: '#f43f5e' }}>OCCUPIED</strong>?<br />
                                        <span style={{ fontSize: '0.8rem', color: 'var(--foreground-muted)' }}>
                                            This will create a placeholder booking for a walk-in guest.
                                        </span></>
                                ) : (
                                    <>Mark this room as <strong style={{ color: 'var(--secondary)' }}>AVAILABLE</strong>?<br />
                                        <span style={{ fontSize: '0.8rem', color: 'var(--foreground-muted)' }}>
                                            This will check out the current guest.
                                        </span></>
                                )}
                            </p>
                        </div>

                        {/* QR Code Section */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '1.5rem',
                            backgroundColor: 'white',
                            borderRadius: '1rem',
                            marginTop: '0.5rem'
                        }}>
                            <p style={{ color: '#1e293b', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                Guest Service Portal QR
                            </p>
                            <QRCodeCanvas
                                id={`qr-code-${selectedRoom.roomNo}`}
                                value={getGuestPortalUrl(selectedRoom.roomNo)}
                                size={200}
                                level="H"
                                includeMargin={true}
                                imageSettings={{
                                    src: "/favicon.ico", // Attempt to use favicon if available, otherwise just QR
                                    x: undefined,
                                    y: undefined,
                                    height: 24,
                                    width: 24,
                                    excavate: true,
                                }}
                            />
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handlePrintQR();
                                }}
                                className="btn btn-outline"
                                style={{
                                    borderColor: '#e2e8f0',
                                    color: '#64748b',
                                    fontSize: '0.8rem',
                                    padding: '0.5rem 1rem'
                                }}
                            >
                                🖨️ Print for Room
                            </button>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={handleToggleStatus}
                                disabled={isUpdating}
                                className="btn btn-primary"
                                style={{ flex: 1, padding: '0.75rem' }}
                            >
                                {isUpdating ? 'Updating...' : 'Confirm'}
                            </button>
                            <button
                                onClick={closeModal}
                                disabled={isUpdating}
                                className="btn btn-outline"
                                style={{ padding: '0 1.5rem' }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
