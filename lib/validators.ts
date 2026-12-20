const USERNAME = /^[A-Za-z][A-Za-z0-9_]*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  usernameMin: 3,
  usernameMax: 20,
  passwordMin: 8,
  passwordMax: 72,
  giftMin: 2,
  giftMax: 80,
  reasonMin: 8,
  reasonMax: 600,
  wishesPerUser: 20,
};

export function checkRegistration(input: {
  username: string;
  email: string;
  password: string;
  confirm?: string;
}, locale: "bg" | "el" | "en" = "en") {
  const username = input.username.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (
    !USERNAME.test(username) ||
    username.length < LIMITS.usernameMin ||
    username.length > LIMITS.usernameMax
  ) {
    return {
      ok: false as const,
      error: locale === "bg"
        ? "Потребителското име използва 3–20 букви, цифри или _, започвайки с буква."
        : locale === "el"
          ? "Το όνομα χρήστη χρησιμοποιεί 3–20 γράμματα, αριθμούς ή _, και ξεκινά με γράμμα."
          : "Usernames use 3–20 letters, numbers, or underscores, and start with a letter.",
    };
  }

  if (!EMAIL.test(email) || email.length > 120) {
    return { ok: false as const, error: locale === "bg" ? "Въведете валиден имейл адрес." : locale === "el" ? "Εισάγετε έγκυρο email." : "Enter a valid email address." };
  }

  if (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax) {
    return { ok: false as const, error: locale === "bg" ? "Използвайте парола от поне 8 символа." : locale === "el" ? "Χρησιμοποίησε κωδικό τουλάχιστον 8 χαρακτήρων." : "Use a password of at least 8 characters." };
  }

  if (input.confirm !== undefined && input.confirm !== password) {
    return { ok: false as const, error: locale === "bg" ? "Двете пароли не съвпадат." : locale === "el" ? "Οι δύο κωδικοί δεν ταιριάζουν." : "The two passwords do not match." };
  }

  return {
    ok: true as const,
    username,
    usernameKey: username.toLowerCase(),
    email,
    password,
  };
}

export function checkWish(input: { gift: string; reason: string }, locale: "bg" | "el" | "en" = "en") {
  const gift = input.gift.trim().replace(/\s+/g, " ");
  const reason = input.reason.trim();

  if (gift.length < LIMITS.giftMin || gift.length > LIMITS.giftMax) {
    return {
      ok: false as const,
      error: locale === "bg" ? "Опишете подаръка с няколко думи, до 80 знака." : locale === "el" ? "Όνομασε το δώρο με λίγα λόγια, έως 80 χαρακτήρες." : "Name the gift in a few words, up to 80 characters.",
    };
  }

  if (reason.length < LIMITS.reasonMin || reason.length > LIMITS.reasonMax) {
    return {
      ok: false as const,
      error: locale === "bg" ? "Обяснете защо в кратка бележка между 8 и 600 знака." : locale === "el" ? "Πες μας γιατί σε μια σύντομη σημείωση, μεταξύ 8 και 600 χαρακτήρων." : "Tell us why in a short note, between 8 and 600 characters.",
    };
  }

  return { ok: true as const, gift, reason };
}
