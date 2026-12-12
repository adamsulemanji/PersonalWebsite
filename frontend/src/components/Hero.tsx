import SocialLinks from '@/components/SocialLinks';
import { underlineLink } from '@/lib/styles';

export default function Hero() {
  return (
    <header id='section-intro' tabIndex={-1}>
      <p className='flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-gray-600 dark:text-gray-300'>
        <span className='h-px w-8 bg-main' /> Seattle, WA
      </p>
      <h1 className='my-7 font-serif text-5xl leading-none tracking-tight sm:text-7xl lg:text-8xl'>
        Hi, I’m <strong>Adam</strong>
        <span className='accent'>.</span>
      </h1>
      <div className='max-w-2xl space-y-4 text-base leading-7 text-gray-600 dark:text-gray-300'>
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
          I build things to learn and to make life easier for the people around
          me. Away from my keyboard, you’ll usually find me playing basketball,
          skiing, or out on a trail.
        </p>
      </div>
      <SocialLinks />
    </header>
  );
}
