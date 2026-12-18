"use client";

import { useState, useRef, useCallback, type DragEvent } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  className?: string;
}

export function ImageUpload({ value, onChange, className }: ImageUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("Apenas imagens sao permitidas.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Imagem deve ter no maximo 5MB.");
        return;
      }

      setError(null);
      setUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          throw new Error("Falha no upload");
        }

        const data = await res.json();
        onChange(data.url);
      } catch {
        setError("Erro ao enviar imagem. Tente novamente.");
      } finally {
        setUploading(false);
      }
    },
    [onChange],
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) upload(file);
    },
    [upload],
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragging(false);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) upload(file);
      if (inputRef.current) inputRef.current.value = "";
    },
    [upload],
  );

  const handleRemove = useCallback(() => {
    onChange(null);
    setError(null);
  }, [onChange]);

  if (value) {
    return (
      <div className={cn("relative", className)}>
        <img
          src={value}
          alt="Preview"
          className="h-48 w-full rounded-lg border border-gray-200 object-cover"
        />
        <button
          type="button"
          onClick={handleRemove}
          className="absolute right-2 top-2 rounded-full bg-white p-1 shadow-md hover:bg-gray-100"
          aria-label="Remover imagem"
        >
          <X className="h-4 w-4 text-gray-600" />
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 transition-colors",
          dragging
            ? "border-red-400 bg-red-50"
            : "border-gray-300 hover:border-gray-400",
          uploading && "pointer-events-none opacity-50",
        )}
      >
        {uploading ? (
          <>
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-red-600" />
            <p className="text-sm text-gray-500">Enviando...</p>
          </>
        ) : (
          <>
            {dragging ? (
              <ImageIcon className="h-8 w-8 text-red-400" />
            ) : (
              <Upload className="h-8 w-8 text-gray-400" />
            )}
            <p className="text-sm text-gray-600">
              Arraste uma imagem ou{" "}
              <span className="font-medium text-red-600">clique para enviar</span>
            </p>
            <p className="text-xs text-gray-400">PNG, JPG ate 5MB</p>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
