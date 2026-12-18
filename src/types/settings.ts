import type { BusinessHours } from "@/lib/business-hours";

export interface SettingsPublic {
  restaurantName: string;
  address: string | null;
  logoUrl: string | null;
  businessHours: BusinessHours;
  minimumOrder: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
}

export interface SettingsAdmin extends SettingsPublic {
  whatsappNumber: string;
}

export interface DeliveryZonePublic {
  id: string;
  name: string;
  fee: number;
}
