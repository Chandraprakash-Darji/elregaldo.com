/* @jsxImportSource react */
'use client';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import './otp-lock.css';
import { otpLockHtml, setupOtpLock } from './otp-lock';

export interface OtpLockProps {
  /** Demo only: the lock checks the code itself. In real use, check it in onComplete and call unlock() or reject(). */
  code?: string;
  onComplete?: (
    code: string,
    lock: { unlock: () => void; reject: () => void },
  ) => void;
}

export interface OtpLockHandle {
  /** Close the shackle and spin every wheel back to 0. */
  reset: () => void;
}

export const OtpLock = forwardRef<OtpLockHandle, OtpLockProps>(function OtpLock(
  { code, onComplete },
  ref,
) {
  const root = useRef<HTMLDivElement>(null);
  const [html] = useState(otpLockHtml);
  const onDone = useRef(onComplete);
  useEffect(() => {
    onDone.current = onComplete;
  });

  useImperativeHandle(
    ref,
    () => ({ reset: () => root.current?.dispatchEvent(new Event('otpreset')) }),
    [],
  );

  useEffect(() => {
    const el = root.current!;
    setupOtpLock(el);
    const listener = (e: Event) => {
      const { code, unlock, reject } = (e as CustomEvent).detail;
      onDone.current?.(code, { unlock, reject });
    };
    el.addEventListener('otpcomplete', listener);
    return () => el.removeEventListener('otpcomplete', listener);
  }, []);

  return (
    <div
      ref={root}
      className="ol"
      data-code={code}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
