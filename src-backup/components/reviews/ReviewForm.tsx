'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';

type ReviewFormProps = {
  bookingId: number;
  onSuccess?: () => void;
};

export default function ReviewForm({
  bookingId,
  onSuccess,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (rating === 0) {
      setMessage('Molimo izaberite ocenu.');
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage('');

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId,
          rating,
          comment: comment.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Došlo je do greške pri slanju recenzije.');
        return;
      }

      setMessage('Vaša recenzija je uspešno poslata!');
      setIsSuccess(true);
      setRating(0);
      setComment('');

      onSuccess?.();
    } catch {
      setMessage('Greška pri povezivanju sa serverom. Pokušajte ponovo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <p className='rounded-lg bg-green-50 p-4 text-sm text-green-700' role='status'>
        {message}
      </p>
    );
  }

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
              aria-pressed={rating === star}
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
          htmlFor={`review-comment-${bookingId}`}
          className='mb-2 block text-sm font-medium text-gray-700'
        >
          Vaš komentar
        </label>

        <textarea
          id={`review-comment-${bookingId}`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          maxLength={1000}
          placeholder='Podelite svoje iskustvo...'
          className='w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#16A6A1]'
        />
      </div>

      {message && (
        <p className='text-sm text-red-600' role='alert'>
          {message}
        </p>
      )}

      <Button type='submit' fullWidth disabled={isSubmitting}>
        {isSubmitting ? 'Slanje...' : 'Pošalji recenziju'}
      </Button>
    </form>
  );
}
