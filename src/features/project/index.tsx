import type { Project } from '@/payload-types'
import { ProjectSection } from './section'
import { ProjectHeroClient } from './components/project-hero-client'

export function ProjectPage({ project }: { project: Project }) {
  return (
    <>
      <ProjectHeroClient project={project} />
      {project.content?.map((content) => (
        <ProjectSection key={content.id} content={content} />
      ))}
    </>
  )
}
