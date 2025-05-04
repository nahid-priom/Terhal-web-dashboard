import React from 'react';
import SelectedRoomCard from './SelectedRoomCard';

export default function SelectedRoomsList({
    rooms,
    title = 'Selected Rooms',
}: {
    rooms: any[];
    title?: string;
}) {
    if (!rooms || rooms.length === 0) {
        return (
            <div className="rounded-lg bg-gray-50 p-6 text-center">
                <p className="text-gray-500">No rooms selected</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-medium text-gray-800">{title}</h2>
            <div className="space-y-3">
                {rooms.map((room, index) => (
                    <SelectedRoomCard key={room.id || index} room={room} />
                ))}
            </div>
        </div>
    );
} 