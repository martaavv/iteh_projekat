
import Rating from './Rating';

export type Review = {
  id: number;
  userName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
};

type ReviewListProps = {
  reviews: Review[];
};

export default function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className='rounded-xl bg-[#F5F7FA] p-6 text-center'>
        <p className='text-gray-600'>
          Još uvek nema recenzija za ovu uslugu.
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      {reviews.map((review) => (
        <article
          key={review.id}
          className='rounded-xl border border-gray-100 bg-white p-5'
        >
          <div className='flex flex-col justify-between gap-2 sm:flex-row sm:items-center'>
            <div>
              <h3 className='font-semibold text-[#172B4D]'>
                {review.userName}
              </h3>

              <p className='text-sm text-gray-500'>
                {new Date(review.createdAt).toLocaleDateString('sr-RS')}
              </p>
            </div>

            <Rating rating={review.rating} showCount={false} />
          </div>

          {review.comment && (
            <p className='mt-4 text-gray-600'>
              {review.comment}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
