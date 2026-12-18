
type RatingProps = {
  rating: number;
  reviewCount?: number;
  showCount?: boolean;
};

export default function Rating({
  rating,
  reviewCount = 0,
  showCount = true,
}: RatingProps) {
  const roundedRating = Math.round(rating * 10) / 10;

  return (
    <div className='flex items-center gap-2'>
      <div className='flex items-center' aria-label={`Ocena ${roundedRating} od 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={
              star <= Math.round(rating)
                ? 'text-yellow-400'
                : 'text-gray-300'
            }
          >
            ★
          </span>
        ))}
      </div>

      <span className='text-sm font-medium text-[#172B4D]'>
        {roundedRating.toFixed(1)}
      </span>

      {showCount && (
        <span className='text-sm text-gray-500'>
          ({reviewCount} recenzija)
        </span>
      )}
    </div>
  );
}
