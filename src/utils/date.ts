import { format } from "date-fns";

export const dateFormatter = (date: Date) => format(date, "yyyy/MM/dd");

export const dateWithMonthFormatter = (date: Date) =>
	format(date, "dd MMMM,yy");
