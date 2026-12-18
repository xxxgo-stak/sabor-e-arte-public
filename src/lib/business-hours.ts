interface DaySchedule {
  open: string;
  close: string;
  closed: boolean;
}

type BusinessHours = Record<string, DaySchedule>;

const DAY_KEYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

const DAY_LABELS: Record<string, string> = {
  dom: "Domingo",
  seg: "Segunda-feira",
  ter: "Terca-feira",
  qua: "Quarta-feira",
  qui: "Quinta-feira",
  sex: "Sexta-feira",
  sab: "Sabado",
};

export function parseBusinessHours(json: string): BusinessHours {
  try {
    return JSON.parse(json) as BusinessHours;
  } catch {
    return {};
  }
}

export function isRestaurantOpen(businessHoursJson: string): boolean {
  const hours = parseBusinessHours(businessHoursJson);

  // No hours configured means no restrictions — treat as open
  if (Object.keys(hours).length === 0) return true;

  const now = new Date();
  const dayKey = DAY_KEYS[now.getDay()];
  const schedule = hours[dayKey];

  if (!schedule || schedule.closed) {
    return false;
  }

  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return currentTime >= schedule.open && currentTime <= schedule.close;
}

export function getDayLabel(key: string): string {
  return DAY_LABELS[key] ?? key;
}

export { DAY_KEYS, DAY_LABELS };
export type { BusinessHours, DaySchedule };
