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
    const DEFAULT_IMAGE = "/images/logo.svg";

    // Handle form submission
    const onSubmit = async (data: any) => {
        await agencyLoginSubmit(data, params.locale);
    };

    return (
        <div className="mx-7 flex w-full flex-col justify-center md:mx-[56px]">
            {/* Logo */}
            <div className="mb-20 flex items-center justify-center">
                <Link href={`/${params.locale}`}>
                    <img src={DEFAULT_IMAGE} alt="logo" />
                </Link>
            </div>

            {/* Header */}
            <div className="text-center">
                <h1 className="text-xl font-[600] lg:text-[30px]">
                    {t("auth.signIn.title")}
                </h1>
                <p className="text-[16px] font-[400]">{t("auth.signIn.description")}</p>
            </div>

            {/* Form */}
            <div className="mt-[24px]">
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col items-start justify-center gap-[20px]"
                >
                    {/* New Agency Code Field */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">{t("auth.signIn.agency_code_label")}</Label>
                        <Input
                            {...register("agencyCode")}
                            error={errors.agencyCode}
                            className="w-full rtl:font-['GOTHAM']"
                            placeholder={t("auth.signIn.agency_code_label")}
                        />
                    </div>

                    {/* Username / Identifier Field */}
                    <div className="flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">{t("auth.signIn.email_label")}</Label>
                        <Input
                            {...register("identifier")}
                            error={errors.identifier}
                            className="w-full rtl:font-['GOTHAM']"
                        />
                    </div>

                    {/* Password Field */}
                    <div className="relative flex w-full flex-col items-start gap-[4px]">
                        <Label className="mb-2">{t("auth.signIn.password_label")}</Label>
                        <Input
                            {...register("password")}
                            type={showPassword ? "text" : "password"}
                            error={errors.password}
                            className="w-full rtl:font-['GOTHAM']"
                        />
                        <span
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute top-[3.7rem] cursor-pointer text-gray-600 ltr:right-3 rtl:left-3"
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </span>
                    </div>

                    {/* Remember Me */}
                    <div className="mt-[32px] flex w-full items-center justify-between">
                        <div className="flex items-center">
                            <Checkbox name="rememberMe" />
                            <Label
                                className={
                                    "mt-[3px] text-[14px] font-[500] text-[#344054] " +
                                    `${params.locale === "en" ? "ml-2" : "mr-2"}`
                                }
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
