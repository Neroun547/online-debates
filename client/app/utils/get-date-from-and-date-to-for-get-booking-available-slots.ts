import { DateTime } from "luxon";

export function getDateFromAndDateToForGetBookingAvailableSlots(year: number, month: number) {
    const now = new Date();
    let dateFrom: string;

    if (now.getMonth() + 1 === month) {
        dateFrom = DateTime.fromJSDate(now).toFormat("yyyy-MM-dd HH:mm:ss");
    } else {
        dateFrom = year + "-" + month + "-" + "01 00:00:00";
    }
    const dateTo =
        DateTime.fromJSDate(new Date(year, month, 0)).toFormat("yyyy-MM-dd") + " " + "23:59:59";

    return {
        dateFrom,
        dateTo,
    };
}
