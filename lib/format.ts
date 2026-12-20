export function formatWhen(value: string, locale = "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : locale === "el" ? "el-GR" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function joinedWith(
  user: { hasPassword: boolean; hasGoogle: boolean },
  locale = "en",
  messages?: { admin: { password: string; google: string; passwordAndGoogle: string } },
) {
  if (!messages) return user.hasPassword && user.hasGoogle ? "Password and Google" : user.hasGoogle ? "Google" : "Password";
  if (user.hasPassword && user.hasGoogle) return messages.admin.passwordAndGoogle;
  if (user.hasGoogle) return messages.admin.google;
  return messages.admin.password;
}
