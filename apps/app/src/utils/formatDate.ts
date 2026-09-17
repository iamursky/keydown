export function formatDate(value: unknown): string {
  let date: Date;

  if (value && typeof value === "object" && "toDate" in value) {
    date = (value as { toDate(): Date }).toDate();
  } else {
    date = new Date(value as string);
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
