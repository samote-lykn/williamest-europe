import { ROME } from "../lib/data.js";
const g = (d, n = 0) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10).replaceAll("-", "");
const e = (s) => s.replace(/[\\,;]/g, "\\$&");
export const GET = () => new Response(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WilliamEst Europe//IT", "BEGIN:VEVENT", "UID:jib-dream-fanmeet-9@williamest-europe", `DTSTAMP:${g(ROME.date)}T000000Z`, `DTSTART;VALUE=DATE:${g(ROME.date)}`, `DTEND;VALUE=DATE:${g(ROME.date, 1)}`, `SUMMARY:${e(ROME.name)}`, `LOCATION:${e(ROME.place)}`, `URL:${ROME.site}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"), { headers: { "Content-Type": "text/calendar" } });
