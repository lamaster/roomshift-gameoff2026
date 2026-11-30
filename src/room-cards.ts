import { jamStages, rooms } from './campaign';
import { icon } from './pictograms';

export function buildRoomCards(list: HTMLElement) {
  const cards = jamStages.map((index) => {
    const room = rooms[index];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'room-card';
    button.dataset.room = room.key;
    button.disabled = true;
    const emblem =
      (
        {
          study: 'study',
          nursery: 'dollhouse',
          post: 'post',
          tower: 'clock',
          observatory: 'stars',
          studio: 'camera',
          theatre: 'stage',
          library: 'books',
          gamesroom: 'gamepiece'
        } as Record<string, string>
      )[room.key] ?? 'rooms';
    button.innerHTML =
      '<span class="room-photo" aria-hidden="true"></span><span class="card-emblem" aria-hidden="true">' +
      icon(emblem) +
      '</span><span class="room-status" aria-hidden="true" hidden></span>';
    const status = button.querySelector<HTMLElement>('.room-status')!;
    list.append(button);
    return { button, status, index };
  });
  list.addEventListener('keydown', (event) => {
    const available = cards.filter((card) => !card.button.disabled);
    const index = available.findIndex((card) => card.button === event.target);
    if (index < 0) return;
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = available.length - 1;
    else {
      const directions: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
      };
      const direction = directions[event.key];
      if (!direction) return;
      const origin = available[index].button.getBoundingClientRect();
      const cx = origin.left + origin.width / 2,
        cy = origin.top + origin.height / 2;
      let nearest = Infinity;
      available.forEach(({ button }, candidate) => {
        const box = button.getBoundingClientRect();
        const x = box.left + box.width / 2 - cx,
          y = box.top + box.height / 2 - cy;
        const [dx, dy] = direction;
        const forward = x * dx + y * dy;
        const sideGap = dx
          ? Math.max(0, origin.top - box.bottom, box.top - origin.bottom)
          : Math.max(0, origin.left - box.right, box.left - origin.right);
        const distance = forward + 2.5 * Math.abs(x * dy - y * dx) + sideGap * 5;
        if (forward > 2 && distance < nearest) {
          nearest = distance;
          next = candidate;
        }
      });
    }
    event.preventDefault();
    available[next].button.focus({ preventScroll: true });
    available[next].button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  return cards;
}
