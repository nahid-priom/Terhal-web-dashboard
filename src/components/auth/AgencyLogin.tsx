"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "@/components/icons";
import { AgencyLoginSchema } from "@/validations/loginSchema";
import { Button } from "../common/button";
import { Checkbox } from "../common/checkbox";
import { Input } from "../common/input";
import { Label } from "../common/label";
import { useAuth } from "../hooks/auth/‍useAuth";
import { usePathname } from "next/navigation";
import useAuthStore from "@/store/authStore";
import { X } from "lucide-react";
import { toast } from "../hooks/common/use-toast";

export default function AgencyLoginForm({ params }: { params: { locale: string } }) {
    const { loading, agencyLoginSubmit, forgotPasswordSubmit,
        resetPasswordSubmit,
        forgotLoading,
        resetLoading, errorForgot, errorReset } = useAuth();
    const t = useTranslations("translations");

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(AgencyLoginSchema(t)),
    });
    const [openForgotDialog, setOpenForgotDialog] = useState(false);
    const [openResetDialog, setOpenResetDialog] = useState(false);

    const [forgotEmail, setForgotEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const handleForgotPassword = async () => {
        try {
            if (!forgotEmail) {
                toast({ variant: 'error', description: t('auth.signIn.email_required') });
                return
            };
            forgotPasswordSubmit(forgotEmail.trim());
            if (!errorForgot && !forgotLoading) {
                setOpenForgotDialog(false);
                setOpenResetDialog(true);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleResetPassword = async () => {
        try {
            if (!otp || !newPassword) {
                toast({ variant: 'error', description: t('auth.signIn.reset_password_all_fields_required') });
                return
            };
            resetPasswordSubmit({
                email: forgotEmail.trim(),
                otp: otp.trim(),
                newPassword: newPassword.trim(),
            });
            if (!errorReset) {
                setOpenResetDialog(false);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [isOnline, setIsOnline] = useState(true);
    const DEFAULT_IMAGE = "/images/logo.svg";
    useEffect(() => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        useAuthStore.getState().setUserId(null);
        useAuthStore.getState().setPhoneNumber("");
    }, [])
    const onSubmit = async (data: any) => {
        const payload = { agencyCode: data?.agencyCode.trim(), username: data?.username?.trim(), password: data?.password?.trim() }
        await agencyLoginSubmit(payload, params.locale);
    };
    const pathname = usePathname();
    const getLocaleHref = (targetLocale: string) => {
        // Fallback to base locale route if pathname is not available
        if (!pathname) return `/${targetLocale}`;
        // Replace the leading locale segment with the target locale
        return pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${targetLocale}`);
    };
    return (
        <div className="mx-5 flex w-full flex-col justify-center md:mx-[56px]">
            <div className='w-full flex bg-transparent justify-end items-center p-3 px-6'>
                {params.locale === "en" ? (
                    <Link
                        href={getLocaleHref("ar")}
                        className="text-lg Arabic-Medium font-normal transition-colors hidden sm:inline text-slate-600 hover:text-slate-900"
                    >
                        العربية
                    </Link>
                ) : (
                    <Link
                        href={getLocaleHref("en")}
                        className="text-lg Arabic-Medium font-normal transition-colors hidden sm:inline text-slate-600 hover:text-slate-900"
                    >
                        English
                    </Link>
                )}
            </div>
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
            <div className="mt-[15px] max-h-[70vh] overflow-y-auto custom-scrollbar pr-2 p-3">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();         //  stop page refresh
                        handleSubmit(onSubmit)(e);  // run RHF submission properly
                    }}
                    className="flex flex-col items-start justify-center gap-[20px]"
                >
                    {/* Agency Code */}
                    <div className="flex w-full flex-col items-start gap-2">
                        <Label className="">{t("auth.signIn.agency_code_label")}</Label>
                        <Input
                            {...register("agencyCode")}
                            error={errors.agencyCode}
                            className="w-full rtl:font-english-medium"
                            placeholder={t("auth.signIn.agency_code_label")}
                        />
                    </div>

                    {/* Username */}
                    <div className="flex w-full flex-col items-start gap-2">
                        <Label className="">Username</Label>
                        <Input
                            {...register("username")}
                            error={errors.username}
                            className="w-full rtl:font-english-medium"
                            placeholder="Enter your username"
                        />
                    </div>

                    {/* Password */}
                    <div className="relative flex w-full flex-col items-start gap-2">
                        <Label className="">{t("auth.signIn.password_label")}</Label>
                        <Input
                            {...register("password")}
                            type={showPassword ? "text" : "password"}
                            error={errors.password}
                            className="w-full rtl:font-english-medium"
                            placeholder="••••••••"
                        />
                        <span
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute top-[2.7rem] cursor-pointer text-gray-600 ltr:right-3 rtl:left-3"
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </span>
                    </div>
                    {/* forgot password */}
                    <div className="w-full text-right">
                        <button

                            type="button"
                            onClick={() => setOpenForgotDialog(true)}
                            className="text-sm text-7cb-500 hover:underline"
                        >
                            {t("auth.signIn.forget_password_text")}
                        </button>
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
                    <div className="flex flex-col justify-start items-center gap-2 w-full">
                        <Button
                            disabled={loading}
                            type="submit"
                            className="mt-[16px] w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
                        >
                            {t("auth.signIn.sign_in_button_text")}
                        </Button>
                        <Link
                            href={`/${params.locale}/sign-in`}
                            className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50 hover:ring-slate-300 transition-all sm:my-2 xl:my-0 xl:ml-2">
                            {t("landing.adminSignIn")}
                        </Link>
                    </div>
                </form>
            </div>
            {openForgotDialog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="w-[400px] rounded-xl bg-white p-6">
                        <div className="flex justify-between items-center w-full">

                            <h2 className="mb-4 text-lg font-semibold">
                                {t("auth.signIn.forget_password_text")}
                            </h2>
                            <X onClick={() => setOpenForgotDialog(false)} />
                        </div>

                        <Input
                            value={forgotEmail}
                            onChange={(e) => setForgotEmail(e.target.value)}
                            placeholder={t("auth.signIn.email_label")}
                            required
                        />

                        <Button
                            onClick={handleForgotPassword}
                            disabled={forgotLoading}
                            className="mt-4 w-full bg-7cb-500 text-white"
                        >
                            {t("auth.signIn.send_otp")}
                        </Button>
                    </div>
                </div>
            )}
            {openResetDialog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="w-[400px] rounded-xl bg-white p-6 flex flex-col gap-3">

                        <div className="flex justify-between items-center w-full">
                            <h2 className="text-lg font-semibold">
                                {t("auth.signIn.reset_password_text")}
                            </h2>
                            <X
                                className="cursor-pointer"
                                onClick={() => setOpenResetDialog(false)}
                            />
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-1 w-full">
                            <Label>{t("auth.signIn.email_label")}</Label>
                            <Input
                                value={forgotEmail}
                                disabled
                            />
                        </div>

                        {/* OTP */}
                        <div className="flex flex-col gap-1 w-full">
                            <Label>{t("auth.signIn.otp_label")}</Label>
                            <Input
                                value={otp}
                                required
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="******"
                            />
                        </div>

                        {/* New Password */}
                        <div className="flex flex-col gap-1 w-full relative">
                            <Label>{t("auth.signIn.new_password_label")}</Label>
                            <Input
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                required
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <div className="absolute top-[30px] ltr:right-2 rtl:left-2 px-2">
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="text-sm text-blue-500"
                                >
                                    {showNewPassword ? <EyeOff /> : <Eye />}
                                </button>
                            </div>
                        </div>

                        <Button
                            disabled={resetLoading}
                            onClick={handleResetPassword}
                            className="mt-4 w-full bg-7cb-500 text-white"
                        >
                            {t("auth.signIn.reset_password_text")}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
