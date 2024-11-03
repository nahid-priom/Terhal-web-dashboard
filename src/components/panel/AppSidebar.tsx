"use client";
import {
	Agencies,
	Employee,
	Home,
	Logout,
	Offer,
	Request,
	Settings,
} from "@/components/icons";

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
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { usePathname, useRouter } from "next/navigation";

// Menu items.
const items = [
	{
		access: ["agency", "admin"],
		title: "Home",
		url: "/ar/panel",
		icon: Home,
	},
	{
		access: ["agency", "admin"],
		title: "Offers",
		url: "/ar/panel/offers",
		icon: Offer,
	},
	{
		access: ["agency", "admin"],
		title: "Request",
		url: "/ar/panel/request",
		icon: Request,
	},
	{
		access: ["agency", "admin"],
		title: "Employee",
		url: "/ar/panel/employee",
		icon: Employee,
	},
	{
		access: ["admin"],
		title: "Agencies",
		url: "/ar/panel/agencies",
		icon: Agencies,
	},
];

export function AppSidebar() {
	const pathname = usePathname();
	const router = useRouter();
	const role = localStorage.getItem("role");
	return (
		<Sidebar>
			<SidebarHeader>
				<Image
					src='/images/logo.svg'
					alt='terhal-logo'
					width={100}
					height={100}
					className='object-contain w-full h-[74px] border-b-[1px] border-b-solid border-b-[#E4E7EC]'
				/>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu>
							{items.map(
								(item) =>
									item.access.includes(role!) && (
										<SidebarMenuItem key={item.title}>
											<SidebarMenuButton
												asChild
												className={`h-fit ${pathname == item.url ? "bg-7cb-50" : ""}`}
											>
												<a
													href={item.url}
													className='font-medium text-[16px] [&>svg]:w-6 [&>svg]:h-6 flex items-center'
												>
													<item.icon />
													<p>{item.title}</p>
												</a>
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
							<a
								href=''
								className='space-x-3 [&>svg]:w-6 [&>svg]:h-6 flex justify-start gap-2 items-center'
							>
								<Settings />
								<p className=''>Settings</p>
							</a>
						</SidebarMenuButton>

						<hr className='w-full my-3' />
						<div className='flex justify-start items-center '>
							<div className='flex-[4] flex justify-start items-center gap-2'>
								<Avatar>
									<AvatarImage
										className='rounded-full'
										src='https://github.com/shadcn.png'
									/>
									<AvatarFallback>CN</AvatarFallback>
								</Avatar>
								<div>
									<p className='text-[16px] font-[600] text-[#344054]'>
										Olivia Rhye
									</p>
									<p className='text-[14px] font-[400] text-[#475467]'>
										Olivia.Rhye@mail.com
									</p>
								</div>
							</div>

							<div
								className='flex-[1] cursor-pointer h-fit flex justify-center'
								onClick={() => {
									localStorage.removeItem("accessToken");
									router.push("/ar/sign-in");
								}}
							>
								<Logout />
							</div>
						</div>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</Sidebar>
	);
}
