import { format } from "date-fns";

export const formatDay = (date: string) => format(new Date(date), "MMM dd, yyyy");

export const formatTime = (date: string) => format(new Date(date), "MMM dd, yyyy HH:mm");
