import * as React from "react";

import { cn } from "@/libs/utils";

export type InputProps = {
	Icon?: React.ElementType;
	IconClick?: () => void;
	IconClassName?: string;
	error?: any;
} & React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	(
		{
			className,
			type,
			Icon,
			IconClick,
			IconClassName = "right-4 top-1/3",
			error,
			...props
		},
		ref
	) => {
		return (
			<>
				<div
					className={cn(
						"rounded-[12px] group h-14 border border-input bg-transparent text-sm ring-offset-background relative  w-full",
						error && "border border-red-500"
					)}
				>
					<input
						type={type}
						className={cn(
							"flex h-full  w-full   file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 rounded-[12px] py-[20px] px-[20px]",
							className,
							error && "border border-red-500 focus-visible:ring-0"
						)}
						ref={ref}
						{...props}
					/>
					<div
						onClick={IconClick && IconClick}
						className={`absolute   cursor-pointer ${IconClassName}`}
					>
						{Icon && <Icon />}
					</div>
				</div>
				{error && (
					<p className='text-red-500 text-xs text-start'>{error.message}</p>
				)}
			</>
		);
	}
);
Input.displayName = "Input";

export { Input };
