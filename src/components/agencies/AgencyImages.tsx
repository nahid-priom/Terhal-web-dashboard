'use client';

import Image from 'next/image';
import React, { useEffect, useId, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import Cropper, { Area } from 'react-easy-crop';
import { Label } from '../common/label';

type UploadFn = (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void
) => Promise<void> | void;

type UploadFileFn = (
    file: File,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void
) => Promise<void> | void;

type AgencyImagesProps = {
    t: any;

    // avatar
    avatarId: string;
    avatarPreview?: string;
    setAvatarId: (val: string) => void;
    setAvatarPreview?: (val: string) => void;

    // banner
    bannerId: string;
    bannerPreview?: string;
    setBannerId: (val: string) => void;
    setBannerPreview?: (val: string) => void;

    uploadAvatar: UploadFn;

    // required for banner cropping flow (cropped file)
    uploadBannerFile: UploadFileFn;

    maxSizeMB?: number;
    bannerClassName?: string;
};

function createImage(src: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = src;
    });
}

async function getCroppedBlob(imageSrc: string, cropPixels: Area): Promise<Blob> {
    const image = await createImage(imageSrc);

    // Export at the cropped size (no forced 800x400)
    const outW = Math.max(1, Math.round(cropPixels.width));
    const outH = Math.max(1, Math.round(cropPixels.height));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');

    // react-easy-crop gives cropPixels in NATURAL image pixel units already.
    ctx.drawImage(
        image,
        cropPixels.x,
        cropPixels.y,
        cropPixels.width,
        cropPixels.height,
        0,
        0,
        outW,
        outH
    );

    return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
            'image/jpeg',
            0.92
        );
    });
}

