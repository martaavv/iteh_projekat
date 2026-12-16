export interface CardProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  image?: string;
  footer?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export default function Card({
  children,
  title,
  description,
  image,
  footer,
  onClick,
  className = "",
}: CardProps) {
  return (
    <article
      onClick={onClick}
      className={`rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {image && (
        <img
          src={image}
          alt={title || "Slika usluge"}
          className="mb-4 h-40 w-full rounded-lg object-cover"
        />
      )}

      {title && (
        <h2 className="text-xl font-semibold text-[#172B4D]">
          {title}
        </h2>
      )}

      {description && (
        <p className="mt-2 text-sm text-gray-600">
          {description}
        </p>
      )}

      {children}

      {footer && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          {footer}
        </div>
      )}
    </article>
  );
}