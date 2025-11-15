"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { Eye, EyeOff } from "@/components/icons";
import LoginSchema from "@/validations/loginSchema";

import { Button } from "../common/button";
import { Checkbox } from "../common/checkbox";
import { Input } from "../common/input";
import { Label } from "../common/label";
import { useAuth } from "../hooks/auth/‍useAuth";
import { usePathname } from "next/navigation";
import useAuthStore from "@/store/authStore";

export default function LoginForm({ params }: { params: { locale: string } }) {
  const { loading, loginSubmit } = useAuth();
  const t = useTranslations("translations");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(LoginSchema(t)),
  });
  // Handle form submission
  const onSubmit = async (data: any) => {
    loginSubmit(data, params.locale);
  };
  const pathname = usePathname();
  const getLocaleHref = (targetLocale: string) => {
    // Fallback to base locale route if pathname is not available
    if (!pathname) return `/${targetLocale}`;
    // Replace the leading locale segment with the target locale
    return pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${targetLocale}`);
  };
  const [showPassword, setShowPassword] = useState(false);
  const DEFAULT_IMAGE = "/images/logo.svg";
  useEffect(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    useAuthStore.getState().setUserId(null);
    useAuthStore.getState().setPhoneNumber("");
  }, [])

  return (
    <div className="mx-3 flex w-full flex-col justify-start gap-3  md:mx-[56px]">
      <div className='w-full flex bg-transparent justify-end items-center p-2'>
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
      <div className="mb-12 flex items-center justify-center">
        <Link href={`/${params.locale}`}>
          <img src={DEFAULT_IMAGE} alt="logo" />
        </Link>
      </div>
      <div className="text-center">
        <h1 className="text-xl font-[600]   lg:text-[30px]">
          {t("auth.signIn.title")}
        </h1>
        <p className="text-[16px] font-[400]">{t("auth.signIn.description")}</p>
      </div>
      <div className="mt-[24px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();         //  stop page refresh
            handleSubmit(onSubmit)(e);  //  run RHF submission properly
          }}
          className="flex flex-col items-start justify-center gap-[20px]"
        >
          <div className="flex w-full flex-col items-start gap-2">
            <Label className="">{t("auth.signIn.email_label")}</Label>
            <Input
              {...register("identifier")}
              error={errors.identifier}
              className="w-full rtl:font-['GOTHAM']"
            />
          </div>
          <div className="relative flex w-full flex-col items-start gap-2 ">
            <Label className="">{t("auth.signIn.password_label")}</Label>
            <Input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              error={errors.password}
              className="w-full rtl:font-['GOTHAM']"
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-[2.7rem] cursor-pointer  text-gray-600 ltr:right-3 rtl:left-3"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </span>
          </div>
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
          <div className="flex flex-col justify-start items-center gap-2 w-full">
            <Button
              disabled={loading}
              type="submit"
              className="mt-[16px] w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
            >
              {t("auth.signIn.sign_in_button_text")}
            </Button>
            <Link
              href={`/${params.locale}/agency-sign-in`}
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50 hover:ring-slate-300 transition-all sm:my-2 xl:my-0 xl:ml-2">
              {t('landing.agencySignIn')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
