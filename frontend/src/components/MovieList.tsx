'use client';

import { useActivityFeed } from '@/lib/useActivityFeed';

import Image from 'next/image';
import { analyticsAttributes } from '@/lib/analytics';
import '../styles/movie.css';

export interface Movie {
  title: string;
  letterboxd_url: string;
  poster_url: string;
  rating?: string;
  director?: string[];
  review?: string;
  release_year?: string;
}

const DISK_STYLES = ['disk-cd', 'disk-bluray'];
const DISC_COLOR_COUNT = 7;
const SKELETON_COUNT = 8;
const API_URL =
  'https://api.fast.adamsulemanji.com/movies/search?username=adamsulemanji&limit=8';

// Deterministic hash so the disc styling stays stable across re-renders
// instead of reshuffling on every render (which Math.random() in render does).
function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// The feed fills gaps with placeholder text; treat those as missing.
const realReview = (review?: string) =>
  review && !/^Watched on \w+day \w+ \d{1,2}, \d{4}\.$/.test(review)
    ? review
    : undefined;
const realDirectors = (director: string[] = []) =>
  director.filter((name) => name !== 'Unknown Director');

function Rating({ stars }: { stars: string }) {
  const score =
    (stars.match(/★/g)?.length ?? 0) + (stars.includes('½') ? 0.5 : 0);
  return (
    <p
      role='img'
      aria-label={`Rated ${score} out of 5`}
      className='mt-1.5 text-sm leading-none tracking-wide text-main'
    >
      {stars}
    </p>
  );
}

function MovieItem({
  title,
  letterboxd_url,
  poster_url,
  rating,
  director,
  review: rawReview,
  release_year,
}: Movie) {
  const review = realReview(rawReview);
  const credits = [release_year, realDirectors(director).join(', ')]
    .filter(Boolean)
    .join(' · ');
  const seed = hashString(letterboxd_url || title);
  const discColorClass = `disc-color-${seed % DISC_COLOR_COUNT}`;
  const diskStyle = DISK_STYLES[seed % DISK_STYLES.length];

  return (
    <a
      href={letterboxd_url}
      target='_blank'
      rel='noopener noreferrer'
      className='movie-card mb-6 block h-full w-full rounded-xl'
      {...analyticsAttributes('movie_clicked', { label: title })}
    >
      <div className='flex items-start gap-4 rounded-lg border border-gray-200 bg-gray-100 p-4 dark:border-gray-700 dark:bg-gray-800 sm:hidden'>
        <Image
          src={poster_url}
          alt={`${title} poster`}
          width={96}
          height={128}
          className='h-32 w-24 shrink-0 rounded-md object-cover shadow-sm'
        />
        <div className='min-w-0 text-sm'>
          <p className='font-bold text-gray-900 dark:text-gray-100'>{title}</p>
          {credits && (
            <p className='mt-1 text-xs text-gray-600 dark:text-gray-300'>
              {credits}
            </p>
          )}
          {rating && <Rating stars={rating} />}
          {review && (
            <p className='mt-2 line-clamp-4 text-xs italic text-gray-600 dark:text-gray-300'>
              &ldquo;{review}&rdquo;
            </p>
          )}
        </div>
      </div>

      <div className='movie-frame hidden justify-center rounded-xl border border-gray-200 bg-gray-100 py-10 dark:border-gray-700 dark:bg-gray-800 sm:flex'>
        <div className='movie-art'>
          <div className={`disk ${discColorClass} ${diskStyle}`} />
          <div
            className='poster'
            style={{ backgroundImage: `url(${poster_url})` }}
          >
            {review && (
              <div className='poster-review'>
                <p className='line-clamp-[9] text-xs italic leading-snug text-white'>
                  &ldquo;{review}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className='mt-3 hidden sm:block'>
        <p className='line-clamp-2 text-sm font-bold leading-snug text-gray-900 dark:text-gray-100'>
          {title}
        </p>
        {credits && (
          <p className='mt-0.5 line-clamp-2 text-xs text-gray-600 dark:text-gray-300'>
            {credits}
          </p>
        )}
        {rating && <Rating stars={rating} />}
      </div>
    </a>
  );
}

const movieGridClass =
  'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

function MovieListSkeleton() {
  return (
    <div className={movieGridClass} aria-label='Loading recent movies'>
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div
          key={index}
          className='h-48 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800 sm:h-72'
          aria-hidden
        />
      ))}
    </div>
  );
}

export default function MovieList() {
  const {
    placeholder,
    items: movies,
    status,
    retry,
  } = useActivityFeed<Movie>(API_URL);
  if (status === 'loading')
    return (
      <div ref={placeholder} role='status'>
        <MovieListSkeleton />
      </div>
    );

  if (status === 'error' || movies.length === 0) {
    return (
      <p role='status' className='text-sm text-gray-600 dark:text-gray-300'>
        {status === 'error' ? (
          <>
            Unable to load movies.{' '}
            <button
              type='button'
              onClick={retry}
              className='underline underline-offset-4'
            >
              Try again
            </button>
          </>
        ) : (
          'No recent watches to show.'
        )}
      </p>
    );
  }

  return (
    <div className={movieGridClass}>
      {movies.map((movie) => (
        <MovieItem
          key={movie.letterboxd_url}
          title={movie.title}
          letterboxd_url={movie.letterboxd_url}
          poster_url={movie.poster_url}
          rating={movie.rating}
          director={movie.director}
          review={movie.review}
          release_year={movie.release_year}
        />
      ))}
    </div>
  );
}
