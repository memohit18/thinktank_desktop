'use client';

import { Upload } from 'lucide-react';
import { ErrorList } from '@/components/code/phone/codeParts';
import { PhoneButton } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useBulkUpload } from '@/hooks/useBulkUpload';

export default function PhoneBulkUpload({ onClose }: { onClose: () => void }) {
  const form = useBulkUpload();
  return (
    <PhoneSheet
      title="Bulk upload questions"
      onClose={onClose}
      footer={
        <PhoneButton
          icon={Upload}
          disabled={form.isLoading}
          onClick={() => void form.upload()}
        >
          {form.isLoading ? 'Uploading' : 'Upload'}
        </PhoneButton>
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        Paste JSON with your questions. Test cases are optional.
      </p>
      <textarea
        aria-label="Questions as JSON"
        rows={11}
        value={form.jsonText}
        onChange={(event) => form.setJsonText(event.target.value)}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        className="w-full shrink-0 rounded-[1.375rem] bg-inverse p-4 font-mono text-base leading-6 text-inverse-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-[13px] sm:leading-5"
      />
      <div className="grid grid-cols-2 gap-2">
        <PhoneButton tone="soft" onClick={form.loadExample}>
          Load example
        </PhoneButton>
        <PhoneButton tone="soft" onClick={form.formatJson}>
          Format JSON
        </PhoneButton>
      </div>
      <ErrorList errors={form.errors} />
      {form.uploadResult ? (
        <p
          role="status"
          className="rounded-2xl bg-difficulty-easy-bg px-4 py-3 text-[13px] font-semibold leading-[18px] text-difficulty-easy-text"
        >
          {form.uploadResult}
        </p>
      ) : null}
    </PhoneSheet>
  );
}
