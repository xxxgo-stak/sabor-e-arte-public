"use client";

interface AddressData {
  customerName: string;
  customerPhone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  reference: string;
}

interface AddressFormProps {
  data: AddressData;
  onChange: (data: AddressData) => void;
  errors: Partial<Record<keyof AddressData, string>>;
}

export function AddressForm({ data, onChange, errors }: AddressFormProps) {
  function handleChange(field: keyof AddressData, value: string) {
    onChange({ ...data, [field]: value });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900">Dados para Entrega</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Nome *
          </label>
          <input
            type="text"
            value={data.customerName}
            onChange={(e) => handleChange("customerName", e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="Seu nome"
          />
          {errors.customerName && (
            <p className="mt-1 text-xs text-red-600">{errors.customerName}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Telefone *
          </label>
          <input
            type="tel"
            value={data.customerPhone}
            onChange={(e) => handleChange("customerPhone", e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="(11) 99999-9999"
          />
          {errors.customerPhone && (
            <p className="mt-1 text-xs text-red-600">{errors.customerPhone}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Rua *
          </label>
          <input
            type="text"
            value={data.street}
            onChange={(e) => handleChange("street", e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="Rua das Flores"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Numero *
          </label>
          <input
            type="text"
            value={data.number}
            onChange={(e) => handleChange("number", e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="123"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Bairro *
        </label>
        <input
          type="text"
          value={data.neighborhood}
          onChange={(e) => handleChange("neighborhood", e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          placeholder="Centro"
        />
        {errors.neighborhood && (
          <p className="mt-1 text-xs text-red-600">{errors.neighborhood}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Complemento
          </label>
          <input
            type="text"
            value={data.complement}
            onChange={(e) => handleChange("complement", e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="Apto 101"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Ponto de Referencia
          </label>
          <input
            type="text"
            value={data.reference}
            onChange={(e) => handleChange("reference", e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="Proximo ao mercado"
          />
        </div>
      </div>
    </div>
  );
}
