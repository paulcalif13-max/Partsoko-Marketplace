'use client';

import Link from 'next/link';

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Plain-language description of what the data is used for (specific consent). */
  purpose: string;
  /** Optional extra disclosure, e.g. that data is shared with lenders. */
  sharing?: string;
  id?: string;
}

/**
 * Explicit, unticked-by-default consent box. The submit button of the parent form
 * should be disabled until `checked` is true, and the server re-checks consent.
 */
export default function ConsentCheckbox({ checked, onChange, purpose, sharing, id = 'consent' }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5 text-[12px] leading-relaxed text-gray-700">
      <label htmlFor={id} className="flex items-start gap-2.5 cursor-pointer">
        <input
          id={id}
          type="checkbox"
          required
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300"
        />
        <span>
          I agree that PARTSOKO may collect and use the personal details I enter here to {purpose}.
          {sharing ? <> {sharing}</> : null}{' '}
          I have read the{' '}
          <Link href="/privacy" target="_blank" className="font-semibold underline">Privacy Policy</Link>
          . I can withdraw my consent at any time at{' '}
          <Link href="/privacy/request" target="_blank" className="font-semibold underline">Privacy requests</Link>.
        </span>
      </label>
    </div>
  );
}
