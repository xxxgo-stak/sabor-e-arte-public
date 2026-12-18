import { z } from "zod";

// ---------- Category ----------
export const createCategorySchema = z.object({
  name: z.string().min(1, "Nome e obrigatorio").max(100),
  description: z.string().max(500).optional(),
  imageUrl: z.string().min(1).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

// ---------- Menu Item ----------
export const createMenuItemSchema = z.object({
  name: z.string().min(1, "Nome e obrigatorio").max(200),
  description: z.string().max(1000).optional(),
  price: z.number().positive("Preco deve ser positivo"),
  imageUrl: z.string().min(1).optional().nullable(),
  categoryId: z.string().min(1, "Categoria e obrigatoria"),
  available: z.boolean().default(true),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

// ---------- Order ----------
export const createOrderSchema = z.object({
  customerName: z.string().min(1, "Nome e obrigatorio").max(200),
  customerPhone: z.string().min(10, "Telefone invalido").max(20),
  customerAddress: z.string().min(5, "Endereco e obrigatorio").max(500),
  neighborhoodOrZone: z.string().max(100).optional(),
  paymentMethod: z.enum(["dinheiro", "cartao", "pix"]),
  changeFor: z.number().positive().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  promoCode: z.string().max(20).optional().nullable(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Pedido deve ter pelo menos um item"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "recebido",
    "preparando",
    "saiu_entrega",
    "entregue",
    "cancelado",
  ]),
});

// ---------- Review ----------
export const createReviewSchema = z.object({
  menuItemId: z.string().min(1),
  customerName: z.string().min(1, "Nome e obrigatorio").max(100),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional().nullable(),
});

// ---------- Promotion ----------
export const createPromotionSchema = z.object({
  title: z.string().min(1, "Titulo e obrigatorio").max(200),
  description: z.string().max(500).optional(),
  discountType: z.enum(["percentage", "fixed", "combo_price"]),
  discountValue: z.number().min(0),
  comboPrice: z.number().positive().optional().nullable(),
  imageUrl: z.string().min(1).optional().nullable(),
  active: z.boolean().default(true),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  itemIds: z.array(z.string()).optional(),
});

export const updatePromotionSchema = createPromotionSchema.partial();

// ---------- Settings ----------
export const updateSettingsSchema = z.object({
  restaurantName: z.string().min(1).max(200).optional(),
  whatsappNumber: z.string().max(20).optional(),
  address: z.string().max(500).optional().nullable(),
  logoUrl: z.string().min(1).optional().nullable(),
  businessHours: z.string().optional(),
  minimumOrder: z.number().min(0).optional(),
  deliveryEnabled: z.boolean().optional(),
  pickupEnabled: z.boolean().optional(),
  paused: z.boolean().optional(),
});

// ---------- PromoCode ----------
export const createPromoCodeSchema = z.object({
  code: z.string().min(3, "Codigo deve ter ao menos 3 caracteres").max(20).toUpperCase(),
  discountType: z.enum(["percentage", "fixed", "free_delivery"]),
  discountValue: z.number().min(0),
  minOrder: z.number().min(0).default(0),
  maxUses: z.number().int().positive().optional().nullable(),
  active: z.boolean().default(true),
  expiresAt: z.string().datetime().optional().nullable(),
});

// ---------- Delivery Zone ----------
export const createDeliveryZoneSchema = z.object({
  name: z.string().min(1, "Nome e obrigatorio").max(100),
  fee: z.number().min(0, "Taxa deve ser positiva"),
  active: z.boolean().default(true),
});

export const updateDeliveryZoneSchema = createDeliveryZoneSchema.partial();
