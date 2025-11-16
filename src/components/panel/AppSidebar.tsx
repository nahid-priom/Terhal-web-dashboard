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
import { Bell } from "lucide-react";
import Swal from 'sweetalert2';

export function AppSidebar(props: { params: { locale: string } }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string>("agency");
  const t = useTranslations("translations");
  useRefreshToken();
  const { me } = useMe(props.params.locale);
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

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

  return (
    <Sidebar params={props.params}>
      <SidebarHeader>
        <button onClick={() => {
          if (pathname.includes('/offers/new')) {
            Swal.fire({
              text: t("validationMessages.changes_not_saved"),
              showCancelButton: true,
              confirmButtonText: t("auth.signIn.continue"),
              cancelButtonText: t("common.buttons.cancel"),
            }).then((result) => {
              /* Read more about isConfirmed, isDenied below */
              if (result.isConfirmed) {
                sessionStorage.removeItem('uploadedMedia')
                sessionStorage.removeItem('createOfferForm')
                sessionStorage.removeItem('createOfferExtras')
                sessionStorage.removeItem('from_city')
                sessionStorage.removeItem('to_city')
                sessionStorage.removeItem('from_code')
                sessionStorage.removeItem('to_code')
                router.push('/')
              }
            });
          } else {
            router.push('/')
          }
        }}
        >
          <Image
            src="/images/logo.svg"
            alt="terhal-logo"
            width={100}
            height={100}
            className="border-b-solid h-[74px] w-full border-b border-b-[#E4E7EC] object-contain"
          />
        </button>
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
                        <button
                          onClick={() => {
                            if (pathname.includes('/offers/new')) {
                              Swal.fire({
                                text: t("validationMessages.changes_not_saved"),
                                showCancelButton: true,
                                confirmButtonText: t("auth.signIn.continue"),
                                cancelButtonText: t("common.buttons.cancel"),
                              }).then((result) => {
                                /* Read more about isConfirmed, isDenied below */
                                if (result.isConfirmed) {
                                  sessionStorage.removeItem('uploadedMedia')
                                  sessionStorage.removeItem('createOfferForm')
                                  sessionStorage.removeItem('createOfferExtras')
                                  sessionStorage.removeItem('from_city')
                                  sessionStorage.removeItem('to_city')
                                  sessionStorage.removeItem('from_code')
                                  sessionStorage.removeItem('to_code')
                                  router.push(item.url)
                                }
                              });
                            } else {
                              router.push(item.url)
                            }

                          }}

                          className="flex items-center text-[16px] font-medium [&>svg]:size-6"
                        >
                          <div>
                            <item.icon />
                          </div>
                          <p>{item.title}</p>
                        </button>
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
              {role === "agency" && (
                <Link
                  href={`/${props.params.locale}/panel/profile`}
                  className="flex items-center justify-start gap-2 space-x-3 [&>svg]:size-6"
                >
                  <Settings />
                  <div className="">{t("common.sidebar.settings_label")}</div>
                </Link>
              )}
            </SidebarMenuButton>

            <hr className="my-3 w-full" />
            <div className="flex items-center w-full justify-start ">
              <div className="flex flex-[4] items-center justify-start gap-2">
                <Avatar className="flex size-8 items-center justify-center overflow-hidden rounded-full ring-1 ">
                  <AvatarImage
                    className="size-full rounded-full object-cover"
                    src={
                      me ? me?.avatar?.filePath : "https://github.com/shadcn.png"
                    }
                  />



                </Avatar>
                <div className="w-[9vw]">
                  <p className="text-[16px] font-[600] text-[#344054]">
                    {role === "agency"
                      ? me?.agencyName || "Guest"
                      : `${me?.firstName || ""} ${me?.lastName || ""}`.trim() || "Guest"}
                  </p>
                  <p className="text-xs font-[400] text-[#475467] overflow-hidden text-ellipsis">
                    {me?.email || "guest@example.com"}
                  </p>
                </div>
              </div>
              <div
                className="flex h-fit flex-[1] cursor-pointer justify-center rtl:rotate-180"
                onClick={() => {
                  sessionStorage.clear()
                  localStorage.clear()
                  useAuthStore.getState().setUserId(null);
                  useAuthStore.getState().setPhoneNumber("");
                  router.push(`/${props.params.locale}/sign-in`);
                  queryClient.clear();
                }}
              >
                <Logout />
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar >
  );
}
