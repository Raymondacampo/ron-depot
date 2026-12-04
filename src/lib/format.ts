export function formatOrderDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-DO", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Santo_Domingo",
  }).format(date);
}

export function shortOrderId(id: string) {
  return id.slice(0, 8).toUpperCase();
}
