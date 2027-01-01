export interface Project {
  title: string;
  description: string;
  url?: string;
  date: string;
  /** Card image. */
  image: string;
  categories?: string[];
  color?: keyof typeof colorMap;
}

/** Category-pill background colors (see /design.md — pills carry the color). */
export const colorMap = {
  red: '#f87171',
  blue: '#60a5fa',
  green: '#2dd4bf',
  purple: '#a78bfa',
  orange: '#fb923c',
  banana: '#facc15',
  sky: '#38bdf8',
  pink: '#f56565',
} as const;

export const projects: Project[] = [
  {
    title: 'Personal Website',
    description:
      'A personal portfolio overengineered using AWS services and custom CI/CD pipeline.',
    url: 'https://adamsulemanji.com',
    date: 'Dec 2024 - Present',
    image: '/images/me.webp',
    categories: ['cdk', 'tailwind', 'aws', 'hosting'],
    color: 'orange',
  },
  {
    title: 'Create ACS app',
    description:
      'Command line tool to create full cdk applications with a single command.',
    date: 'September 2024 - Present',
    url: 'https://github.com/adamsulemanji',
    image: '/images/systemdiagram.webp',
    categories: ['cli', 'ci/cd', 'aws'],
    color: 'green',
  },
  {
    title: 'Course Monitoring',
    description:
      'A course monitoring tool for students about TAMU classes (unfortunately not available anymore)',
    date: 'May 2022 - Present',
    url: 'https://courses.adamsulemanji.com/',
    image: '/images/coursemonitoring.webp',
    categories: ['eventbridge', 'lambda', 'dynamodb'],
    color: 'purple',
  },
  {
    title: 'Letterboxd Movie Scraper',
    description:
      'A movie scraper for most recent movies on letterboxd and of course its overengineered',
    date: 'January 2025 - Present',
    url: 'https://api.fast.adamsulemanji.com/',
    image: '/images/letterboxd.webp',
    categories: ['webscrapping', 'dynamodb'],
    color: 'red',
  },
  {
    title: 'BANANAS',
    description:
      'Online Bananagrams for my friends and me. Race up to 8 players live, or take on the daily puzzle.',
    date: 'April 2025 - Present',
    url: 'https://bananas.adamsulemanji.com/',
    image: '/images/bananas.webp',
    categories: ['websockets', 'serverless', 'next.js'],
    color: 'banana',
  },
  {
    title: 'Anki Add-ons',
    description:
      'A pixel-art greenhouse that grows as you study (my take on Anki Flower Garden by Skyfox-io), plus quiet automatic syncing.',
    date: 'December 2026 - Present',
    url: 'https://github.com/adamsulemanji/anki-addons',
    image: '/images/ankiaddons.webp',
    categories: ['python', 'anki', 'pixel art'],
    color: 'green',
  },
  {
    title: 'Model Customization through AI Agents',
    description:
      'Democratizing model customization through AI agents and evaluation ',
    url: 'https://aws.amazon.com/sagemaker/ai/model-customization/',
    date: 'October 2025 - Jan 2026',
    image: '/images/sagemaker.webp',
    categories: [],
    color: 'pink',
  },
];
