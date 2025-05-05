import React from 'react';

export default function SelectedRoomCard({
    room,
}: {
    room?: any;
}) {
    return (
        <div className="rounded-2xl border border-[#E7E7E7] bg-white p-4 mb-4 shadow-sm">
            <div className="flex flex-col sm:flex-row">
                {/* Room Image Gallery */}
                <div className="sm:w-1/3 mb-4 sm:mb-0">
                    {room?.images && room.images.length > 0 ? (
                        <div className="relative h-40 overflow-hidden rounded-lg">
                            <img
                                className="h-full w-full object-cover"
                                src={room.images[0]}
                                alt={room?.name || 'Room'}
                            />
                            {room.images.length > 1 && (
                                <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full">
                                    +{room.images.length - 1}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-40 w-full overflow-hidden rounded-lg bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">No image available</span>
                        </div>
                    )}
                </div>

                {/* Room Details */}
                <div className="sm:w-2/3 sm:pl-4">
                    {/* Room Name */}
                    <h3 className="text-lg font-medium text-[#353535]">{room?.name || 'Room'}</h3>

                    {/* Room Type Badge */}
                    {room?.type && (
                        <div className="mt-2">
                            <span className="rounded-full bg-[#E6F2F3] px-3 py-1 text-sm text-[#5E9EA6] font-medium">
                                {room.type}
                            </span>
                        </div>
                    )}

                    {/* Room Facilities */}
                    {room?.facilities && room.facilities.length > 0 && (
                        <div className="mt-3">
                            <div className="text-sm text-gray-600 mb-1">Room Facilities:</div>
                            <div className="flex flex-wrap gap-2">
                                {room.facilities.map((facility: string, index: number) => (
                                    <span
                                        key={index}
                                        className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                    >
                                        {facility}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Additional Info */}
                    <div className="mt-3 flex flex-wrap gap-3">
                        {room?.maxOccupancy && (
                            <span className="flex items-center text-xs text-gray-600">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {room.maxOccupancy} {room.maxOccupancy > 1 ? 'persons' : 'person'}
                            </span>
                        )}

                        {room?.roomSize && (
                            <span className="flex items-center text-xs text-gray-600">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
                                </svg>
                                {room.roomSize}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
} 