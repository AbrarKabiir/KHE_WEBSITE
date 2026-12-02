"use client";
import type { Post } from "../lib/api";

const dhakaDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit",
});
export const eventDay = (instant: string | Date) => dhakaDate.format(new Date(instant));
export function overlaps(event: Post, first: string, last: string) {
  return !!event.startsAt && !!event.endsAt && eventDay(event.startsAt) <= last && eventDay(event.endsAt) >= first;
}

export function EventCalendar({events, month, day, onMonth, onDay}: {
  events: Post[]; month: string; day: string; onMonth: (month: string) => void; onDay: (day: string) => void;
}) {
  const [year, number] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return <section className="event-calendar" aria-label="Event calendar">
    <FieldMonth value={month} onMonth={onMonth} />
    <div className="month-grid">
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(label => <small key={label}>{label}</small>)}
      {Array.from({length}, (_, index) => {
        const key = month + "-" + String(index + 1).padStart(2, "0");
        const count = events.filter(event => overlaps(event, key, key)).length;
        return <button type="button" key={key} style={index === 0 ? {gridColumnStart: firstWeekday + 1} : undefined}
          className={count ? "has-events" : ""} aria-pressed={day === key}
          aria-label={(index + 1) + (count ? " " + count : "") + ", " + key + ", " + count + (count === 1 ? " event" : " events")}
          onClick={() => onDay(day === key ? "" : key)}>
          {index + 1}{" "}{count > 0 && <span aria-hidden="true">{count}</span>}
        </button>;
      })}
    </div>
    {day && <button type="button" className="secondary" onClick={() => onDay("")}>Show the whole month</button>}
  </section>;
}

function FieldMonth({value, onMonth}: {value: string; onMonth: (month: string) => void}) {
  return <label>Calendar month <input type="month" value={value}
    onChange={e => { if (/^\d{4}-\d{2}$/.test(e.target.value)) onMonth(e.target.value); }} /></label>;
}
