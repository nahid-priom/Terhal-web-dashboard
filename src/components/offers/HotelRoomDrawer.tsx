import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/common/button';
import { Spinner } from '@/components/common/loading';
import { useHotelRooms, IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { formatDateToLocalISOString } from '@/utils/dateUtils';
import { Check, Edit } from 'lucide-react';
import { CloseCircle } from '../icons';
import { extractNumber } from '@/utils/Helpers';

interface HotelRoomDrawerProps {
    isOpen: boolean;
    onClose: (open: boolean) => void;
    position?: 'left' | 'right';
    title?: string;
    hotelId: string;
    hotelName: string;
    startDate?: Date;
    endDate?: Date;
    onRoomSelect: (room: IHotelRoom[]) => void;
    locale: string;
    initialSelectedRooms: IHotelRoom[];
    onHotelSelect?: (hotel: any) => void;
    fromCity?: string;
    toCity?: string;
}

const HotelRoomDrawer: React.FC<HotelRoomDrawerProps> = ({
    isOpen,
    onClose,
    position = 'right',
    title,
    hotelId,
    hotelName,
    startDate,
    endDate,
    onRoomSelect,
    initialSelectedRooms,
    onHotelSelect,
}) => {
    const [selectedRooms, setSelectedRooms] = useState<IHotelRoom[]>([]);
    const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});
    const t = useTranslations('translations');
    const [isEditing, setIsEditing] = useState<any>(null);

    const checkInDate = startDate ? formatDateToLocalISOString(new Date(startDate)) : '';
    const checkOutDate = endDate ? formatDateToLocalISOString(new Date(endDate)) : '';
    const [isEditingSize, setIsEditingSize] = useState<string | null>(null);

    const { data: roomsData, isLoading, error, refetch: refetchRooms } = useHotelRooms(
        hotelId,
        checkInDate,
        checkOutDate,
        isOpen
    );

    // ✅ helper: normalize any roomSize into numeric string (so it’s editable & saved consistently)
    const normalizeRoomSize = (roomSize?: string | null) => {
        if (roomSize == null) return '';
        const extracted = extractNumber(roomSize);
        if (typeof extracted === 'number') return String(extracted);
        // fallback: keep only digits if extractNumber returned non-number
        return String(roomSize).replace(/[^0-9]/g, '');
    };

    useEffect(() => {
        if (!isOpen) return;

        setExpandedFacilities({});

        // ✅ IMPORTANT FIX:
        // Normalize restored selected rooms so existing roomSize is editable and persists.
        const normalizedInitial = (initialSelectedRooms || []).map((r) => {
            const normalized = normalizeRoomSize(r.roomSize ?? '');
            return normalized !== '' ? { ...r, roomSize: normalized } : r;
        });

        setSelectedRooms(normalizedInitial);
    }, [isOpen, hotelId, initialSelectedRooms]);

    /**  Toggle selection for a single room */

    //agency can update rooms names upon selecting them
    const handleRoomNameChange = (id: string, newName: string) => {
        setSelectedRooms((prev) => prev.map((r) => (r.id === id ? { ...r, roomName: newName } : r)));
    };

    const handleRoomSizeChange = (id: string, value: string) => {
        setSelectedRooms((prev) =>
            prev.map((room) => (room.id === id ? { ...room, roomSize: value } : room))
        );
    };

    const handleRoomClick = (clickedRoom: IHotelRoom) => {
        const exists = selectedRooms.find((r) => r.id === clickedRoom.id);
        if (exists) {
            setSelectedRooms(selectedRooms.filter((r) => r.id !== clickedRoom.id));
        } else {
            // If the API room has roomSize, keep it as initial value so it is editable & saved.
            const normalizedRoomSize = normalizeRoomSize(clickedRoom.roomSize ?? '');
            const nextRoom: IHotelRoom =
                !clickedRoom.roomSize
                    ? clickedRoom
                    : { ...clickedRoom, roomSize: normalizedRoomSize || clickedRoom.roomSize };

            setSelectedRooms([...selectedRooms, nextRoom]);
        }
    };

    /**  Expand/collapse facilities list */
    const toggleFacilities = (index: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedFacilities((prev) => ({
            ...prev,
            [index]: !prev[index],
        }));
    };

    /**  Save selection and close drawer */
    const handleSave = () => {
        if (selectedRooms.length > 0) {
            onRoomSelect([...selectedRooms]);
            onClose(false);
        }
    };

    /**  Go back to hotel list */
    const handleBack = () => {
        setSelectedRooms([]);
        onClose(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Overlay */}
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => onClose(false)} />

            {/* Drawer */}
            <div
                className={`fixed top-3 rounded-lg py-4 ${position === 'left' ? 'left-2' : 'right-2'
                    } w-[96%] overflow-auto bg-white shadow-lg lg:h-[95%] lg:w-[50%] xl:w-2/5`}
            >
                <div className="flex h-full flex-col justify-between p-4">
                    <div>
                        {title && <div className="mb-4 text-lg font-medium">{title}</div>}

                        {/* Hotel info */}
                        <div className="mb-4 rounded-lg bg-gray-50 p-4">
                            <div className="mb-2">
                                <div className="text-base font-medium">{t('components.table.fields.hotel')}</div>
                                <div className="font-medium text-sm text-gray-400">{hotelName}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <div className="text-base font-medium">{t('components.table.fields.start_date')}</div>
                                    <div className="font-medium text-sm text-gray-400">{checkInDate}</div>
                                </div>
                                <div>
                                    <div className="text-base font-medium">{t('components.table.fields.end_date')}</div>
                                    <div className="font-medium text-sm text-gray-400">{checkOutDate}</div>
                                </div>
                            </div>
                        </div>

                        {/* Rooms list */}
                        <div className="mb-3">
                            <h3 className="mb-3 text-base font-medium">{t('components.table.fields.available_rooms')}</h3>

                            {isLoading ? (
                                <div className="flex h-[70vh]  items-center justify-center">
                                    <Spinner />
                                </div>
                            ) : error ? (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                                    <p className="mb-2 font-medium">{t('components.table.fields.no_rooms_available')}</p>
                                    <button
                                        onClick={handleBack}
                                        className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-700 hover:bg-amber-200"
                                    >
                                        {t('components.table.fields.change_hotel')}
                                    </button>
                                </div>
                            ) : !roomsData || roomsData.rooms.length === 0 ? (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                                    <p className="mb-2 font-medium">{t('components.table.fields.no_rooms_available')}</p>
                                    <button
                                        onClick={handleBack}
                                        className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-700 hover:bg-amber-200"
                                    >
                                        {t('components.table.fields.change_hotel')}
                                    </button>
                                </div>
                            ) : (
                                <div className="h-fit space-y-4 p-3 rounded-lg shadow-md border">
                                    {roomsData?.rooms?.map((room: IHotelRoom, index: number) => {
                                        const isSelected = selectedRooms.some((r) => r?.id === room?.id);

                                        const selectedRoom = selectedRooms.find((r) => r.id === room.id);

                                        // normalize both
                                        const apiRoomSizeValue = normalizeRoomSize(room.roomSize ?? '');
                                        const selectedRoomSizeValue = normalizeRoomSize(selectedRoom?.roomSize ?? '');

                                        // IMPORTANT: if selected, always use selectedRooms value (even if empty)
                                        const roomSizeValue = isSelected ? selectedRoomSizeValue : apiRoomSizeValue;


                                        return (
                                            <div
                                                key={`${room?.id ?? 'room'}-${index}`}
                                                className={`cursor-pointer overflow-hidden rounded-2xl border transition-all shadow-md duration-300 hover:bg-[#ebf9fa] hover:border-[#5E9EA6] ${isSelected
                                                    ? 'border-[#5E9EA6] bg-[#ebf9fa]'
                                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                                    }`}
                                                onClick={() => handleRoomClick(room)}
                                            >
                                                <div className="flex flex-col sm:flex-row justify-center items-start gap-2 p-3">
                                                    <div className="relative mb-3 h-32 w-full overflow-hidden rounded-2xl sm:mb-0 sm:w-1/3 flex justify-center">
                                                        {room.photos?.length > 0 ? (
                                                            <img
                                                                src={room.photos[0]?.url || ''}
                                                                alt={room.roomName}
                                                                className="h-full w-full object-cover rounded-lg"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center bg-gray-100">
                                                                <span className="text-gray-400">
                                                                    {t('components.table.fields.no_image_available')}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 p-3 sm:p-0">
                                                        {isSelected ? (
                                                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                                <input
                                                                    value={selectedRooms.find((r) => r.id === room.id)?.roomName ?? ''}
                                                                    onChange={(e) => handleRoomNameChange(room?.id ?? '', e.target.value)}
                                                                    className={`w-full rounded-lg px-2 py-1 text-sm bg-transparent
                ${isEditing === room.id ? 'border border-gray-400' : 'border border-transparent'}
                focus:outline-none`}
                                                                    placeholder="Room name"
                                                                />

                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        const currentValue = selectedRooms.find((r) => r.id === room.id)?.roomName ?? '';
                                                                        const originalValue = room.roomName;

                                                                        if (isEditing === room.id) {
                                                                            setIsEditing(null);
                                                                        } else {
                                                                            setIsEditing(room.id);
                                                                        }

                                                                        if (currentValue.trim() === '') {
                                                                            handleRoomNameChange(room.id ?? '', originalValue);
                                                                        }
                                                                    }}
                                                                    className="text-gray-400 hover:text-gray-600 text-lg"
                                                                >
                                                                    {(selectedRooms.find((r) => r.id === room.id)?.roomName ?? '') !== room.roomName ? (
                                                                        <div className="rounded-md flex border-2 border-gray-300">
                                                                            <Check />
                                                                        </div>
                                                                    ) : (
                                                                        <Edit size={28} />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <h4 className="text-base font-medium text-[#1A1A1E]">{room.roomName}</h4>
                                                        )}

                                                        <div className="mb-3 flex flex-wrap gap-2">
                                                            {room.isRefundable && (
                                                                <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                                                    {t('components.table.fields.refundable')}
                                                                </span>
                                                            )}
                                                            {room.isBestDeal && (
                                                                <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
                                                                    {t('components.table.fields.best_deal')}
                                                                </span>
                                                            )}

                                                            {/* Room Size */}
                                                            {isSelected ? (
                                                                <div
                                                                    className="flex items-center gap-2 mt-1 w-full"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <div className="flex items-center gap-1 w-full">
                                                                        <span className="text-sm text-gray-600 min-w-[86px]">Room size : </span>
                                                                        <input
                                                                            type="number"
                                                                            value={roomSizeValue}
                                                                            onChange={(e) => {
                                                                                const onlyNumbers = e.target.value.replace(/[^0-9]/g, '');
                                                                                handleRoomSizeChange(room.id ?? '', onlyNumbers);
                                                                            }}
                                                                            className={`rounded-lg px-2 py-1 text-sm bg-transparent
    ${!room.roomSize ? 'border border-gray-400' : 'border border-transparent'}
    focus:outline-none focus:border-none w-[70px]`}
                                                                            placeholder="Size"
                                                                        />


                                                                        <span className="text-gray-600 text-sm whitespace-nowrap">m2</span>
                                                                    </div>

                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();

                                                                            const currentValue =
                                                                                selectedRooms.find((r) => r.id === room.id)?.roomSize ?? `${roomSizeValue}`;

                                                                            const originalValue = room.roomSize ?? '';

                                                                            if (isEditingSize === room.id) {
                                                                                setIsEditingSize(null);
                                                                            } else {
                                                                                setIsEditingSize(room.id ?? '');
                                                                            }

                                                                            if (currentValue.trim() === '') {
                                                                                handleRoomSizeChange(room.id ?? '', originalValue);
                                                                            }
                                                                        }}
                                                                        className="text-gray-400 hover:text-gray-600 text-lg"
                                                                    >
                                                                        {normalizeRoomSize(selectedRooms.find((r) => r.id === room.id)?.roomSize ?? '') !==
                                                                            normalizeRoomSize(room.roomSize ?? '') ? (
                                                                            <div className="rounded-md flex border-2 border-gray-300">
                                                                                <Check />
                                                                            </div>
                                                                        ) : (
                                                                            <Edit size={28} />
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                room.roomSize && (
                                                                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 mt-2">
                                                                        {room.roomSize}
                                                                    </span>
                                                                )
                                                            )}
                                                        </div>

                                                        {room.bedTypes?.length > 0 && (
                                                            <div className="mb-2 flex flex-wrap gap-1">
                                                                {room.bedTypes.map((bed, i) => (
                                                                    <span key={i} className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                                                        {bed.count} × {bed.name}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {room.facilities?.length > 0 && (
                                                            <div className="mb-2">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {(expandedFacilities[index] ? room.facilities : room.facilities.slice(0, 3)).map(
                                                                        (f, i) => (
                                                                            <span key={i} className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                                                                {f.name}
                                                                            </span>
                                                                        )
                                                                    )}
                                                                </div>
                                                                {room.facilities.length > 3 && (
                                                                    <button
                                                                        onClick={(e) => toggleFacilities(index, e)}
                                                                        type="button"
                                                                        className="mt-2 text-xs font-medium text-[#5E9EA6] hover:underline"
                                                                    >
                                                                        {expandedFacilities[index]
                                                                            ? t('components.table.fields.show_less')
                                                                            : `${t('components.table.fields.see_all')} ${room.facilities.length} ${t(
                                                                                'components.table.fields.facilities'
                                                                            )}`}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Buttons */}
                        <div className="my-2 flex gap-4 h-[10vh]">
                            <Button type="button" className="w-1/2" size="xl" variant="outline" onClick={handleBack}>
                                {t('common.buttons.back')}
                            </Button>
                            <Button
                                type="button"
                                className="w-1/2"
                                size="xl"
                                disabled={selectedRooms.length === 0}
                                onClick={handleSave}
                            >
                                {t('common.buttons.save')}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelRoomDrawer;
