const objectMarks: Record<string, string> = {
  portrait: 'portrait',
  dispatch: 'post',
  geartrain: 'gear',
  starchart: 'stars',
  dollhouse: 'dollhouse',
  lantern: 'stage',
  shelflift: 'books',
  tableautomaton: 'gamepiece'
};

export function icon(name: string) {
  return `<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}

export function objectIcon(id: string) {
  return objectMarks[id] ?? 'objects';
}
