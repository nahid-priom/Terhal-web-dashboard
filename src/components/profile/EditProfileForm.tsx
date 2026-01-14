'use client';
import { FloatingInput } from '@/components/common/floatingInput';
import { useAgency } from '@/components/hooks/agencies/useAgency';
import { useMeSimple } from '@/components/hooks/auth/useMeSimple';
import { toast } from '@/components/hooks/common/use-toast';
import { useUpdateProfile } from '@/components/hooks/profile/useUpdateProfile';
import EditAgencySchema from '@/validations/EditAgencySchema';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';

import { Eye, LucideEyeOff, Plus, Trash2 } from 'lucide-react';
import { Button } from '../common/button';
import { Input } from '../common/input';
import { Label } from '../common/label';
import { Spinner } from '../common/loading';
import PhoneInput from '../common/phoneInput';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera } from '../icons';
import AgencyStatus from '../unauth/common/AgencyStatus';
import Link from 'next/link';
import { Checkbox } from '../common/checkbox';
import { ExtraUsers } from '@/apis/users';
import Contacts from '../agencies/Contacts';
import SocialMedia from '../agencies/SocialMedia';

interface EditProfileFormProps {
    locale: string;
}
export type ContactItem = {
    type: string;
    name: string;
    email: string;
    phone?: string;
};

export type SocialMedia = {
    instagram: string;
    meta: string;
    snapchat: string;
    tiktok: string;
};

export type EditProfileFormValues = {
    firstName: string;
    lastName: string;

    extraEmails: string[];   // MUST be non-optional

    phone: string;
    email: string;

    agencyName: string;
    username: string;

    role: string;
    status: string;

    avatar: string;
    banner: string;
    description: string;

    password: string;
    confirmPassword: string;

    isOnline: boolean;

    licenseNumber: string;
    ibanNumber: string;
    companyAddress: string;
    companyCity: string;
    companyStreet: string;
    companyZIP: string;
    contacts: { type: string, name: string, email: string, phone: string }[];
    socialMedia: {
        instagram: string,
        meta: string,
        snapchat: string,
        tiktok: string,
    },
};



const MAX_FILE_SIZE_MB = 5;

