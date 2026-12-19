/* @jsxImportSource react */
'use client';
import { useEffect, useRef, useState } from 'react';
import './label-maker.css';
import { labelMakerHtml, setupLabelMaker, type Tag } from './label-maker';

export interface LabelMakerProps {
  /** Name of the hidden input that carries the tags, comma separated, for forms. */
  name?: string;
  /** Labels already on the desk. Uncontrolled: later changes are ignored. */
  defaultTags?: Tag[];
  onTagsChange?: (tags: string[]) => void;
}

export function LabelMaker({
  name,
  defaultTags,
  onTagsChange,
}: LabelMakerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [html] = useState(() => labelMakerHtml({ name, tags: defaultTags }));
  const onChange = useRef(onTagsChange);
  useEffect(() => {
    onChange.current = onTagsChange;
  });

  useEffect(() => {
    const root = ref.current!;
    setupLabelMaker(root);
    const listener = (e: Event) =>
      onChange.current?.((e as CustomEvent<{ tags: string[] }>).detail.tags);
    root.addEventListener('tagschange', listener);
    return () => root.removeEventListener('tagschange', listener);
  }, []);

  return (
    <div ref={ref} className="lm" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
