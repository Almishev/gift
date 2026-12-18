export function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function joinedWith(user: { hasPassword: boolean; hasGoogle: boolean }) {
  if (user.hasPassword && user.hasGoogle) return "Password and Google";
  if (user.hasGoogle) return "Google";
  return "Password";
}
