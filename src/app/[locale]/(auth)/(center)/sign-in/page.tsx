import LoginForm from "@/components/auth/LoginForm";
import Image from "next/image";

// props: { params: { locale: string } }
const SignInPage = (props: {
	params: { locale: string };
}) => (
	<div className='flex w-full h-screen flex-col items-start md:flex-row bg-[#deebed] md:bg-white'>
		<div className='md:flex-[.66] w-full'>
			<Image
				src='/images/login-screen.svg'
				width={100}
				height={100}
				className='w-full hidden md:block lg:h-screen object-cover'
				alt='login'
			/>
			<Image
				src='/images/login-mobile.svg'
				width={100}
				height={100}
				className='w-full block md:hidden h-[40vh] object-cover'
				alt='login'
			/>
		</div>
		<div className='md:flex-[.33] w-full md:h-screen flex justify-center items-center h-[60vh] bg-white rounded-[16px] md:rounded-none'>
			<LoginForm params={props.params} />
		</div>
	</div>
);

export default SignInPage;
