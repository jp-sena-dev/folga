import { normalizeEmail } from "./email";

const PERSON_COLOR_CLASS_NAMES = [
  "bg-person-green",
  "bg-person-pink",
  "bg-person-blue",
  "bg-person-orange",
  "bg-person-purple",
];

/** The same person always gets the same color, on every screen and device. */
export function getPersonColorClassName(email: string): string {
  const characterSum = [...normalizeEmail(email)].reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0,
  );
  return PERSON_COLOR_CLASS_NAMES[
    characterSum % PERSON_COLOR_CLASS_NAMES.length
  ];
}
