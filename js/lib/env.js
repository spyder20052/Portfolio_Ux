/**
 * env — ce que le navigateur nous dit, une seule fois, pour tout le site.
 * Chaque module lit ces valeurs au lieu de refaire ses propres tests.
 */
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
const mqFine   = matchMedia('(pointer: fine)');
const mqDesk   = matchMedia('(min-width: 900px)');

export const env = {
  get reduced() { return mqReduce.matches; },
  get fine()    { return mqFine.matches; },
  get desktop() { return mqDesk.matches; },
};

/** Prevenir quand une de ces conditions bascule. */
export function onEnvChange(fn) {
  [mqReduce, mqFine, mqDesk].forEach((mq) => mq.addEventListener('change', fn));
  return () => [mqReduce, mqFine, mqDesk].forEach((mq) => mq.removeEventListener('change', fn));
}
