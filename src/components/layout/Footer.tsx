import type { BusinessHours } from "@/lib/business-hours";
import { DAY_KEYS, getDayLabel } from "@/lib/business-hours";

interface FooterProps {
  restaurantName: string;
  address: string | null;
  businessHours: BusinessHours;
}

export function Footer({
  restaurantName,
  address,
  businessHours,
}: FooterProps) {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 py-8">
      <div className="container-app">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-lg font-bold text-gray-900">
              {restaurantName}
            </h3>
            {address && <p className="text-sm text-gray-600">{address}</p>}
          </div>

          <div>
            <h3 className="mb-2 text-lg font-bold text-gray-900">
              Horario de Funcionamento
            </h3>
            <ul className="space-y-1">
              {DAY_KEYS.map((day) => {
                const schedule = businessHours[day];
                return (
                  <li
                    key={day}
                    className="flex justify-between text-sm text-gray-600"
                  >
                    <span>{getDayLabel(day)}</span>
                    <span>
                      {schedule?.closed
                        ? "Fechado"
                        : schedule
                          ? `${schedule.open} - ${schedule.close}`
                          : "Nao informado"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-4 text-center text-sm text-gray-500">
          {restaurantName} - Todos os direitos reservados
        </div>
      </div>
    </footer>
  );
}
