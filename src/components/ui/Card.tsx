import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  title?: string;
  padding?: boolean;
  className?: string;
}

export function Card({
  children,
  title,
  padding = true,
  className,
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm",
        padding && "p-6",
        className,
      )}
    >
      {title && (
        <h3 className="mb-4 text-lg font-semibold text-gray-900">{title}</h3>
      )}
      {children}
    </div>
  );
}
