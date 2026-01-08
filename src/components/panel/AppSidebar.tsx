"use client";
import { Avatar, AvatarImage } from "@radix-ui/react-avatar";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Agencies,
  Airlines,
  Banner,
  Bookings,
  Category,
  City,
  Discount,
  Dollar,
  Home,
  Logout,
  Money,
  Offer,
  Profile,
  Request,
  Settings,
  User
} from "@/components/icons";
import useAuthStore from "@/store/authStore";

import { useMe } from "../hooks/auth/useMe";
import { useRefreshToken } from "../hooks/auth/useRefresh";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./Sidebar";
import { Bell, History, FileQuestion } from "lucide-react";
import Swal from 'sweetalert2';
import { getUserRole } from "@/utils/Helpers";

export function AppSidebar(props: { params: { locale: string } }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string>("agency");
  const t = useTranslations("translations");
  useRefreshToken();
  const { me } = useMe(props.params.locale);
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedRole = getUserRole()
    setRole(storedRole ?? "agency");
    console.log({ storedRole })
  }, [me]);

  // Menu items
  const items = [
    {
      access: ["admin"],
      title: t("common.sidebar.home_label"),
      url: `/${props.params.locale}/panel/dashboard`,
      icon: Home,
    },
    {
      access: ["agency", "admin", "employee"],
      title: t("common.sidebar.offers_label"),
      url: `/${props.params.locale}/panel/offers`,
      icon: Offer,
    },
    {
      access: ["admin", "accountant"],
      title: t("common.sidebar.agencies_label"),
      url: `/${props.params.locale}/panel/agencies`,
      icon: Agencies,
    },
    {
      access: ["agency", "admin", "employee"],
      title: t("common.sidebar.request_label"),
      url: `/${props.params.locale}/panel/requests`,
      icon: Request,
    },
    {
      access: ["agency", "admin", "employee"],
      title: t("common.sidebar.notifications_label"),
      url: `/${props.params.locale}/panel/notifications`,
      icon: Bell,
    },
    {
      access: ["admin", "agency"],
      title: t("common.sidebar.employee_label"),
      url: `/${props.params.locale}/panel/employees`,
      icon: User,
    },
    {
      access: ["admin", "agency", "accountant", "employee"],
      title: t("common.sidebar.invoice_label"),
      url: `/${props.params.locale}/panel/invoices`,
      icon: Money,
    },
    {
      access: ["admin", "agency"],
      title: t("common.sidebar.bookings_label"),
      url: `/${props.params.locale}/panel/bookings`,
      icon: Bookings,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.subscription_label"),
      url: `/${props.params.locale}/panel/subscriptions`,
      icon: Dollar,
    },
    {
      access: ["admin"],
      title: t("landing.termsOfUse"),
      url: `/${props.params.locale}/panel/control-terms-conditions`,
      icon: FileQuestion,
    },
    {
      access: ["admin", "agency"],
      title: t("common.sidebar.history_logs"),
      url: `/${props.params.locale}/panel/status-history`,
      icon: History,
    },
    // {
    //   access: ["admin"],
    //   title: t("common.sidebar.eSIM_label"),
    //   url: `/${props.params.locale}/panel/eSIM`,
    //   icon: ESIM,
    // },
    {
      access: ["admin"],
      title: t("common.sidebar.discounts_label"),
      url: `/${props.params.locale}/panel/discounts`,
      icon: Discount,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.banners_label"),
      url: `/${props.params.locale}/panel/banners`,
      icon: Banner,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.users_label"),
      url: `/${props.params.locale}/panel/users`,
      icon: User,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.categories_label"),
      url: `/${props.params.locale}/panel/categories`,
      icon: Category,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.cities_label"),
      url: `/${props.params.locale}/panel/cities`,
      icon: City,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.settings_label"),
      url: `/${props.params.locale}/panel/settings`,
      icon: Settings,
    },
    {
      access: ["admin"],
      title: t("common.sidebar.airlines_label"),
      url: `/${props.params.locale}/panel/airlines`,
      icon: Airlines,
    },
  ];




  const checkDataRemoval = (target: string) => {
    if (pathname.includes('/offers/new')) {
      Swal.fire({
        text: t("validationMessages.changes_not_saved"),
        showCancelButton: true,
        confirmButtonText: t("auth.signIn.continue"),
        cancelButtonText: t("common.buttons.cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          sessionStorage.removeItem('createOfferForm');
          sessionStorage.removeItem('uploadedMedia');
          sessionStorage.removeItem('createOfferExtras');
          router.push(target);
        }
      });
    } else {
      router.push(target);
    }
  };

  return (
    <Sidebar params={props.params}>
      <SidebarHeader>
        <Link href="/" onClick={(e) => { e.preventDefault(); checkDataRemoval('/'); }}>
          <Image
            src="/images/logo.svg"
            alt="terhal-logo"
            width={100}
            height={100}
            className="border-b-solid h-[74px] w-full border-b border-b-[#E4E7EC] object-contain"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map(
                (item) =>
                  role &&
                  item.access.includes(role) && (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={`h-fit ${pathname.startsWith(item.url) ? "bg-7cb-50" : ""}`}
                      >
                        <Link
                          href={item.url}
                          onClick={(e) => { e.preventDefault(); checkDataRemoval(item.url); }}
                          className="flex items-center text-[16px] font-medium [&>svg]:size-6"
                        >
                          <div className="text-gray-400">
                            <item.icon />
                          </div>
                          <p>{item.title}</p>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              {role === "agency" ? (
                <Link
                  href={`/${props.params.locale}/panel/profile`}
                  onClick={(e) => { e.preventDefault(); checkDataRemoval(`/${props.params.locale}/panel/profile`); }}
                  className="flex items-center justify-start gap-2 space-x-3 [&>svg]:size-6"
                >
                  <Settings />
                  <div>{t("common.sidebar.settings_label")}</div>
                </Link>
              ) : (
                <Link
                  href={`/${props.params.locale}/panel/admin/profile`}
                  onClick={(e) => { e.preventDefault(); checkDataRemoval(`/${props.params.locale}/panel/admin/profile`); }}
                  className="flex items-center justify-start gap-2 space-x-3 [&>svg]:size-6"
                >
                  <Profile />
                  <div>{t("common.sidebar.profile_label")}</div>
                </Link>
              )}
            </SidebarMenuButton>

            <hr className="my-3 w-full" />

            <div className="flex items-center w-full justify-start ">
              {/* User Avatar / Logout */}
              <div className="flex flex-[4] items-center justify-start gap-2">
                <Avatar className="flex size-8 items-center justify-center overflow-hidden rounded-full ring-1 ">
                  <AvatarImage
                    className="size-full rounded-full object-cover"
                    src={me?.avatar?.filePath || "https://github.com/shadcn.png"}
                  />
                </Avatar>
                <div className="w-[9vw]">
                  <p className="text-[16px] font-[600] text-[#344054]">
                    {role === "agency" ? me?.agencyName || "Guest" : `${me?.firstName || ""} ${me?.lastName || ""}`.trim() || "Guest"}
                  </p>
                  <p className="text-xs font-[400] text-[#475467] overflow-hidden text-ellipsis">
                    {me?.email || "guest@example.com"}
                  </p>
                </div>
              </div>
              <Link
                href={`/${props.params.locale}/sign-in`}
                className="flex h-fit flex-[1] cursor-pointer justify-center rtl:rotate-180"
                onClick={(e) => {
                  e.preventDefault();
                  Swal.fire({
                    text: t("validationMessages.logout_msg"),
                    showCancelButton: true,
                    confirmButtonText: t("auth.signIn.continue"),
                    cancelButtonText: t("common.buttons.cancel"),
                  }).then(res => {
                    if (res.isConfirmed) {
                      sessionStorage.clear();
                      localStorage.clear();
                      useAuthStore.getState().setUserId(null);
                      useAuthStore.getState().setPhoneNumber("");
                      queryClient.clear();
                      router.push(`/${props.params.locale}/sign-in`);
                    }
                  });
                }}
              >
                <Logout />
              </Link>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};
