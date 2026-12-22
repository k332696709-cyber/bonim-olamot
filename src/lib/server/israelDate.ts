// Server-only: today's date in Israel as "YYYY-MM-DD". Used to stop a date from being in the future
// (the server runs in UTC, which can be a day behind Israel for a few hours).
export function israelToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}
