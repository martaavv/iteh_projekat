
'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';

type ReviewFormProps = {
  onSubmit?: (review: { rating: number; comment: string }) => void;
};

export default function ReviewForm({ onSubmit }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (rating === 0) {
      setMessage('Molimo izaberite ocenu.');
      return;
    }

    onSubmit?.({ rating, comment });
    setMessage('Vaša recenzija je uspešno poslata!');
    setRating(0);
    setComment('');
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      <div>
        <label className='mb-2 block text-sm font-medium text-gray-700'>
          Vaša ocena
        </label>

        <div className='flex gap-2'>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type='button'
              onClick={() => setRating(star)}
              aria-label={`Oceni sa ${star}`}
              className={`text-3xl ${
                star <= rating ? 'text-yellow-400' : 'text-gray-300'
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor='review-comment'
          className='mb-2 block text-sm font-medium text-gray-700'
        >
          Vaš komentar
        </label>

        <textarea
          id='review-comment'
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          maxLength={1000}
          placeholder='Podelite svoje iskustvo...'
          className='w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#16A6A1]'
        />
      </div>

      {message && (
        <p className='text-sm text-[#138C88]' role='status'>
          {message}
        </p>
      )}

      <Button type='submit' fullWidth>
        Pošalji recenziju
      </Button>
    </form>
  );
}
