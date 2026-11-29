export const USER_GROUPS = [
  {
    label: "Car",
    hint: "Drivers and passengers of 4-wheeled vehicles",
  },
  {
    label: "Motorcycle",
    hint: "Riders and passengers of motorized 2- or 3-wheelers",
  },
  {
    label: "Bicycle",
    hint: "Cyclists",
  },
  {
    label: "On foot",
    hint: "Pedestrians",
  },
  {
    label: "Other",
    hint: "Other or unspecified road users",
  },
] as const;

export function userNote(values: (number | null)[] | null): string | null {
  if (!values || values.every((value) => value == null)) return null;
  if (values.some((value) => value == null)) {
    return "Country-reported shares are incomplete.";
  }
  const sum = values.reduce<number>((total, value) => total + (value ?? 0), 0);
  if (sum > 105 || sum < 95) {
    return "Country-reported shares do not total 100.";
  }
  return null;
}
