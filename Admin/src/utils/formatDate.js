
export default function formatDate(
  date,
  language = "ar",
  options = {}
) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  const defaultOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...options,
  };

  return new Intl.DateTimeFormat(
    language === "ar" ? "ar-EG" : "en-GB",
    defaultOptions
  ).format(parsedDate);
}
