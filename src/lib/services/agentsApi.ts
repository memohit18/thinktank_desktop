import type {
  AgentDefinition,
  AgentExecution,
} from '@/lib/agents/types';
import {
  unwrapJobAgentData,
  unwrapJobAgentList,
} from '@/lib/job-agent/response';
import { agentsService } from '@/lib/services/agents.service';
import { apiSlice } from './apiSlice';
import {
  RTK_QUERY_STABLE_CACHE,
  invalidateTagsOnSuccess,
} from './rtkQueryDefaults';

const opts = {
  keepUnusedDataFor: RTK_QUERY_STABLE_CACHE.keepUnusedDataFor,
};

export const agentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAgentDefinitions: builder.query<AgentDefinition[], void>({
      query: () => agentsService.definitions(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<AgentDefinition>(response),
      providesTags: ['AgentWorkspace'],
      ...opts,
    }),
    getAgentExecutions: builder.query<AgentExecution[], void>({
      query: () => agentsService.executions(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<AgentExecution>(response),
      providesTags: ['AgentWorkspace'],
      ...opts,
    }),
    createAgentExecution: builder.mutation<
      AgentExecution,
      { instruction: string; agentKeys?: string[] }
    >({
      query: (body) => ({
        url: agentsService.executions(),
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<AgentExecution>(response);
        if (!data) throw new Error('Invalid agent execution response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['AgentWorkspace']),
    }),
    cancelAgentExecution: builder.mutation<AgentExecution, string>({
      query: (id) => ({
        url: agentsService.cancelExecution(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<AgentExecution>(response);
        if (!data) throw new Error('Invalid cancel execution response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['AgentWorkspace']),
    }),
    decideAgentApproval: builder.mutation<
      { approval: { id: string; status: string }; execution: AgentExecution },
      { id: string; decision: 'approved' | 'rejected'; reason?: string }
    >({
      query: ({ id, decision, reason }) => ({
        url: agentsService.decideApproval(id),
        method: 'POST',
        body: { decision, reason },
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          approval: { id: string; status: string };
          execution: AgentExecution;
        }>(response);
        if (!data) throw new Error('Invalid approval decision response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['AgentWorkspace']),
    }),
    runAgentExecution: builder.mutation<
      { taskId: string; execution: AgentExecution },
      string
    >({
      query: (id) => ({
        url: agentsService.runExecution(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          taskId: string;
          execution: AgentExecution;
        }>(response);
        if (!data) throw new Error('Invalid agent run response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['AgentWorkspace']),
    }),
    resumeAgentExecution: builder.mutation<
      { taskId: string; execution: AgentExecution },
      string
    >({
      query: (id) => ({
        url: agentsService.resumeExecution(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          taskId: string;
          execution: AgentExecution;
        }>(response);
        if (!data) throw new Error('Invalid agent resume response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['AgentWorkspace']),
    }),
  }),
});

export const {
  useGetAgentDefinitionsQuery,
  useGetAgentExecutionsQuery,
  useCreateAgentExecutionMutation,
  useCancelAgentExecutionMutation,
  useDecideAgentApprovalMutation,
  useRunAgentExecutionMutation,
  useResumeAgentExecutionMutation,
} = agentsApi;
