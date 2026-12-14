'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export type SelectOption = { value: string; label: string };

type Props = {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  /** The field's id: a <label htmlFor> of it opens the list. */
  id?: string;
  /** The id of the visible label: read with the chosen value. */
  labelId?: string;
  describedBy?: string;
  /** Sizes and designations are set in the mono face. */
  mono?: boolean;
  className?: string;
};

const ROW = 38;
const LIST_MAX = 320;
/** The fixed header covers the top of the window. */
const HEADER = 76;

/**
 * The site's own drop-down list in place of the system one, which cannot be drawn in the site's style. It follows the
 * "select-only combobox" pattern: arrows, Home / End, Page Up / Down, Enter and Space, Escape, Tab and typing the first
 * letters work as in a system list.
 */
export function Select({ value, options, onChange, id, labelId, describedBy, mono = false, className = '' }: Props) {
  const auto = useId();
  const base = id ?? auto;
  const listId = `${base}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState({ up: false, max: LIST_MAX });
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const scroll = useRef<'centre' | 'near' | null>(null);
  const typed = useRef({ text: '', at: 0 });
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const last = options.length - 1;

  function show(index: number) {
    const r = btn.current?.getBoundingClientRect();
    if (r) {
      const need = Math.min(LIST_MAX, options.length * ROW + 10);
      const below = window.innerHeight - r.bottom - 14;
      const above = r.top - HEADER - 8;
      const up = below < need && above > below;
      setPlace({ up, max: Math.max(150, Math.min(LIST_MAX, up ? above : below)) });
    }
    scroll.current = 'centre';
    setActive(index);
    setOpen(true);
  }

  function move(index: number) {
    scroll.current = 'near';
    setActive(Math.max(0, Math.min(last, index)));
  }

  function choose(index: number) {
    setOpen(false);
    const o = options[index];
    if (o && o.value !== value) onChange(o.value);
  }

  /** The option the typed letters lead to: by its beginning, else by any place in it. */
  function find(key: string): number {
    const now = Date.now();
    const t = typed.current;
    t.text = now - t.at < 700 ? t.text + key.toLowerCase() : key.toLowerCase();
    t.at = now;
    const labels = options.map((o) => o.label.toLowerCase());
    const from = labels.findIndex((l) => l.startsWith(t.text));
    return from >= 0 ? from : labels.findIndex((l) => l.includes(t.text));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.ctrlKey || e.metaKey) return;
    const k = e.key;
    const letter = k.length === 1 && k !== ' ';
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') show(selected);
      else if (k === 'Home') show(0);
      else if (k === 'End') show(last);
      else if (letter) {
        const i = find(k);
        show(i >= 0 ? i : selected);
      } else return;
      e.preventDefault();
      return;
    }
    if (k === 'Tab') {
      choose(active);
      return;
    }
    if (k === 'ArrowDown') move(active + 1);
    else if (k === 'ArrowUp') {
      if (e.altKey) choose(active);
      else move(active - 1);
    } else if (k === 'Home') move(0);
    else if (k === 'End') move(last);
    else if (k === 'PageDown') move(active + 8);
    else if (k === 'PageUp') move(active - 8);
    else if (k === 'Enter' || k === ' ') choose(active);
    else if (k === 'Escape') setOpen(false);
    else if (letter) {
      const i = find(k);
      if (i >= 0) move(i);
    } else return;
    e.preventDefault();
  }

  // the list is closed by a press anywhere outside the field
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [open]);

  // the list alone is scrolled to the option in hand — never the page
  useLayoutEffect(() => {
    const l = list.current;
    const how = scroll.current;
    scroll.current = null;
    if (!open || !l || !how) return;
    const el = l.children[active] as HTMLElement | undefined;
    if (!el) return;
    if (how === 'centre') l.scrollTop = el.offsetTop - (l.clientHeight - el.offsetHeight) / 2;
    else if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop - 4;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight + 4;
  }, [open, active]);

  const face = mono ? 'font-mono' : '';

  return (
    // inline-size containment: a long option does not widen the column the field stands in (a system list never did)
    <div ref={box} className={`relative contain-inline-size ${className}`}>
      <button
        ref={btn}
        type="button"
        id={base}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelId ? `${labelId} ${base}` : undefined}
        aria-describedby={describedBy}
        aria-activedescendant={open ? `${base}-o${active}` : undefined}
        onClick={() => {
          // Safari does not move the focus to a pressed button: the keys would go nowhere
          btn.current?.focus();
          if (open) setOpen(false);
          else show(selected);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border bg-ink py-2.5 pr-3.5 pl-3.5 text-left text-[14px] text-on-ink outline-none transition-colors duration-150 focus-visible:border-signal ${
          open ? 'border-signal' : 'border-hairline-ink-strong hover:border-on-ink-muted'
        } ${face}`}
      >
        {/* a long name goes on to a second line: its end is often what tells two options apart */}
        <span className="min-w-0 break-words leading-snug">{options[selected]?.label}</span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-[transform,color] duration-200 ${open ? 'rotate-180 text-signal' : 'text-on-ink-muted'}`} />
      </button>
      <div
        ref={list}
        id={listId}
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        hidden={!open}
        // a press in the list (its scroll bar too) leaves the focus on the field
        onMouseDown={(e) => e.preventDefault()}
        style={{ maxHeight: place.max }}
        className={`menu-pop absolute inset-x-0 z-40 overflow-y-auto overscroll-contain rounded-lg border border-hairline-ink-strong bg-ink-2 p-1 [scrollbar-color:var(--color-hairline-ink-strong)_transparent] [scrollbar-width:thin] ${
          place.up ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
        }`}
      >
        {options.map((o, i) => {
          const on = i === selected;
          return (
            <div
              key={o.value}
              id={`${base}-o${i}`}
              role="option"
              aria-selected={on}
              onMouseMove={() => {
                if (i !== active) setActive(i);
              }}
              onClick={() => {
                choose(i);
                btn.current?.focus();
              }}
              className={`flex min-h-[38px] cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-[14px] leading-tight ${face} ${on ? 'text-signal' : 'text-on-ink'} ${
                i === active ? 'bg-on-ink/[0.08]' : ''
              }`}
            >
              <span className="min-w-0 break-words leading-snug">{o.label}</span>
              {on ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
