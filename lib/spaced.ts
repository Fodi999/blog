import type { ReactNode } from 'react';

/** The same children with a space text node between neighbours. In a flex or grid row the space draws nothing
    (the gap does the spacing), but the page's text gets a word break: search engines and AI assistants that read
    the text no longer see «UsesKernelProgress» or «ISO 4017ISO 7089». */
export function spaced(nodes: ReactNode[]): ReactNode[] {
  return nodes.flatMap((n, i) => (i ? [' ', n] : [n]));
}
