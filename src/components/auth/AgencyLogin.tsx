"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "@/components/icons";
import { AgencyLoginSchema } from "@/validations/loginSchema";
import { Button } from "../common/button";
import { Checkbox } from "../common/checkbox";
import { Input } from "../common/input";
import { Label } from "../common/label";
import { useAuth } from "../hooks/auth/‍useAuth";

export default function AgencyLoginForm({ params }: { params: { locale: string } }) {
    const { loading, agencyLoginSubmit } = useAuth();
    const t = useTranslations("translations");

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(AgencyLoginSchema(t)),
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isOnline, setIsOnline] = useState(true);
    const DEFAULT_IMAGE = "/images/logo.svg";

    const onSubmit = async (data: any) => {
        const agencyCode = `AGN-${data.agencyCode}`;
        await agencyLoginSubmit(data, params.locale);
    };

    return (
        <div className="mx-5 flex w-full flex-col justify-center md:mx-[56px]">
            {/* Logo */}
            <div className="mb-2 flex items-center justify-center">
                <Link href={`/${params.locale}`}>
                    <img src={DEFAULT_IMAGE} alt="logo" />
                </Link>
            </div>

            {/* Header */}
            <div className="text-center">
                <h1 className="text-xl font-[600] lg:text-[30px]">{t("auth.signIn.title")}</h1>
                <p className="text-[16px] font-[400]">{t("auth.signIn.description")}</p>
            </div>

            {/* Form (Scrollable) */}
            <div className="mt-[15px] max-h-[70vh] overflow-y-auto custom-scrollbar pr-2 shadow-md rounded-md p-3">
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col items-start justify-center gap-[20px]"
                >
                    {/* Agency Code */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">{t("auth.signIn.agency_code_label")}</Label>
                        <Input
                            {...register("agencyCode")}
                            error={errors.agencyCode}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder={t("auth.signIn.agency_code_label")}
                        />
                    </div>

                    {/* Username */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">Username</Label>
                        <Input
                            {...register("username")}
                            error={errors.username}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="Enter your username"
                        />
                    </div>

                    {/* Password */}
                    <div className="relative flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">{t("auth.signIn.password_label")}</Label>
                        <Input
                            {...register("password")}
                            type={showPassword ? "text" : "password"}
                            error={errors.password}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="••••••••"
                        />
                        <span
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute top-[3.7rem] cursor-pointer text-gray-600 ltr:right-3 rtl:left-3"
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </span>
                    </div>

                    {/* Online Status */}
                    <div className="flex w-full items-center justify-between mt-2">
                        <Label className="text-[14px] font-[500] text-[#344054]">Online Status</Label>
                        <div
                            className="relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full bg-gray-300"
                            onClick={() => setIsOnline(!isOnline)}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${isOnline ? "translate-x-6 bg-green-500" : "translate-x-1"
                                    }`}
                            />
                        </div>
                        <input type="hidden" {...register("isOnline")} value={isOnline ? "true" : "false"} />
                    </div>

                    {/* Verification Status */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">Verification Status</Label>
                        <select
                            {...register("verificationStatus")}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#7CB500]"
                        >
                            <option value="pending">Pending</option>
                            <option value="verified">Verified</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {/* License Number */}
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
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">Company Address</Label>
                        <Input
                            {...register("companyAddress")}
                            error={errors.companyAddress}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="Full company address"
                        />
                    </div>

                    {/* Company City */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">Company City</Label>
                        <Input
                            {...register("companyCity")}
                            error={errors.companyCity}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="City"
                        />
                    </div>

                    {/* Company Street */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">Company Street</Label>
                        <Input
                            {...register("companyStreet")}
                            error={errors.companyStreet}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="Street name"
                        />
                    </div>

                    {/* Company ZIP */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">Company ZIP</Label>
                        <Input
                            {...register("companyZIP")}
                            error={errors.companyZIP}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder="ZIP code"
                        />
                    </div>

                    {/* Terms and Conditions */}
                    <div className="flex items-center mt-4">
                        <Checkbox {...register("termsAndConditions")} />
                        <Label
                            className={`mt-[3px] text-[14px] font-[500] text-[#344054] ${params.locale === "en" ? "ml-2" : "mr-2"
                                }`}
                        >
                            I agree to the{" "}
                            <Link href="/terms-conditions" className="text-[#7CB500] underline">
                                Terms and Conditions
                            </Link>
                        </Label>
                    </div>

                    {/* Remember Me */}
                    <div className="mt-[16px] flex w-full items-center justify-between">
                        <div className="flex items-center">
                            <Checkbox name="rememberMe" />
                            <Label
                                className={`mt-[3px] text-[14px] font-[500] text-[#344054] ${params.locale === "en" ? "ml-2" : "mr-2"
                                    }`}
                            >
                                {t("auth.signIn.remember_me_label")}
                            </Label>
                        </div>
                    </div>

                    {/* Submit */}
                    <Button
                        disabled={loading}
                        type="submit"
                        className="mt-[16px] w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
                    >
                        {t("auth.signIn.sign_in_button_text")}
                    </Button>
                </form>
            </div>
        </div>
    );
}
