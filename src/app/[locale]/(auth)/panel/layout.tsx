import { SidebarProvider, SidebarTrigger } from "@/components/panel/Sidebar";
import { AppSidebar } from "@/components/panel/AppSidebar";
import { Bell, Chat } from "@/components/icons";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function DashboardLayout(props: { children: React.ReactNode }) {
	// const t = useTranslations('DashboardLayout');

	return (
		<ProtectedRoute>
			<SidebarProvider>
				<AppSidebar />
				<main className='w-full relative'>
					<div className='flex sticky top-0 justify-between items-center px-3 h-[83px] border-b-[1px] border-b-solid border-b-[#E4E7EC] bg-white z-30'>
						<div className='flex justify-start items-center'>
							<SidebarTrigger />
							<div className='bg-white'>
								<h4 className='font-medium text-[24px] '>Welcome!</h4>
								<p className='font-[400] text-[14px] text-[#70707B]'>
									Happy to see you!
								</p>
							</div>
						</div>
						<div className='flex justify-between items-center gap-3'>
							<div className='rounded-full border-[1px] border-solid border-[#E4E7EC] w-10 h-10 flex justify-center items-center'>
								<Bell />
							</div>
							<div className='rounded-full border-[1px] border-solid border-[#E4E7EC] w-10 h-10 flex justify-center items-center'>
								<Chat />
							</div>
						</div>
					</div>
					{props.children}
				</main>
			</SidebarProvider>
		</ProtectedRoute>
	);
}

export const dynamic = "force-dynamic";
