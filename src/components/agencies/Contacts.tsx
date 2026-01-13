import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Label } from '../common/label';
import { Input } from '../common/input';
import { EditProfileFormValues } from '../profile/EditProfileForm';

function Contacts() {
    const {
        register,
        formState: { errors },
    } = useFormContext<EditProfileFormValues>();

    return (
        <div>
            <Label className="mb-2 block text-xl">Contacts</Label>

            {/* Manager */}
            <div className="flex flex-col gap-2 mb-4">
                <label className="text-sm font-normal">Manager</label>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3 w-full pb-2 border-b">
                    <Input
                        {...register('contacts.0.name')}
                        placeholder="Name"
                    />
                    <Input
                        {...register('contacts.0.email')}
                        placeholder="Email"
                        type="email"
                    />
                </div>

                {errors.contacts?.[0]?.email && (
                    <p className="text-sm text-red-500">
                        {errors.contacts[0].email.message}
                    </p>
                )}
            </div>

            {/* Finance */}
            <div className="flex flex-col gap-2 mb-4">
                <label className="text-sm font-normal">Finance</label>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3 w-full pb-2 border-b">
                    <Input
                        {...register('contacts.1.name')}
                        placeholder="Name"
                    />
                    <Input
                        {...register('contacts.1.email')}
                        placeholder="Email"
                        type="email"
                    />
                </div>

                {errors.contacts?.[1]?.email && (
                    <p className="text-sm text-red-500">
                        {errors.contacts[1].email.message}
                    </p>
                )}
            </div>

            {/* Emergency */}
            <div className="flex flex-col gap-2">
                <label className="text-sm font-normal">Emergency</label>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3 w-full pb-2 border-b">
                    <Input
                        {...register('contacts.2.name')}
                        placeholder="Name"
                    />
                    <Input
                        {...register('contacts.2.email')}
                        placeholder="Email"
                        type="email"
                    />
                </div>

                {errors.contacts?.[2]?.email && (
                    <p className="text-sm text-red-500">
                        {errors.contacts[2].email.message}
                    </p>
                )}
            </div>
        </div>
    );
}

export default Contacts;
