import { ChevronDown } from 'lucide-react';
import { CodeBlock, DifficultyTag } from '@/components/code/phone/codeParts';
import {
  Card,
  CARD_TITLE_CLASS,
  SectionTitle,
  Tag,
} from '@/components/phone/kit';
import { formatCompactValue } from '@/lib/code/formatDisplayValue';
import type { CodeQuestion } from '@/lib/code/questions';

export default function PhoneQuestion({
  question,
}: {
  question: CodeQuestion;
}) {
  const topic = question.pattern || question.category;
  const more = [
    { title: 'Hints', items: question.hints },
    { title: 'Edge cases', items: question.edgeCases },
    { title: 'Follow-up questions', items: question.followUps },
  ].filter(({ items }) => items.length > 0);

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <DifficultyTag difficulty={question.difficulty} />
        {topic ? <Tag tone="lavender">{topic}</Tag> : null}
        {question.status === 'solved' ? <Tag tone="good">Solved</Tag> : null}
      </div>

      <p className="whitespace-pre-line text-sm leading-[21px]">
        {question.description}
      </p>

      {question.examples.map((example) => (
        <Card key={example.label} className="flex flex-col gap-3">
          <h2 className={CARD_TITLE_CLASS}>{example.label}</h2>
          <CodeBlock label="Input">
            {formatCompactValue(example.input)}
          </CodeBlock>
          <CodeBlock label="Answer">
            {formatCompactValue(example.output)}
          </CodeBlock>
          {example.explanation ? (
            <p className="text-sm leading-[21px] text-muted-foreground">
              {example.explanation}
            </p>
          ) : null}
        </Card>
      ))}

      {question.constraints.length ? (
        <>
          <SectionTitle title="Constraints" />
          <Card>
            <ul className="flex flex-col gap-1.5 text-sm leading-[21px]">
              {question.constraints.map((constraint) => (
                <li key={constraint} className="break-words">
                  {constraint}
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}

      {more.length ? (
        <div className="divide-y divide-border rounded-[1.375rem] bg-card px-4">
          {more.map(({ title, items }) => (
            <details key={title} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                {title}
                <ChevronDown
                  className="size-[18px] shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden
                />
              </summary>
              <ul className="flex list-disc flex-col gap-1.5 pb-4 pl-4 text-sm leading-[21px] text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      ) : null}
    </>
  );
}
