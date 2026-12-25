'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  Check,
  CircleAlert,
  CircleX,
  Clock,
  Hourglass,
  ListTodo,
  Loader,
  MessageCircle,
  Paintbrush,
  X,
  type LucideIcon,
} from 'lucide-react';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  EmptyCard,
  Field,
  Hero,
  IconTile,
  KeyValues,
  Card,
  LIST_CLASS,
  PhoneButton,
  PhoneLink,
  PhonePage,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  Stats,
  Tag,
  TITLE_CLASS,
} from '@/components/phone/kit';
import {
  isTaskInFlight,
  type BackgroundTaskQueue,
} from '@/hooks/useBackgroundTaskQueue';
import type { BackgroundTask } from '@/lib/job-agent/types';
import { formatDayTime, sentenceCase, timeAgo } from '@/lib/phoneFormat';

const PAGE_SIZE = 10;

const taskName = (task: BackgroundTask) =>
  sentenceCase(task.type.replace(/[-.]+/g, ' '));

function statusTag(status: string): {
  label: string;
  tone: 'sky' | 'soft' | 'good' | 'danger';
  icon: LucideIcon;
} {
  switch (status) {
    case 'running':
      return { label: 'Running', tone: 'sky', icon: Loader };
    case 'queued':
    case 'pending':
      return { label: 'Queued', tone: 'soft', icon: Clock };
    case 'succeeded':
      return { label: 'Done', tone: 'good', icon: Check };
    case 'failed':
    case 'error':
      return { label: 'Failed', tone: 'danger', icon: X };
    default:
      return { label: sentenceCase(status), tone: 'soft', icon: Hourglass };
  }
}

/** Career, Tasks tab. The desktop version is CareerTasksPage. */
export default function PhoneTasks({ tasks }: { tasks: BackgroundTaskQueue }) {
  const openId = useSearchParams().get('task');
  const [shown, setShown] = useState(PAGE_SIZE);
  const open = tasks.items.find((task) => task.id === openId);
  const { queue, processed } = tasks;

  return (
    <PhonePage>
      <Stats
        on="card"
        items={[
          { label: 'Running', value: queue.length },
          { label: 'Done', value: tasks.succeeded },
          { label: 'Failed', value: tasks.openFailures },
        ]}
      />

      {tasks.items.length ? null : (
        <EmptyCard
          icon={ListTodo}
          tone="sky"
          title="Nothing is running"
          message="Syncing a job source or running an agent shows up here."
        >
          <PhoneLink href="/career/sources">Go to Discovery</PhoneLink>
        </EmptyCard>
      )}

      {queue.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="In the queue">Updates live</SectionTitle>
          <ul className={LIST_CLASS}>
            {queue.map((task, index) => (
              <TaskRow
                key={task.id}
                task={task}
                hint={
                  task.status === 'running'
                    ? `Started ${timeAgo(task.updatedAt)?.toLowerCase()}`
                    : index === 0
                      ? 'Next in line'
                      : `Number ${index + 1} in line`
                }
              />
            ))}
          </ul>
        </section>
      ) : null}

      {processed.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Finished" />
          <ul className={LIST_CLASS}>
            {processed.slice(0, shown).map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                hint={
                  (task.status === 'failed' && task.errorMap?.title) ||
                  timeAgo(task.updatedAt)
                }
              />
            ))}
          </ul>
          {processed.length > shown ? (
            <PhoneButton
              tone="outline"
              debounce={false}
              onClick={() => setShown(shown + PAGE_SIZE)}
            >
              Show more
            </PhoneButton>
          ) : null}
        </section>
      ) : null}

      <PhoneButton
        tone="outline"
        icon={Paintbrush}
        disabled={tasks.busy}
        onClick={tasks.enqueueMaintain}
      >
        {tasks.isEnqueueing ? 'Starting' : 'Run a clean-up'}
      </PhoneButton>

      {open ? <TaskDetail task={open} tasks={tasks} /> : null}
    </PhonePage>
  );
}

