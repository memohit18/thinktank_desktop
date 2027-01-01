import { Bar, Card, CARD_TITLE_CLASS, SMALL_CLASS } from '@/components/phone/kit';
import { formatDay, formatVolume } from '@/lib/phoneFormat';

/** Total weight lifted today next to the last session of the same workout. */
export default function LastTimeCard({
  lastKg,
  lastDate,
  todayKg,
}: {
  lastKg: number | null;
  lastDate?: string | null;
  todayKg: number;
}) {
  if (!lastKg) return null;
  const left = lastKg - todayKg;
  const max = Math.max(lastKg, todayKg);
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h2 className={CARD_TITLE_CLASS}>Against last time</h2>
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          {left > 0
            ? `${formatVolume(left)} more to match it`
            : `${formatVolume(-left)} more than last time`}
        </p>
      </div>
      {[
        {
          label: lastDate ? `Last time, ${formatDay(lastDate)}` : 'Last time',
          value: lastKg,
        },
        { label: 'Today', value: todayKg },
      ].map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-1.5">
          <div className="flex justify-between gap-3 text-sm leading-5">
            <span>{label}</span>
            <span className="font-semibold">{formatVolume(value)}</span>
          </div>
          <Bar label={label} value={value} max={max} />
        </div>
      ))}
    </Card>
  );
}
