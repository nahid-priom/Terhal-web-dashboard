import React, { useState } from "react";
import { Calendar } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import { cn } from "@/libs/utils";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";

interface IDatePicker {
	date?: Date | string;
	setValue: (name: string, date: Date) => void;
	name: string;
}

export default function DatePicker({
	date,
	setValue,
	name,
}: Readonly<IDatePicker>) {
	const [open, setOpen] = useState(false);
	const [displayDate, setDisplayDate] = useState(date ?? new Date());

	function onChange(date: Date) {
		setValue(name, date);
		console.log(date);
		setOpen(false);
		setDisplayDate(date);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild className='w-full'>
				<Button
					variant={"outline"}
					className={cn(
						"w-full justify-start text-left font-normal",
						!date && "text-muted-foreground"
					)}
				>
					<CalendarIcon />
					{displayDate ? (
						format(displayDate as Date, "PPP")
					) : (
						<span>Pick a date</span>
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent className='w-fit bg-white'>
				<Calendar date={(date ?? new Date()) as Date} onChange={onChange} />
			</PopoverContent>
		</Popover>
	);
}