function TaskRow({
  task,
  hint,
}: {
  task: BackgroundTask;
  hint?: string | null;
}) {
  const { label, tone, icon } = statusTag(task.status);
  return (
    <li>
      <Link
        href={`/career/tasks?task=${encodeURIComponent(task.id)}`}
        className={ROW_CLASS}
      >
        <IconTile icon={icon} tone={tone === 'danger' ? 'danger' : 'soft'} />
        <RowText title={taskName(task)} hint={hint} />
        <Tag tone={tone}>{label}</Tag>
      </Link>
    </li>
  );
}

const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  comment: MessageCircle,
  resolved: Check,
  acknowledged: Check,
  failed: CircleAlert,
  error: CircleAlert,
  cancelled: CircleX,
};

function TaskDetail({
  task,
  tasks,
}: {
  task: BackgroundTask;
  tasks: BackgroundTaskQueue;
}) {
  const failed = task.status === 'failed';
  const resolution = task.resolutionStatus ?? 'open';
  const draft = tasks.draftFor(task.id);
  const activities = [...(task.activities ?? [])].reverse();

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          href="/career/tasks"
          backLabel="Back to tasks"
          title={taskName(task)}
        />
      }
    >
      {failed ? (
        <Hero tone="danger">
          <h2 className={TITLE_CLASS}>
            {task.errorMap?.title ?? 'This task failed'}
          </h2>
          <p className="mt-1.5 text-sm leading-[21px] [overflow-wrap:anywhere]">
            {task.errorMap?.why ?? task.error ?? 'No reason was given.'}
          </p>
          {task.errorMap?.resolveHint ? (
            <p className="mt-1.5 text-sm leading-[21px]">
              {task.errorMap.resolveHint}
            </p>
          ) : null}
        </Hero>
      ) : null}
      {task.errorMap?.agentAction === 'open_agents' ? (
        <PhoneLink href="/career/agents">Open Agents</PhoneLink>
      ) : null}

      <Card>
        <KeyValues
          items={[
            { label: 'Status', value: statusTag(task.status).label },
            ...(failed && resolution !== 'open'
              ? [{ label: 'Follow-up', value: sentenceCase(resolution) }]
              : []),
            { label: 'Queue', value: task.queueName },
            { label: 'Created', value: formatDayTime(task.createdAt) },
            { label: 'Updated', value: formatDayTime(task.updatedAt) },
          ]}
        />
      </Card>

      {activities.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Activity" />
          <ul className={LIST_CLASS}>
            {activities.map((activity) => (
              <li key={activity.id} className={ROW_CLASS}>
                <IconTile icon={ACTIVITY_ICONS[activity.kind] ?? Clock} />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <RowText
                    title={activity.message}
                    hint={formatDayTime(activity.createdAt)}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {failed && resolution === 'open' ? (
        <>
          <Field
            label="Add a comment"
            on="page"
            rows={3}
            value={draft}
            placeholder="What did you find?"
            onChange={(value) => tasks.setDraft(task.id, value)}
          />
          {draft.trim() ? (
            <PhoneButton
              tone="soft"
              disabled={tasks.busy}
              onClick={() => tasks.comment(task.id)}
            >
              Save comment
            </PhoneButton>
          ) : null}
          <div className="flex gap-2">
            <PhoneButton
              tone="outline"
              className="flex-1"
              disabled={tasks.busy}
              onClick={() => tasks.resolve(task.id, 'acknowledged')}
            >
              Acknowledge
            </PhoneButton>
            <PhoneButton
              tone="ink"
              className="flex-1"
              disabled={tasks.busy}
              onClick={() => tasks.resolve(task.id, 'resolved')}
            >
              Mark resolved
            </PhoneButton>
          </div>
        </>
      ) : null}

      {isTaskInFlight(task.status) ? (
        <PhoneButton
          tone="danger"
          disabled={tasks.busy}
          onClick={() => tasks.cancel(task.id)}
        >
          Cancel task
        </PhoneButton>
      ) : null}

      {!failed && !activities.length ? (
        <p className={`text-center text-muted-foreground ${SMALL_CLASS}`}>
          No activity to show.
        </p>
      ) : null}
    </PhoneFullScreen>
  );
}
