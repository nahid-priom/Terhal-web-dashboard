"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useState, useCallback, useRef, useEffect } from "react";
import { FormProvider, useFieldArray, useForm } from "react-hook-form";

import { FloatingInput } from "@/components/common/floatingInput";
import { useCreateAgency } from "@/components/hooks/agencies";
import { useToast } from "@/components/hooks/common/use-toast";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import CreateAgencySchema from "@/validations/CreateAgencySchema";

import { Button } from "../common/button";
import { Label } from "../common/label";
import { Camera, Eye, EyeOff } from "../icons";
import PhoneInput from "../common/phoneInput";
import { EditProfileFormValues } from "../profile/EditProfileForm";
import { Input } from "../common/input";
import { Plus, Trash2 } from "lucide-react";
import Contacts from "./Contacts";
import SocialMedia from "./SocialMedia";
import { ExtraUsers } from "@/apis/users";

interface CreateAgenciesFormProps {
  locale: string;
}

export default function CreateAgenciesForm({
  locale,
}: CreateAgenciesFormProps) {
  const createAgency = useCreateAgency(); // New hook for creating an agency
  const router = useRouter();
  const { toast } = useToast();

  const [image, setImage] = useState("");
  const [avatar, setAvatar] = useState("");
  const [banner, setBanner] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const t = useTranslations("translations");
  const { uploadSingle, uploadAgencyBanner } = useFileUpload();
  const phoneRef = useRef<any>(null);


  const MAX_FILE_SIZE_MB = 5;

  const uploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void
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
        formData.append("file", file);
        setImageCallback(URL.createObjectURL(file));
        const uploadResp = await uploadSingle(formData);
        setPathCallback(uploadResp!.id);
      } catch (error) {
        console.error(error);
      } finally {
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
      const uploadResp = await uploadAgencyBanner(formData); // use the new banner upload function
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

  const methods = useForm<EditProfileFormValues>({
    resolver: yupResolver(CreateAgencySchema(t)) as any,
    defaultValues: {
      contacts: [
        { type: ExtraUsers.MANAGER, name: "", email: "", phone: '' },
        { type: ExtraUsers.FINANCE, name: "", email: "", phone: '' },
        { type: ExtraUsers.EMERGENCY, name: "", email: "", phone: '' }
      ],
    },
    mode: "onSubmit", // Only validate on submit
  });


  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue, control, setError,
    watch, clearErrors
  } = methods;

  console.log({ errors })
  // Get current phone value from form
  const currentPhoneValue = watch('phone');
  //initiate & should touch phone field
  useEffect(() => { setValue('phone', '', { shouldDirty: true, shouldTouch: true }) }, [])
  //scroll to phone number field if it has error
  useEffect(() => {

    if ((currentPhoneValue?.length || 0) > 5) {
      clearErrors('phone');
      return;
    } else {
      if (errors?.phone?.message) {
        phoneRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }

  }, [errors, currentPhoneValue])
    ;


  const { fields, append, remove } =
    useFieldArray<EditProfileFormValues>({
      control,
      name: "extraEmails" as unknown as never,
    });

  // Track phone validity separately from the form
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  // Use ref to prevent circular updates
  const phoneUpdateRef = useRef(false);


  // Handle phone changes from the PhoneInput component
  const handlePhoneInputChange = useCallback((value: string, valid: boolean) => {
    // Prevent circular updates by checking if we're already updating
    if (!phoneUpdateRef.current) {
      try {
        phoneUpdateRef.current = true;
        setValue('phone', value, { shouldValidate: isSubmitting });
        setIsPhoneValid(valid);
      } finally {
        // Reset flag after a tick to ensure React has processed the state update
        setTimeout(() => {
          phoneUpdateRef.current = false;
        }, 0);
      }
    }
  }, [setValue, isSubmitting]);

  const onSubmit = async (formValues: any) => {
    setIsSubmitting(true);
    if (!formValues?.phone) {
      setError('phone', { message: t("validationMessages.phoneIsRequired") })
      return

    }
    // CONTACTS VALIDATION
    const contacts = formValues.contacts || [];

    const hasIncompleteContact = contacts.some((c: any) => {
      if (!c) return true;

      const nameValid = c.name?.trim();
      const emailValid = c.email?.trim();
      const phoneValid = (c.phone?.trim()?.length ?? 0) > 5;
      if (!nameValid && !emailValid && !phoneValid) {
        return false;
      }
      return !nameValid || !emailValid || !phoneValid;
    });

    if (hasIncompleteContact) {
      toast({
        variant: 'error',
        description: 'Please complete all contact fields (name, email, phone).',
      });
      return;
    }
    const filteredContacts =
      (formValues.contacts || []).filter(
        (c: any) =>
          c &&
          c.name?.trim() &&
          c.email?.trim() &&
          (c.phone?.trim()?.length ?? 0) > 5
      );
    const sanitizedExtraEmails = (formValues.extraEmails || [])
      .map((email: string) => email?.trim())
      .filter(Boolean);


    const dataToSend = {
      ...formValues,
      extraEmails: sanitizedExtraEmails,
      contacts: filteredContacts,
      avatar,
      banner,
      username: formValues.agencyName?.trim(),
      firstName: formValues.agencyName.split(' ')[0]?.trim(),
      lastName: formValues.agencyName.split(' ')[1]?.trim() || " ",
    };

    try {
      if (avatar && banner) {
        await createAgency.mutateAsync(dataToSend);
        router.push(`/${locale}/panel/agencies`);
      }
    } catch (error: any) {
      console.log(error);
      toast({
        variant: "error",
        description: error?.response?.data?.errors?.join(", ") || error?.response?.data?.error || error?.response?.data?.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <FormProvider {...methods}>
        <form
          action=""
          className="w-full space-y-4 p-6"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t("pages.agency.add_agencies")}</div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/${locale}/panel/agencies`)}
                type="button"
              >
                {t("common.buttons.cancel")}
              </Button>
              <Button type="submit" disabled={isUploading || !avatar || !banner || isSubmitting}>
                {isUploading ? t("common.buttons.uploading") || "Uploading..." : t("common.buttons.create")}
              </Button>
            </div>
          </div>
          <div className="w-full lg:w-2/3">
            {/* Avatar Upload */}
            <div className="relative mb-6 size-[120px]">
              <Image
                src={image || "/images/no-image-placeholder.jpg"}
                alt="upload"
                height={100}
                width={100}
                className="size-full rounded-full border border-[#E7E7E7] object-cover"
              />
              <input
                onChange={(e) => uploadFile(e, setImage, setAvatar)}
                type="file"
                name="file-upload-avatar"
                hidden
                id="avatar-image"
                className="hidden"
                accept="image/png, image/jpeg, image/jpg"
              />
              <Label
                className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-1 ltr:right-1 rtl:left-1"
                htmlFor="avatar-image"
              >
                <Camera />
              </Label>
            </div>
            <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Formats: PNG, JPG, JPEG • Max size: 5MB
            </div>

            {/* Banner Upload */}
            <div className="relative mb-6 h-[200px] w-[800px] rounded-lg border border-[#E7E7E7] bg-gray-200">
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
                  {t("common.buttons.click_to_upload_banner")}
                </div>
              )}
              <input
                onChange={(e) => uploadBanner(e, setBannerImage, setBanner)}
                type="file"
                name="file-upload-banner"
                hidden
                id="banner-image"
                className="hidden"
                accept="image/png, image/jpeg, image/jpg"
              />
              <Label
                className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-2 rtl:left-2"
                htmlFor="banner-image"
              >
                <Camera />
              </Label>
            </div>
            <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Formats: PNG, JPG, JPEG • Max size: 5MB
            </div>

            <div className="mb-4">
              <FloatingInput
                label={t("components.table.fields.agency_name")}
                error={errors?.agencyName?.message}
                {...register("agencyName")}
                type="text"
                locale={locale}
                className="rtl:font-['GOTHAM']"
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
            <div className="mb-4" ref={phoneRef}>
              <PhoneInput
                value={currentPhoneValue || ''}
                onChange={handlePhoneInputChange}
                name="phone"
                errorMessage={isSubmitting ? errors?.phone?.message : undefined}
                placeholder={t("components.table.fields.phoneNumber")}
                defaultCountry="KW"
                required
                showAllCountries={true}
                className="rtl:font-['GOTHAM']"
              />

              {errors?.phone?.message && <small className="text-red-600 font-normal">{errors?.phone?.message}</small>}
            </div>

            <div className="relative mb-4">
              <FloatingInput
                label={t("components.table.fields.password_label")}
                {...register("password")}
                error={errors?.password?.message}
                type={showPassword ? "text" : "password"}
                locale={locale}
                className="rtl:font-['GOTHAM']"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-6 cursor-pointer text-gray-600 ltr:right-3 rtl:left-3"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </span>
            </div>
            <div className="mb-4">
              <FloatingInput
                label={t("components.table.fields.ibanNumber")}
                {...register("ibanNumber")}
                error={errors?.ibanNumber?.message}
                type="text"
                locale={locale}
                className="rtl:font-['GOTHAM']"
                onInput={(e: any) => {
                  // Auto-remove spaces as user types
                  const valueWithoutSpaces = e.target.value.replace(/\s+/g, "");
                  setValue("ibanNumber", valueWithoutSpaces, { shouldValidate: true });
                }}
              />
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
                    <button type="button" onClick={() => remove(index)}>
                      <Trash2 size={18} />
                    </button>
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

              {/* contacts */}
              <Contacts />

              {/* social media */}
              <SocialMedia />

            </div>



            <div className="mb-4">
              <textarea
                {...register("description")}
                placeholder={t("components.table.fields.description")}
                className="w-full rounded-[10px] border border-[#D0D5DD] bg-transparent p-3 font-medium text-[#667085]"
                rows={5}
              />
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
