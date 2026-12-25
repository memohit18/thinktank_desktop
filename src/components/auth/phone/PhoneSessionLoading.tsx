import AuthTiles from '@/components/auth/phone/AuthTiles';
import styles from './phoneAuth.module.css';

/** Shown on phones and tablets while a stored session is checked or renewed. */
export default function PhoneSessionLoading() {
  return (
    <main className={styles.stage}>
      <AuthTiles layout="restore" />
      <RestoringText />
    </main>
  );
}

export function RestoringText() {
  return (
    <section role="status" className={`${styles.pane} ${styles.restorePane}`}>
      <h1 className="text-xl font-bold leading-[26px] tracking-[-0.3px]">
        Picking up where you left off
      </h1>
      <p className="mt-2 text-[15px] leading-[22px] text-foreground/75">
        This takes a moment.
      </p>
    </section>
  );
}
