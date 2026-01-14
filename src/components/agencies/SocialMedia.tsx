import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Label } from '../common/label';
import { Input } from '../common/input';
import { EditProfileFormValues } from '../profile/EditProfileForm';

function SocialMedia() {
    const {
        register,
        formState: { errors },
    } = useFormContext<EditProfileFormValues>();

    return (
        <div className="my-6 flex flex-col gap-4 w-2/3">
            <Label className="mb-2 block text-xl">
                Social media accounts
            </Label>

            {/* Instagram */}
            <div className="flex flex-col gap-1 pb-4 border-b w-full">
                <label>Instagram Account</label>
                <Input
                    {...register('socialMedia.instagram')}
                    placeholder="Instagram"
                />
                {errors.socialMedia?.instagram && (
                    <p className="text-sm text-red-500">
                        {errors.socialMedia.instagram.message}
                    </p>
                )}
            </div>

            {/* Meta */}
            <div className="flex flex-col gap-1 pb-4 border-b w-full">
                <label>Meta Account</label>
                <Input
                    {...register('socialMedia.meta')}
                    placeholder="Meta"
                />
                {errors.socialMedia?.meta && (
                    <p className="text-sm text-red-500">
                        {errors.socialMedia.meta.message}
                    </p>
                )}
            </div>

            {/* Snapchat */}
            <div className="flex flex-col gap-1 pb-4 border-b w-full">
                <label>Snapchat Account</label>
                <Input
                    {...register('socialMedia.snapchat')}
                    placeholder="Snapchat"
                />
                {errors.socialMedia?.snapchat && (
                    <p className="text-sm text-red-500">
                        {errors.socialMedia.snapchat.message}
                    </p>
                )}
            </div>

            {/* TikTok */}
            <div className="flex flex-col gap-1 pb-4 border-b w-full">
                <label>Tiktok Account</label>
                <Input
                    {...register('socialMedia.tiktok')}
                    placeholder="Tiktok"
                />
                {errors.socialMedia?.tiktok && (
                    <p className="text-sm text-red-500">
                        {errors.socialMedia.tiktok.message}
                    </p>
                )}
            </div>
        </div>
    );
}

export default SocialMedia;
