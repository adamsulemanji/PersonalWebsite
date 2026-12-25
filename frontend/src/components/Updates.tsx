import { updates } from '@/assets/updates';
import { analyticsAttributes } from '@/lib/analytics';
import { metaLabel } from '@/lib/styles';

export default function Updates() {
  return (
    <div className='space-y-[-2px]'>
      {updates.map((update) => {
        const Icon = update.icon;
        const inner = (
          <div className='flex w-full flex-col gap-2 overflow-hidden rounded-md p-3 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex min-w-0 items-start gap-3'>
              <Icon
                size={18}
                strokeWidth={1.5}
                className='mt-0.5 shrink-0 text-gray-500 dark:text-gray-400 sm:mt-[3px]'
                aria-hidden
              />
              <p className='min-w-0 break-words pr-2 text-sm font-light sm:text-base'>
                {update.description}
              </p>
            </div>

            <div
              className='mx-2 hidden flex-grow items-center sm:flex'
              aria-hidden
            >
              <span className='w-full border-b-2 border-dotted border-gray-300 dark:border-gray-600' />
            </div>

            <div className='flex-shrink-0 pl-[30px] sm:pl-0'>
              <p className={`whitespace-nowrap ${metaLabel}`}>{update.date}</p>
            </div>
          </div>
        );

        const sharedProps = {
          className: 'block w-full',
          ...analyticsAttributes('update_clicked', {
            date: update.date,
            label: update.description,
          }),
        };

        if (update.url) {
          return (
            <a
              key={update.description}
              {...sharedProps}
              href={update.url}
              target='_blank'
              rel='noopener noreferrer'
            >
              {inner}
            </a>
          );
        }

        return (
          <div key={update.description} {...sharedProps}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}
