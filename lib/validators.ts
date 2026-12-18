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
}) {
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
      error:
        "Usernames use 3–20 letters, numbers, or underscores, and start with a letter.",
    };
  }

  if (!EMAIL.test(email) || email.length > 120) {
    return { ok: false as const, error: "Enter a valid email address." };
  }

  if (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax) {
    return { ok: false as const, error: "Use a password of at least 8 characters." };
  }

  if (input.confirm !== undefined && input.confirm !== password) {
    return { ok: false as const, error: "The two passwords do not match." };
  }

  return {
    ok: true as const,
    username,
    usernameKey: username.toLowerCase(),
    email,
    password,
  };
}

export function checkWish(input: { gift: string; reason: string }) {
  const gift = input.gift.trim().replace(/\s+/g, " ");
  const reason = input.reason.trim();

  if (gift.length < LIMITS.giftMin || gift.length > LIMITS.giftMax) {
    return {
      ok: false as const,
      error: "Name the gift in a few words, up to 80 characters.",
    };
  }

  if (reason.length < LIMITS.reasonMin || reason.length > LIMITS.reasonMax) {
    return {
      ok: false as const,
      error: "Tell us why in a short note, between 8 and 600 characters.",
    };
  }

  return { ok: true as const, gift, reason };
}
