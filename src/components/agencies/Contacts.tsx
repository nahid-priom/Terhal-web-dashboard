import React, { useEffect, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Label } from '../common/label';
import { Input } from '../common/input';
import { EditProfileFormValues } from '../profile/EditProfileForm';
import PhoneInput from '../common/phoneInput';

function Contacts() {
    const {
        register,
        watch,
        setValue,
        formState: { errors },
    } = useFormContext<EditProfileFormValues>();

    // Local phone state per contact index
    const [phones, setPhones] = useState<Record<number, string>>({});

    const contacts = watch('contacts');

    // Sync phone values from form -> local state
    useEffect(() => {
        contacts?.forEach((contact, index) => {
            if (contact?.phone && phones[index] !== contact.phone) {
                setPhones((prev) => ({
                    ...prev,
                    [index]: contact.phone!,
                }));
            }
        });
    }, [contacts]);

    const handlePhoneChange = (index: number, value: string) => {
        setPhones((prev) => ({ ...prev, [index]: value }));
        setValue(`contacts.${index}.phone`, value, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    const renderContact = (index: number, label: string) => (
        <div className="flex flex-col gap-2 mb-4 w-full" key={index}>
            <label className="text-sm font-normal">{label}</label>

            {/* Name & Email */}
            <div className="grid grid-cols-1 gap-2 md:grid-cols-3 pb-2 border-b w-full items-center">
                <Input
                    {...register(`contacts.${index}.name`)}
                    placeholder="Name"
                    containerClassName='h-[60px]'
                />
                <Input
                    {...register(`contacts.${index}.email`)}
                    placeholder="Email"
                    type="email"
                    containerClassName='h-[60px]'
                />
                {/* Phone */}


                <PhoneInput
                    value={phones[index] ?? ''}
                    onChange={(val) => handlePhoneChange(index, val)}
                    name={`contacts.${index}.phone`}
                    placeholder="Phone Number"
                    showAllCountries={true}
                    errorMessage={errors.contacts?.[index]?.phone?.message}
                    className="rtl:font-english-medium py-1"
                />

            </div>

            {/* Email error */}
            {errors.contacts?.[index]?.email && (
                <p className="text-sm text-red-500">
                    {errors.contacts[index]?.email?.message}
                </p>
            )}


        </div>
    );

    return (
        <div>
            <Label className="mb-2 block text-xl">Contacts</Label>

            {renderContact(0, 'Manager')}
            {renderContact(1, 'Finance')}
            {renderContact(2, 'Emergency')}
        </div>
    );
}

export default Contacts;