export default function AgencyImages({
    t,

    avatarPreview,
    setAvatarId,
    setAvatarPreview,
    uploadAvatar,

    bannerPreview,
    setBannerId,
    setBannerPreview,
    uploadBannerFile,

    maxSizeMB = 5,
    bannerClassName = 'h-[400px] w-full max-w-[800px]',
}: AgencyImagesProps) {
    const avatarInputId = useId();
    const bannerInputId = useId();

    const [internalAvatarPreview, setInternalAvatarPreview] = useState('');
    const [internalBannerPreview, setInternalBannerPreview] = useState('');

    const effectiveAvatarPreview = avatarPreview ?? internalAvatarPreview;
    const effectiveBannerPreview = bannerPreview ?? internalBannerPreview;

    // Crop modal state
    const [isCropOpen, setIsCropOpen] = useState(false);
    const [bannerSrc, setBannerSrc] = useState<string>(''); // blob url for cropper
    const bannerSrcRef = useRef<string>(''); // track latest for cleanup

    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    // ✅ NEW (minimal): dynamic aspect so ANY banner size (including panoramic) is accepted
    const [bannerAspect, setBannerAspect] = useState<number>(2); // fallback

    // Keep ref updated so we can cleanup reliably
    useEffect(() => {
        bannerSrcRef.current = bannerSrc;
    }, [bannerSrc]);

    // Cleanup blob URLs on unmount
    useEffect(() => {
        return () => {
            if (internalAvatarPreview?.startsWith('blob:')) URL.revokeObjectURL(internalAvatarPreview);
            if (internalBannerPreview?.startsWith('blob:')) URL.revokeObjectURL(internalBannerPreview);
            if (bannerSrcRef.current?.startsWith('blob:')) URL.revokeObjectURL(bannerSrcRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const prev = effectiveAvatarPreview;
        if (!avatarPreview && prev?.startsWith('blob:')) URL.revokeObjectURL(prev);

        await uploadAvatar(e, setAvatarPreview ?? setInternalAvatarPreview, setAvatarId);
        e.target.value = '';
    };

    const openBannerCropper = async (file: File) => {
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > maxSizeMB) {
            return;
        }

        const tempUrl = URL.createObjectURL(file);

        // ✅ NEW (minimal): set crop aspect to the image's natural ratio
        // so wide/short banners (like yours) are accepted and cropper behaves correctly.
        try {
            const img = await createImage(tempUrl);
            const ratio = img.naturalWidth / img.naturalHeight;
            if (Number.isFinite(ratio) && ratio > 0) {
                setBannerAspect(ratio);
            }
        } catch {
            URL.revokeObjectURL(tempUrl);
            return;
        }

        // replace previous bannerSrc
        if (bannerSrcRef.current?.startsWith('blob:')) URL.revokeObjectURL(bannerSrcRef.current);

        // reuse tempUrl as bannerSrc (it is a valid blob)
        setBannerSrc(tempUrl);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setIsCropOpen(true);
    };

    const handleBannerPick = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        openBannerCropper(file);
        e.target.value = '';
    };

    const closeCrop = () => {
        setIsCropOpen(false);
        if (bannerSrcRef.current?.startsWith('blob:')) URL.revokeObjectURL(bannerSrcRef.current);
        setBannerSrc('');
        setCroppedAreaPixels(null);
        setZoom(1);
        setCrop({ x: 0, y: 0 });
    };

    const onCropComplete = (_: Area, croppedPixels: Area) => {
        setCroppedAreaPixels(croppedPixels);
    };

    const saveCroppedBanner = async () => {
        if (!bannerSrc || !croppedAreaPixels) return;

        try {
            const blob = await getCroppedBlob(bannerSrc, croppedAreaPixels);
            const croppedFile = new File([blob], `banner-cropped-${Date.now()}.jpg`, {
                type: 'image/jpeg',
            });

            // preview immediately (parent or internal)
            const prev = effectiveBannerPreview;
            if (!bannerPreview && prev?.startsWith('blob:')) URL.revokeObjectURL(prev);

            const previewUrl = URL.createObjectURL(croppedFile);
            (setBannerPreview ?? setInternalBannerPreview)(previewUrl);

            // upload cropped file
            await uploadBannerFile(croppedFile, setBannerPreview ?? setInternalBannerPreview, setBannerId);

            closeCrop();
        } catch {
            alert('Failed to crop/upload banner.');
        }
    };

    return (
        <div>
            {/* Avatar */}
            <div className="relative mb-6 size-[120px]">
                <Image
                    src={effectiveAvatarPreview || '/images/no-image-placeholder.jpg'}
                    alt="avatar upload"
                    height={120}
                    width={120}
                    className="size-full rounded-full border border-[#E7E7E7] object-cover"
                />

                <input
                    onChange={handleAvatarChange}
                    type="file"
                    hidden
                    id={avatarInputId}
                    accept="image/png, image/jpeg, image/jpg"
                />

                <Label
                    className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-1 ltr:right-1 rtl:left-1"
                    htmlFor={avatarInputId}
                >
                    <Camera color="white" />
                </Label>
            </div>

            {/* Banner */}
            <div className={`relative mb-6 rounded-lg border border-[#E7E7E7] bg-gray-200 ${bannerClassName}`}>
                {effectiveBannerPreview ? (
                    <Image src={effectiveBannerPreview} alt="banner upload" fill className="rounded-lg object-fill" />
                ) : (
                    <div className="flex size-full items-center justify-center text-gray-500">
                        {t('common.buttons.click_to_upload_banner')}
                    </div>
                )}

                <input
                    onChange={handleBannerPick}
                    type="file"
                    hidden
                    id={bannerInputId}
                    accept="image/png, image/jpeg, image/jpg"
                />

                <Label
                    className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-2 rtl:left-2"
                    htmlFor={bannerInputId}
                >
                    <Camera color="white" />
                </Label>
            </div>

            {/* Crop modal */}
            {isCropOpen && bannerSrc && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-4xl rounded-2xl bg-white p-4">
                        <div className="mb-3 flex items-center justify-between">
                            <div className="text-sm font-medium">{t?.('common.buttons.crop_banner') ?? 'Crop banner'}</div>

                            <button type="button" onClick={closeCrop} className="rounded-md p-2 hover:bg-gray-100">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div
                            className="relative w-full overflow-hidden rounded-xl bg-black"
                            // ✅ NEW (minimal): match viewport to the image ratio so panoramic banners render correctly
                            style={{ aspectRatio: `${bannerAspect} / 1` }}
                        >
                            <Cropper
                                image={bannerSrc}
                                crop={crop}
                                zoom={zoom}
                                aspect={bannerAspect}
                                showGrid
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={onCropComplete}
                                objectFit="horizontal-cover"
                            />
                        </div>

                        <div className="mt-4 flex items-center gap-3">
                            <span className="text-xs text-gray-600">Zoom</span>
                            <input
                                type="range"
                                min={1}
                                max={3}
                                step={0.01}
                                value={zoom}
                                onChange={(e) => setZoom(Number(e.target.value))}
                                className="w-full"
                            />
                            <span className="text-xs tabular-nums text-gray-600">{zoom.toFixed(2)}×</span>
                        </div>

                        <div className="mt-4 flex justify-end gap-2">
                            <button type="button" onClick={closeCrop} className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
                                {t?.('common.buttons.cancel') ?? 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={saveCroppedBanner}
                                className="rounded-lg bg-7cb-500 px-4 py-2 text-sm text-white hover:opacity-90"
                            >
                                {t?.('common.buttons.save') ?? 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
