'use client';

import { useToastAction } from '@/hooks/useToastAction';
import {
  useCreateCareerEducationMutation,
  useCreateCareerExperienceMutation,
  useCreateCareerProjectMutation,
  useCreateCareerSkillMutation,
  useDeleteCareerEducationMutation,
  useDeleteCareerExperienceMutation,
  useDeleteCareerProjectMutation,
  useDeleteCareerSkillMutation,
  useGetCareerEducationsQuery,
  useGetCareerExperiencesQuery,
  useGetCareerProjectsQuery,
  useGetCareerSkillsQuery,
} from '@/lib/services/careerApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

/** Experience, skills, education and projects of the career profile. */
export function useCareerFoundation() {
  const { isLocked, run } = useToastAction();
  const experiences = useGetCareerExperiencesQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const skills = useGetCareerSkillsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const educations = useGetCareerEducationsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const projects = useGetCareerProjectsQuery(undefined, RTK_QUERY_FRESH_CACHE);

  const [createExperience] = useCreateCareerExperienceMutation();
  const [deleteExperience] = useDeleteCareerExperienceMutation();
  const [createSkill] = useCreateCareerSkillMutation();
  const [deleteSkill] = useDeleteCareerSkillMutation();
  const [createEducation] = useCreateCareerEducationMutation();
  const [deleteEducation] = useDeleteCareerEducationMutation();
  const [createProject] = useCreateCareerProjectMutation();
  const [deleteProject] = useDeleteCareerProjectMutation();

  /** Saves a change, reloads its list, and says so. */
  async function change(
    list: { refetch: () => unknown },
    action: () => Promise<unknown>,
    messages: { success: string; error: string },
  ) {
    const worked = await run(action, messages);
    if (worked) list.refetch();
    return worked;
  }

  return {
    experiences: experiences.data ?? [],
    skills: skills.data ?? [],
    educations: educations.data ?? [],
    projects: projects.data ?? [],
    isLoading:
      experiences.isLoading ||
      skills.isLoading ||
      educations.isLoading ||
      projects.isLoading,
    busy: isLocked,
    addExperience: (company: string, title: string, isCurrent = false) =>
      change(
        experiences,
        () =>
          createExperience({
            company: company.trim(),
            title: title.trim(),
            isCurrent,
          }).unwrap(),
        { success: 'Experience added', error: 'Could not add experience' },
      ),
    removeExperience: (id: string) =>
      change(experiences, () => deleteExperience(id).unwrap(), {
        success: 'Experience removed',
        error: 'Could not delete experience',
      }),
    addSkill: (name: string) =>
      change(skills, () => createSkill({ name: name.trim() }).unwrap(), {
        success: 'Skill added',
        error: 'Could not add skill',
      }),
    removeSkill: (id: string) =>
      change(skills, () => deleteSkill(id).unwrap(), {
        success: 'Skill removed',
        error: 'Could not delete skill',
      }),
    addEducation: (institution: string, degree: string) =>
      change(
        educations,
        () =>
          createEducation({
            institution: institution.trim(),
            degree: degree.trim() || undefined,
          }).unwrap(),
        { success: 'Education added', error: 'Could not add education' },
      ),
    removeEducation: (id: string) =>
      change(educations, () => deleteEducation(id).unwrap(), {
        success: 'Education removed',
        error: 'Could not delete education',
      }),
    addProject: (name: string, description: string) =>
      change(
        projects,
        () =>
          createProject({
            name: name.trim(),
            description: description.trim() || undefined,
          }).unwrap(),
        { success: 'Project added', error: 'Could not add project' },
      ),
    removeProject: (id: string) =>
      change(projects, () => deleteProject(id).unwrap(), {
        success: 'Project removed',
        error: 'Could not delete project',
      }),
  };
}

export type CareerFoundation = ReturnType<typeof useCareerFoundation>;
