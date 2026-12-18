"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface CategoryFormProps {
  onSubmit: (data: { name: string; description: string }) => Promise<void>;
  loading: boolean;
}

export function CategoryForm({ onSubmit, loading }: CategoryFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nome e obrigatorio.");
      return;
    }
    setError("");
    await onSubmit({ name: name.trim(), description: description.trim() });
    setName("");
    setDescription("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div className="flex-1">
        <Input
          id="category-name"
          label="Nome da categoria"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError("");
          }}
          error={error}
          placeholder="Ex: Lanches"
        />
      </div>
      <div className="flex-1">
        <Input
          id="category-description"
          label="Descricao (opcional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descricao breve"
        />
      </div>
      <Button type="submit" loading={loading} size="md">
        Adicionar
      </Button>
    </form>
  );
}
