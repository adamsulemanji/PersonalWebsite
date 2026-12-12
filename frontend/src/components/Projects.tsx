import Image from 'next/image';
import { FiArrowUpRight } from 'react-icons/fi';

import { projects, colorMap, type Project } from '@/assets/projects';
import { analyticsAttributes } from '@/lib/analytics';

function CategoryPills({ project }: { project: Project }) {
  const badgeColor = colorMap[project.color ?? 'blue'];
  return (
    <div className='mt-3 flex flex-wrap gap-1.5'>
      {project.categories?.map((category) => (
        <span
          key={category}
          className='inline-block rounded-full border border-black/10 px-3 py-1 text-xs font-semibold text-white dark:border-white/20'
          style={{ backgroundColor: badgeColor }}
        >
          {category}
        </span>
      ))}
    </div>
  );
}

function ProjectDate({ date }: { date: string }) {
  return (
    <p className='flex items-center text-xs text-gray-500 dark:text-white/70'>
      <span className='mr-2 h-2 w-2 rounded-full bg-gray-400 dark:bg-white/50' />
      {date}
    </p>
  );
}

function VisitLink({ project }: { project: Project }) {
  if (!project.url) return null;
  return (
    <a
      href={project.url}
      target='_blank'
      rel='noopener noreferrer'
      className='inline-flex w-fit items-center rounded-lg border border-gray-300 bg-gray-200 px-3 py-2 text-sm text-gray-900 transition-colors hover:bg-gray-300 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
      {...analyticsAttributes('project_clicked', {
        category: 'home-grid',
        label: project.title,
      })}
    >
      Visit {project.title} <FiArrowUpRight className='ml-1' />
    </a>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className='group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100 text-gray-900 shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-white lg:h-80 lg:shadow-lg lg:transition lg:duration-300 lg:focus-within:-translate-y-1 lg:hover:-translate-y-1'>
      <div className='lg:absolute lg:inset-0 lg:transition-transform lg:duration-500 lg:ease-out lg:group-focus-within:-translate-y-2/3 lg:group-hover:-translate-y-2/3'>
        <div className='relative aspect-[16/10] lg:mx-4 lg:mt-4 lg:aspect-auto lg:h-[calc(66.667%-2rem)]'>
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes='(min-width: 1024px) 260px, (min-width: 640px) 50vw, 100vw'
            className='object-cover lg:rounded-2xl lg:shadow-md'
          />
        </div>
        <div className='px-4 pt-4 lg:pt-8'>
          <h3 className='text-lg font-bold'>{project.title}</h3>
          <CategoryPills project={project} />
        </div>
      </div>
      <div className='flex flex-col justify-center gap-4 bg-gray-100 p-4 dark:bg-gray-800 lg:absolute lg:inset-0 lg:translate-y-2/3 lg:gap-3 lg:p-6 lg:opacity-0 lg:transition-all lg:duration-500 lg:ease-out lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100'>
        <p className='text-sm leading-relaxed text-gray-700 dark:text-white/90'>
          {project.description}
        </p>
        <ProjectDate date={project.date} />
        <VisitLink project={project} />
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3'>
      {projects.map((project) => (
        <ProjectCard key={project.title} project={project} />
      ))}
    </div>
  );
}
