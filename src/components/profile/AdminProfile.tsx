"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslations } from "next-intl";

import { useMeSimple } from "@/components/hooks/auth/useMeSimple";
import { useUpdateProfile } from "@/components/hooks/profile/useUpdateProfile";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import { toast } from "@/components/hooks/common/use-toast";

import { FloatingInput } from "@/components/common/floatingInput";
import { Button } from "@/components/common/button";
import { Label } from "@/components/common/label";
import { Spinner } from "@/components/common/loading";
import PhoneInput from "@/components/common/phoneInput";
import { Camera } from "@/components/icons";
import { EditAdminProfileSchema } from "@/validations/EditAgencySchema";
import AgencyStatus from "../unauth/common/AgencyStatus";
import { Eye, LucideEyeOff } from "lucide-react";

interface Props {
    locale: string;
}

const MAX_FILE_SIZE_MB = 5;

export default function EditAdminProfileForm({ locale }: Props) {
    const t = useTranslations("translations");
    const { me, loading, refetch: refetchMe } = useMeSimple(locale);
    const updateProfileMutation = useUpdateProfile();
    const { uploadSingle } = useFileUpload();
    const [image, setImage] = useState('');
    const [avatar, setAvatar] = useState<string | null>('');
    const [banner, setBanner] = useState<string | null>('');
    const [bannerImage, setBannerImage] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [currentPhoneValue, setCurrentPhoneValue] = useState('');
    const [showPasswordFields, setShowPasswordFields] = useState(false);
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
    const initialLoadRef = useRef(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const initialized = useRef(false);
    const [avatarPreview, setAvatarPreview] = useState("");
    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(EditAdminProfileSchema(t)),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            description: "",
            preferredLang: "en",
            gender: null,
            birthdate: "",
            isOnline: true,
        },
    });

    // ================= INIT =================
    useEffect(() => {
        if (!me || initialized.current) return;

        initialized.current = true;

        reset({
            firstName: me.firstName ?? "",
            lastName: me.lastName ?? "",
            email: me.email ?? "",
            phone: me.phone ?? "",
            description: me.description ?? "",
            preferredLang: me.preferredLang ?? "en",
            gender: me.gender ?? null,
            birthdate: me.birthdate ?? "",
            isOnline: me.isOnline ?? true,

        });
        if (me.avatar?.filePath) {
            setImage(me.avatar.filePath);
        }
        setAvatarPreview(me.avatar?.filePath || "");
        setAvatar(me.avatar?.id ?? null);
        setCurrentPhoneValue(me.phone ?? "");

    }, [me, reset]);

    // ================= PHONE SYNC =================
    const handlePhoneInputChange = (phone: string) => {
        console.log('Phone input changed:', phone);
        // Only update if value has changed to prevent infinite loops
        if (phone !== currentPhoneValue) {
            setCurrentPhoneValue(phone);
            setValue("phone", phone, {
                shouldValidate: false,
                shouldDirty: true,
            });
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
        if (me?.phone && !currentPhoneValue) {
            console.log('Setting phone value from me:', me.phone);
            setCurrentPhoneValue(me.phone);
            // Also set the form value
            setValue('phone', me.phone, { shouldValidate: false });
        }
    }, [me?.phone, currentPhoneValue, setValue]);


    // ================= FILE UPLOAD =================
    const uploadFile = async (
        e: React.ChangeEvent<HTMLInputElement>,
        setPreview: (url: string) => void,
        setFileId: (id: string | null) => void
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size / (1024 * 1024) > MAX_FILE_SIZE_MB) {
            toast({
                variant: "error",
            });
            return;
        }

        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);
        setImage(previewUrl)

        try {
            setIsUploading(true);

            const formData = new FormData();
            formData.append("file", file);

            const uploaded = await uploadSingle(formData);
            setImage(uploaded?.filePath)
            setFileId(uploaded.id);
        } catch {
            toast({ variant: "error", description: "File size exceeds 5MB", });
            setPreview("");
            setFileId(null);
        } finally {
            setIsUploading(false);
            URL.revokeObjectURL(previewUrl);
        }
    };

    // ================= SUBMIT =================
    const onSubmit = (data: any) => {
        if (!me?.id) return;

        if (data.password && data.password !== data.confirmPassword) {
            toast({
                variant: "error",
                description: t("validationMessages.passwordsDoNotMatch"),
            });
            return;
        }

        const payload: any = {
            ...data,
            avatar,
            status: "active",
        };

        delete payload.confirmPassword;
        if (!payload.password) delete payload.password;

        updateProfileMutation.mutate(
            { id: me.id, data: payload },
            {
                onSuccess: async () => {
                    setShowPasswordFields(false);
                    await refetchMe();
                },
            }
        );
    };

    // ================= RENDER =================
    if (loading) return <Spinner />;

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
            <form
                action=""
                className={`w-full space-y-4 ${isUpdatingProfile ? 'pointer-events-none opacity-50' : ''}`}
                onSubmit={handleSubmit(onSubmit)}
            >

                <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">

                    <div className="flex gap-3 items-center">
                        <div className="text-lg font-semibold min-w-[150px]">{t('common.sidebar.admin_profile')}</div>
                        <AgencyStatus
                            defaultOnline={me?.isOnline}
                            onChange={(val) => {
                                // update local state or trigger mutation
                                setValue('isOnline', val ?? false)

                            }}
                        />

                    </div>
                    <div className="flex gap-3">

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

                <div className="w-full lg:w-1/2">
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


                    <div className="mb-4">
                        <FloatingInput
                            label={t("components.table.fields.firstName")}
                            {...register("firstName")}
                            error={errors?.firstName?.message}
                            type="string"
                            locale={locale}
                            className="rtl:font-english-medium"
                        />
                    </div>

                    <div className="mb-4">
                        <FloatingInput
                            label={t("components.table.fields.lastName")}
                            {...register("lastName")}
                            error={errors?.lastName?.message}
                            type="string"
                            locale={locale}
                            className="rtl:font-english-medium"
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
                            className="rtl:font-english-medium"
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
                            className="rtl:font-english-medium"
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
            </form >
        </div >
    );
}
