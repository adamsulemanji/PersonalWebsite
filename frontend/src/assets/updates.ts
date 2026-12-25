import {
  Banana,
  Bot,
  Cake,
  Car,
  Castle,
  Church,
  Clover,
  CreditCard,
  Fish,
  Gem,
  Goal,
  GraduationCap,
  Guitar,
  LandPlot,
  Laptop,
  Luggage,
  Mountain,
  MountainSnow,
  Plane,
  ShieldCheck,
  Ship,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Tags,
  Ticket,
  TreePalm,
  Trophy,
  Umbrella,
  Users,
  Waves,
  type LucideIcon,
} from 'lucide-react';

export interface Update {
  icon: LucideIcon;
  description: string;
  url?: string;
  date: string;
}

export const updates: Update[] = [
  {
    icon: Users,
    description: 'Josh and Jackie came to visit me in Seattle',
    date: 'October 2026',
  },
  {
    icon: ShieldCheck,
    description: 'Started on a new team: AWS Security Incident Response',
    date: 'September 2026',
  },
  {
    icon: Plane,
    description:
      'Flew through a typhoon to get to Japan, then explored Tokyo, Kyoto, and Nara',
    date: 'September 2026',
  },
  {
    icon: Sunset,
    description: 'LARPed as a Phoenix local for a week',
    date: 'September 2026',
  },
  {
    icon: LandPlot,
    description: 'Back in Phoenix to play golf and celebrate our baat paki',
    date: 'September 2026',
  },
  {
    icon: Trophy,
    description:
      'BBA 2026 in Detroit over Labor Day weekend. The team went 0-6, but hanging with Mustafa made it a blast',
    date: 'September 2026',
  },
  {
    icon: Banana,
    description: 'Got all of my Seattle friends hooked on Bananagrams',
    date: 'August 2026',
  },
  {
    icon: Waves,
    description:
      'Phoenix again: a night at the JW Marriott and a water park day',
    date: 'August 2026',
  },
  {
    icon: Umbrella,
    description: 'Beach day in San Clemente',
    date: 'August 2026',
  },
  {
    icon: TreePalm,
    description:
      'Phoenix to see Zahra, then LA to see Taaha and Sarah for a baat paki and to meet the Adamji family',
    date: 'August 2026',
  },
  {
    icon: Star,
    description: 'August 1st, my favorite day of the year',
    date: 'August 2026',
  },
  {
    icon: Ship,
    description:
      'Zahra came to Seattle and we spent a few days on San Juan Island. It was beautiful',
    date: 'July 2026',
  },
  {
    icon: Sun,
    description: 'Phoenix to see Zahra',
    date: 'July 2026',
  },
  {
    icon: Goal,
    description:
      'Dad, Yasmin, and Raj came up to Seattle for July 4th week to watch Senegal vs Belgium at the World Cup',
    date: 'July 2026',
  },
  {
    icon: Fish,
    description:
      'Salt Lake City with Zahra: amazing Japanese food, a day trip to Park City, and learned a lot about eyes',
    date: 'June 2026',
  },
  {
    icon: Users,
    description: 'Dallas to see Josh, Jackie, and Laura',
    date: 'June 2026',
  },
  {
    icon: Church,
    description: 'Austin to celebrate Mark and Grace’s wedding',
    date: 'June 2026',
  },
  {
    icon: Cake,
    description: 'Celebrated my birthday with friends',
    date: 'May 23, 2026',
  },
  {
    icon: Guitar,
    description: 'Country bar night with Zahra',
    date: 'May 17, 2026',
  },
  {
    icon: Clover,
    description: 'St. Patrick’s Day in Chicago with Josh and Jackie',
    date: 'March 2026',
  },
  {
    icon: MountainSnow,
    description: 'Skiing in Whistler with BBC',
    date: 'March 2026',
  },
  {
    icon: CreditCard,
    description: 'Switched to a new team in Amazon Payments',
    date: 'February 2026',
  },
  {
    icon: MountainSnow,
    description: 'Went Skiing with Mustafa and Ryan @ Breckenridge, CO',
    date: 'January 2026',
  },
  {
    icon: Umbrella,
    description: 'Went to Florida again. Beach time',
    date: 'December 2025',
  },
  {
    icon: Bot,
    description:
      'Completed my first re:invent project working to democratize model customization through AI Agents. Check it out by clicking this update',
    date: 'Winter 2025',
    url: 'https://www.youtube.com/watch?v=BspjnO1Vjao&pp=ygUtc2FnZW1ha2VyIG1vZGVsIGN1c3RvbWl6YXRpb24gdXNpbmcgYWkgYWdlbnRz',
  },
  {
    icon: Ticket,
    description: 'Watched Texans vs Seahawks @ Lumen Field',
    date: 'October 2025',
  },
  {
    icon: Gem,
    description: 'Attended Zoher and Zahra Darugers wedding in Chicago',
    date: 'September 2025',
  },
  {
    icon: Mountain,
    description: 'Moved to Seattle and did my first big PNW hike',
    date: 'August 2025',
  },
  {
    icon: Trophy,
    description:
      'Flew to Detroit, drove to Toronto, went to Niagara Falls and competed in BBA. Went undefeated till the finals',
    date: 'August 2025',
  },
  {
    icon: Sparkles,
    description:
      'Got assigned to an AWS team doing GenAI for marketing in the SageMaker Ground Truth team. Also signed for an apartment',
    url: 'https://aws.amazon.com/sagemaker/ground-truth/',
    date: 'July 2025',
  },
  {
    icon: Luggage,
    description: 'Traveled to Japan for 2 weeks with my family',
    url: 'https://www.japan.travel/en/',
    date: 'July 2025',
  },
  {
    icon: Castle,
    description:
      'Traveled to Epic Universe in Orlando, Florida and got into an unfortunate car accident',
    url: 'https://www.universalorlando.com/web/en/us/theme-parks/universal-orlando-resort/epic-universe',
    date: 'June 2025',
  },

  {
    icon: TreePalm,
    description:
      'Traveled to San Diego for Memorial Day weekend and my birthday',
    date: 'May 2025',
  },
  {
    icon: Plane,
    description:
      'Traveled to London with my dad and watched Newcastle vs Chelsea',
    date: 'April 2025',
  },

  {
    icon: Car,
    description:
      'Got my car towed for the first time and hit on the SNKRS app for KOBE 6s',
    url: 'https://rapidrecoverytx.com/',
    date: 'Feb 13 2025',
  },
  {
    icon: Tags,
    description: 'Started working at company labeling LLM data for Mercor',
    url: 'https://deepmind.google/',
    date: 'Jan 2025',
  },
  {
    icon: MountainSnow,
    description: 'Went skiing at Steamboat, CO and Parkcity, UT',
    url: 'https://www.adamsulemanji.com',
    date: 'Dec 2024 - Jan 2025',
  },
  {
    icon: GraduationCap,
    description: 'Graduated from TAMU with my Masters in Computer Science',
    url: 'https://www.adamsulemanji.com',
    date: 'Dec 2024',
  },
  {
    icon: Laptop,
    description: 'Finished my internship at Amazon',
    url: 'https://www.amazon.com',
    date: 'Aug 2024',
  },
];