export default function EditProfileForm({ locale }: EditProfileFormProps) {
    const { me, loading: userLoading, refetch: refetchMe } = useMeSimple(locale);
    const { data: userData, refetch: refetchAgency } = useAgency(me?.id);
    const updateProfileMutation = useUpdateProfile();
    const { uploadSingle, uploadAgencyBanner } = useFileUpload();
    const [image, setImage] = useState('');
    const [avatar, setAvatar] = useState('');
    const [banner, setBanner] = useState('');
    const [bannerImage, setBannerImage] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [currentPhoneValue, setCurrentPhoneValue] = useState('');
    const [showPasswordFields, setShowPasswordFields] = useState(false);
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
    const initialLoadRef = useRef(false);
    const t = useTranslations('translations');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const form = useForm<EditProfileFormValues>({
        resolver: yupResolver(EditAgencySchema(t)) as any,
        defaultValues: {
            extraEmails: [''],
            role: 'agency',
            status: 'active',

            // add empty defaults for required fields
            firstName: '',
            lastName: '',
            phone: '',
            email: '',
            agencyName: '',
            username: '',
            avatar: '',
            banner: '',
            description: '',
            password: '',
            confirmPassword: '',
            isOnline: false,
            licenseNumber: '',
            companyAddress: '',
            companyCity: '',
            companyStreet: '',
            companyZIP: '',

            contacts: [
                { type: ExtraUsers.MANAGER, name: "", email: "", phone: "" },
                { type: ExtraUsers.FINANCE, name: "", email: "", phone: "" },
                { type: ExtraUsers.EMERGENCY, name: "", email: "", phone: "" }
            ],
            socialMedia: {
                instagram: '',
                meta: '',
                snapchat: '',
                tiktok: '',
            },
        },
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
        clearErrors,
        control,
    } = form;

    const { fields, append, remove } =
        useFieldArray<EditProfileFormValues>({
            control,
            name: "extraEmails" as unknown as never,
        });

    useEffect(() => {
        if (userData && !initialLoadRef.current) {
            initialLoadRef.current = true;

            const formData = {
                agencyName: userData?.agencyName || '',
                username: userData?.agencyName || '',
                avatar: userData?.avatar?.filePath || '',
                email: userData?.email || '',
                description: userData?.description || '',
                banner: userData?.banner?.filePath || '',
                phone: userData?.phone || '',
                password: '',
                confirmPassword: '',
                isOnline: userData.isOnline,
                companyAddress: userData?.companyAddress || "",
                licenseNumber: userData?.licenseNumber || '',
                status: userData?.status || '',
                extraEmails: userData?.extraEmails?.length
                    ? userData.extraEmails
                    : [],
            };


            reset(formData, { keepErrors: false, keepDirty: false, keepTouched: false });

            setImage(userData?.avatar?.filePath || '');
            setBannerImage(userData?.banner?.filePath || '');
            setAvatar(userData?.avatar?.id || '');
            setBanner(userData?.banner?.id || '');

            if (userData?.phone) {
                setCurrentPhoneValue(userData.phone);
            }

            setTimeout(() => {
                clearErrors();
            }, 200);
        }
    }, [userData, reset, clearErrors]);

    const onSubmit = async (data: any) => {
        try {
            if (!me?.id) {
                toast({ variant: 'error', description: 'User not found.' });
                return;
            }

            if (data.password && data.password !== data.confirmPassword) {
                toast({
                    variant: 'error',
                    description: t('validationMessages.passwordsDoNotMatch'),
                });
                return;
            }

            const avatarToSend = avatar || (userData?.avatar?.id || null);
            const bannerToSend = banner || (userData?.banner?.id || null);

            const filteredContacts =
                (data.contacts || []).filter(
                    (c: any) =>
                        c &&
                        c.name?.trim() &&
                        c.email?.trim() &&
                        (c.phone?.trim()?.length ?? 0) > 5
                );

            const updateData = {
                ...data,
                contacts: filteredContacts,
                agencyName: data.agencyName?.trim(),
                username: data.agencyName?.trim(),
                avatar: avatarToSend,
                banner: bannerToSend,
                firstName: data?.agencyName?.split(" ")[0]?.trim() || "",
                lastName: data?.agencyName?.split(" ")[1]?.trim() || '',
                extraEmails: (data.extraEmails || [])

            };

            delete updateData.confirmPassword;
            if (!data.password) delete updateData.password;

            setIsUpdatingProfile(true);

            updateProfileMutation.mutate(
                { id: me.id, data: updateData },
                {
                    onSettled: async (error) => {
                        if (!error) {
                            setShowPasswordFields(false);
                            setAvatar('');
                            setBanner('');
                            await Promise.all([refetchMe(), refetchAgency()]);
                        }
                        setIsUpdatingProfile(false);
                    }
                }
            );
        } catch (error: any) {
            const backendMessage = error?.response?.data?.message || error?.response?.data?.errors;
            const description = Array.isArray(backendMessage)
                ? backendMessage.join(', ')
                : backendMessage || 'Failed to update agency details.';
            toast({ variant: 'error', description });
        }
    };



    const uploadFile = async (
        e: React.ChangeEvent<HTMLInputElement>,
        setImageCallback: (imageUrl: string) => void,
        setPathCallback: (path: string) => void,
    ) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            const fileSizeMB = file.size / (1024 * 1024);
            if (fileSizeMB > MAX_FILE_SIZE_MB) {
                toast({
                    variant: "error",
                    description: "File size exceeds 5MB. Please upload a smaller file."
                });
                return;
            }
            try {
                setIsUploading(true);
                const formData = new FormData();
                formData.append('file', file);

                // First set the local preview image
                const previewUrl = URL.createObjectURL(file);
                setImageCallback(previewUrl);

                console.log('Uploading file...');
                const uploadResp = await uploadSingle(formData);
                console.log('Upload response:', uploadResp);

                if (uploadResp && uploadResp.id) {
                    console.log('Setting path callback with ID:', uploadResp.id);
                    setPathCallback(uploadResp.id);
                } else {
                    console.error('Upload response missing ID');
                }
            }
            catch (error) {
                console.error('Error uploading file:', error);
                toast({
                    variant: "error",
                    description: "Failed to upload image."
                });
            }
            finally {
                setIsUploading(false);
            }
        }
    };
    const uploadBanner = async (
        e: React.ChangeEvent<HTMLInputElement>,
        setImageCallback: (imageUrl: string) => void,
        setPathCallback: (path: string) => void,
    ) => {
        if (!e.target.files?.[0]) return;

        const file = e.target.files[0];
        const fileSizeMB = file.size / (1024 * 1024);

        if (fileSizeMB > MAX_FILE_SIZE_MB) {
            toast({
                variant: "error",
                description: "File size exceeds 5MB. Please upload a smaller file.",
            });
            return;
        }

        try {
            setIsUploading(true);

            const formData = new FormData();
            formData.append('file', file);

            // Set local preview first
            const previewUrl = URL.createObjectURL(file);
            setImageCallback(previewUrl);

            console.log('Uploading agency banner...');
            const uploadResp = await uploadAgencyBanner(formData); //  Use the new banner upload function
            console.log('Upload response:', uploadResp);

            if (uploadResp?.id) {
                console.log('Setting path callback with ID:', uploadResp.id);
                setPathCallback(uploadResp.id);
            } else {
                console.error('Upload response missing ID');
                toast({
                    variant: "error",
                    description: "Failed to get uploaded file ID.",
                });
            }
        } catch (error) {
            console.error('Error uploading banner:', error);
            toast({
                variant: "error",
                description: "Failed to upload banner.",
            });
        } finally {
            setIsUploading(false);
        }
    };





    useEffect(() => {
        console.log({ userData })
        if (userData && !initialLoadRef.current) {


            initialLoadRef.current = true;
            const manager = userData.contacts?.find(c => c.type == 'manager');
            const finance = userData.contacts?.find(c => c.type == 'finance');
            const emergency = userData.contacts?.find(c => c.type == 'emergency');

            const formData = {
                agencyName: userData?.agencyName || '',
                username: userData?.agencyName || '',
                avatar: userData?.avatar?.filePath || '',
                email: userData?.email || '',
                description: userData?.description || '',
                banner: userData?.banner?.filePath || '',
                phone: userData?.phone || '',
                password: '',
                confirmPassword: '',
                isOnline: userData.isOnline,
                companyAddress: userData?.companyAddress || "",
                // Company / license fields
                licenseNumber: userData?.licenseNumber || '',
                status: userData?.status || '',
                contacts:
                    [{ type: ExtraUsers.MANAGER, name: manager?.name ?? "", email: manager?.email, phone: manager?.phone },
                    { type: ExtraUsers.FINANCE, name: finance?.name ?? "", email: finance?.email ?? "", phone: finance?.phone },
                    { type: ExtraUsers.EMERGENCY, name: emergency?.name ?? "", email: emergency?.email ?? "", phone: emergency?.phone }],
                socialMedia: {
                    snapchat: userData?.socialMedia?.snapchat,
                    meta: userData?.socialMedia?.meta,
                    instagram: userData?.socialMedia?.instagram,
                    tiktok: userData?.socialMedia?.tiktok,
                }
            };

            // Clear any existing errors before reset
            reset(formData, { keepErrors: false, keepDirty: false, keepTouched: false });

            setImage(userData?.avatar?.filePath || '');
            setBannerImage(userData?.banner?.filePath || '');
            setAvatar(userData?.avatar?.id || '');
            setBanner(userData?.banner?.id || '');

            // Ensure phone value is set in state
            if (userData?.phone) {
                setCurrentPhoneValue(userData.phone);
            }

            // Force trigger validation and set values after a short delay to ensure all values are set
            setTimeout(() => {
                // Clear any validation errors that might have appeared during initialization
                clearErrors();

                console.log('Form initialized successfully');
            }, 200);
        }
    }, [userData, reset, clearErrors]); // Re-run when userData changes (first load and user changes)

    const handlePhoneInputChange = (phone: string) => {
        console.log('Phone input changed:', phone);
        // Only update if value has changed to prevent infinite loops
        if (phone !== currentPhoneValue) {
            setCurrentPhoneValue(phone);
            setValue('phone', phone, { shouldValidate: true });
        }
    };

    // Ensure phone value stays in sync - but only when form value changes
    const phoneFormValue = watch('phone');
    useEffect(() => {
        if (phoneFormValue && phoneFormValue !== currentPhoneValue) {
            console.log('Syncing phone value from form to state:', phoneFormValue);
            setCurrentPhoneValue(phoneFormValue);
        }
    }, [phoneFormValue]);

    // Additional effect to ensure phone value is set when userData loads
    useEffect(() => {
        if (userData?.phone && !currentPhoneValue) {
            console.log('Setting phone value from userData:', userData.phone);
            setCurrentPhoneValue(userData.phone);
            // Also set the form value
            setValue('phone', userData.phone, { shouldValidate: false });
        }
    }, [userData?.phone, currentPhoneValue, setValue]);





    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8 relative">
            {/* Loading overlay */}
            {isUpdatingProfile && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
                    <div className="flex flex-col items-center gap-3">
                        <Spinner />
                        <p className="text-sm text-gray-600">{t('common.buttons.saving')}</p>
                    </div>
                </div>
            )}
            <FormProvider {...form}>
                <form
                    action=""
                    className={`w-full space-y-4 ${isUpdatingProfile ? 'pointer-events-none opacity-50' : ''}`}
                    onSubmit={handleSubmit(onSubmit)}
                >

                    <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">

                        <div className="flex gap-3 items-center">
                            <div className="text-lg font-semibold min-w-[150px]">{t('pages.agency.agency_profile')}</div>
                            {userData?.isOnline !== undefined && <AgencyStatus
                                defaultOnline={watch('isOnline')}
                                onChange={(val) => {
                                    // update local state or trigger mutation
                                    setValue('isOnline', val)
                                    console.log({ me })
                                    console.log({ isOnline: watch('isOnline') })
                                }}
                            />}

                            <Button
                                type="submit"
                                disabled={isUploading || updateProfileMutation.isPending}
                            >
                                {updateProfileMutation.isPending ? (
                                    <div className="flex items-center gap-2">
                                        <Spinner />
                                        {t('common.buttons.saving')}
                                    </div>
                                ) : (
                                    t('common.buttons.save')
                                )}
                            </Button>
                            {/* Online/Offline switch */}

                        </div>
                    </div>

                    <div className="w-full lg:w-2/3">
                        {/* Avatar Upload */}
                        <div className="relative mb-6 size-[120px] ">
                            {image ? (
                                <Image
                                    src={image}
                                    alt="upload"
                                    height={100}
                                    width={100}
                                    className="size-full rounded-full border border-[#E7E7E7] object-cover"
                                />
                            ) : (
                                <div className="flex size-full items-center  justify-center rounded-full border border-[#E7E7E7] bg-gray-100">
                                    <p className="text-gray-500 text-center">{t('common.buttons.click_to_upload_icon')}</p>
                                </div>
                            )}
                            <input
                                onChange={e => uploadFile(e, setImage, setAvatar)}
                                type="file"
                                name="file-upload-avatar"
                                hidden
                                id="avatar-image"
                                className="hidden"
                                size={500000}
                                accept="image/png, image/jpeg"
                            />
                            <Label
                                className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-1 ltr:right-1 rtl:left-1"
                                htmlFor="avatar-image"
                            >
                                <Camera />
                            </Label>
                        </div>

                        <div className="mb-4 w-fit gap-2 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                            {t('common.message.formats')}
                        </div>

                        {/* Banner Upload */}
                        <div className="relative mb-6 h-[200px] w-[800px] rounded-lg border border-[#E7E7E7] bg-gray-100">
                            {bannerImage ? (
                                <Image
                                    src={bannerImage}
                                    alt="banner upload"
                                    layout="fill"
                                    objectFit="fill"
                                    className="rounded-lg"
                                />
                            ) : (
                                <div className="flex size-full items-center justify-center text-gray-500">
                                    <p>{t('common.buttons.click_to_upload_banner')}</p>
                                </div>
                            )}
                            <input
                                onChange={e => uploadBanner(e, setBannerImage, setBanner)}
                                type="file"
                                name="file-upload-banner"
                                hidden
                                id="banner-image"
                                className="hidden"
                                size={500000}
                                accept="image/png, image/jpeg"
                            />
                            <Label
                                className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-2 rtl:left-2"
                                htmlFor="banner-image"
                            >
                                <Camera />
                            </Label>
                        </div>

                        <div className="mb-4 w-fit gap-2 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                            {t('common.message.formats')}
                        </div>

                        <div className="mb-4">
                            <FloatingInput
                                label={t('components.table.fields.agency_name')}
                                error={errors?.agencyName?.message}
                                {...register('agencyName')}
                                placeholder="Company name"
                                type="text"
                                locale={locale}
                            />
                        </div>

                        <div className="mb-4">
                            <FloatingInput
                                label={t("components.table.fields.email")}
                                {...register("email")}
                                error={errors?.email?.message}
                                placeholder="exp: company@gmail.com"
                                type="email"
                                locale={locale}
                                className="rtl:font-['GOTHAM']"
                            />
                        </div>

                        <div className="mb-4">
                            <Label className="ml-0 text-sm font-medium text-[#344054]">
                                {t("components.table.fields.phoneNumber")}
                            </Label>
                            <PhoneInput
                                value={currentPhoneValue}
                                onChange={handlePhoneInputChange}
                                name="phone"
                                errorMessage={errors?.phone?.message}
                                placeholder={t("components.table.fields.phoneNumber")}
                                required
                                showAllCountries={true}
                                className="rtl:font-['GOTHAM']"
                            />
                            <div className="mt-1 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                    <line x1="12" y1="9" x2="12" y2="13"></line>
                                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                                </svg>
                                {t("components.form.phone_number_format_help")}
                            </div>
                        </div>
                        {/* Extra Emails */}
                        <div className="my-6">
                            <Label className="mb-2 block">Extra Emails</Label>
                            <div className="space-y-2">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="flex items-center gap-2">
                                        <Input
                                            {...register(`extraEmails.${index}`)}
                                            placeholder="extra@email.com"
                                            type="email"
                                            className="flex-1"
                                        />
                                        {fields.length > 1 && (
                                            <button type="button" onClick={() => remove(index)}>
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => append('' as any)}

                                    className="flex items-center gap-2"
                                >
                                    <Plus size={16} /> Add Email
                                </Button>
                            </div>
                        </div>

                        <div className="my-6">

                            <div className="mb-4">
                                <Label className="ml-0 text-sm font-medium text-[#344054]">
                                    {t("components.table.fields.phoneNumber")}
                                </Label>
                                <PhoneInput
                                    value={currentPhoneValue}
                                    onChange={handlePhoneInputChange}
                                    name="phone"
                                    errorMessage={errors?.phone?.message}
                                    placeholder={t("components.table.fields.phoneNumber")}
                                    required
                                    showAllCountries={true}
                                    className="rtl:font-['GOTHAM']"
                                />
                                <div className="mt-1 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                        <line x1="12" y1="9" x2="12" y2="13"></line>
                                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                                    </svg>
                                    {t("components.form.phone_number_format_help")}
                                </div>
                            </div>
                            {/* Extra Emails */}
                            <div className="my-6">
                                <Label className="mb-2 block">Extra Emails</Label>
                                <div className="space-y-2">
                                    {fields.map((field, index) => (
                                        <div key={field.id} className="flex items-center gap-2">
                                            <Input
                                                {...register(`extraEmails.${index}`)}
                                                placeholder="extra@email.com"
                                                type="email"
                                                className="flex-1"
                                            />
                                            {fields.length > 1 && (
                                                <button type="button" onClick={() => remove(index)}>
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    ))}

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => append('' as any)}
                                        className="flex items-center gap-2"
                                    >
                                        <Plus size={16} /> Add Email
                                    </Button>
                                </div>
                            </div>

                        </div>
                        <div className="mb-4">
                            <textarea
                                {...register('description')}
                                placeholder={t('components.table.fields.description')}
                                className="w-full
                                         rounded-[10px]
                                         border
                                       border-[#D0D5DD]
                                         bg-transparent
                                         p-3
                                         font-medium
                                       text-[#667085]"
                                rows={5}
                            />
                        </div>

                        {/* Password Change Section */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium">{t('components.table.fields.password')}</h3>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowPasswordFields(!showPasswordFields)}
                                >
                                    {showPasswordFields ? t('common.buttons.cancel') : t('common.buttons.change_password')}
                                </Button>
                            </div>

                            {showPasswordFields && (
                                <div className="space-y-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                                    <div className='flex justify-start items-center gap-3'>
                                        <FloatingInput
                                            label={t('components.table.fields.new_password')}
                                            {...register('password')}
                                            error={errors?.password?.message}
                                            type={showPassword ? 'text' : "password"}
                                            locale={locale}
                                        />
                                        <button type='button' onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <LucideEyeOff color='gray' /> : <Eye color='gray' />}
                                        </button>
                                    </div>

                                    <div>
                                        <div className='flex justify-start items-center gap-3'>
                                            <FloatingInput
                                                label={t('components.table.fields.confirm_password')}
                                                {...register('confirmPassword')}
                                                error={errors?.confirmPassword?.message}
                                                type={showConfirmPassword ? 'text' : "password"}
                                                locale={locale}
                                            />
                                            <button type='button' onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                                {showConfirmPassword ? <LucideEyeOff color='gray' /> : <Eye color='gray' />}
                                            </button>
                                        </div>

                                    </div>
                                </div>
                            )}
                        </div>
                    </div>



                    {/* Liancense Number */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">License Number</Label>
                        <Input
                            {...register("licenseNumber")}
                            error={errors.licenseNumber}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="Enter business license number"
                        />
                    </div>

                    {/* Company Address */}
                    <div className="flex w-full flex-col items-start gap-[4px] my-4">
                        <Label >{t("components.table.fields.companyAddress")}</Label>
                        <Input
                            {...register("companyAddress")}
                            error={errors.companyAddress}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder={t("components.table.fields.companyAddressPlaceholder")}
                        />
                    </div>


                </form >
            </FormProvider>
        </div >
    );
} 