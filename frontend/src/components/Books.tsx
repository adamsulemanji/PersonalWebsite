import type { CSSProperties } from 'react';
import '../styles/book.css';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { books } from '@/assets/books';

type BookCSSProperties = CSSProperties & { '--book-depth': string };

export default function Books() {
  return (
    <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
      {books.map((book) => (
        <a
          href={book.goodreads_url}
          target='_blank'
          rel='noopener noreferrer'
          className='book-card block rounded-xl'
          key={book.goodreads_url}
        >
          <div className='book-stage relative flex h-64 items-center justify-center rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800'>
            <div
              className='book'
              style={
                {
                  '--book-depth': `${book.book_thickness}px`,
                } as BookCSSProperties
              }
            >
              <div className='book-back' />
              <div className='book-edge' />
              <div className='book-page' />
              <Image
                src={book.img_url}
                alt=''
                className='book-cover'
                width={120}
                height={180}
              />
            </div>
            <span className='book-link absolute inset-x-0 bottom-3 flex items-center justify-center gap-1 text-xs font-medium text-main'>
              View on Goodreads
              <ArrowUpRight size={12} aria-hidden />
            </span>
          </div>
          <div className='mt-3'>
            <p className='text-sm font-bold leading-snug text-gray-900 dark:text-gray-100'>
              {book.title}
            </p>
            <p className='mt-0.5 text-xs text-gray-600 dark:text-gray-300'>
              {book.author}
            </p>
          </div>
        </a>
      ))}
    </div>
  );
}
