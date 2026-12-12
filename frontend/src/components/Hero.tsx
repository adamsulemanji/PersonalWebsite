import { ArrowDownRight } from 'lucide-react';
import SocialLinks from '@/components/SocialLinks';
import { underlineLink } from '@/lib/styles';

const sections = [
  'Now',
  'About',
  'Experience',
  'Pictures',
  'Projects',
  'Writing',
  'Updates',
  'Books',
  'Movies',
  'Running',
];

export default function Hero() {
  return (
    <header
      id='section-intro'
      tabIndex={-1}
      className='grid gap-12 lg:grid-cols-[1fr_14rem] lg:gap-20'
    >
      <div>
        <p className='flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-gray-600 dark:text-gray-300'>
          <span className='h-px w-8 bg-main' /> Seattle, WA
        </p>
        <h1 className='my-7 font-serif text-5xl leading-none tracking-tight sm:text-7xl lg:text-8xl'>
          Hi, I’m <strong>Adam</strong>
          <span className='accent'>.</span>
        </h1>
        <div className='max-w-xl space-y-4 text-base leading-7 text-gray-600 dark:text-gray-300'>
          <p>
            I’m Adam Sulemanji, a software engineer on the{' '}
            <a
              href='https://aws.amazon.com/security-incident-response/'
              className={`text-gray-900 dark:text-white ${underlineLink}`}
            >
              Security Incident Response
            </a>{' '}
            team at Amazon Web Services. Before that, I worked on payments at
            Amazon and model customization and data labeling for SageMaker AI.
          </p>
          <p>
            I build things to learn and to make life easier for the people
            around me. Away from my keyboard, you’ll usually find me playing
            basketball, skiing, or out on a trail.
          </p>
        </div>
        <SocialLinks />
      </div>
      <nav aria-label='On this page'>
        <p className='mb-3 text-xs uppercase tracking-[0.2em] text-gray-600 dark:text-gray-300'>
          On this page
        </p>
        <ol className='grid grid-cols-2 gap-x-5 lg:grid-cols-1'>
          {sections.map((title, index) => (
            <li
              key={title}
              className='border-t border-gray-200 dark:border-gray-700'
            >
              <a
                href={`#section-${title.toLowerCase()}`}
                className='group flex min-h-11 items-center gap-2 text-sm transition-colors hover:text-main'
              >
                <span
                  aria-hidden
                  className='text-xs tabular-nums text-gray-500 dark:text-gray-400'
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                {title}
                <ArrowDownRight
                  aria-hidden
                  size={15}
                  className='ml-auto hidden text-main opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block'
                />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </header>
  );
}
