/**
 * section — le registre des sections.
 *
 * Chaque section declare son selecteur et sa fonction d'initialisation.
 * Le registre ne monte une section que si son element est present, et
 * garde de quoi la demonter. C'est ce qui permet de travailler section
 * par section sans jamais toucher au reste.
 */
const mounted = new Map();

/**
 * @param {string} name     nom lisible, sert aux logs
 * @param {string} selector selecteur racine de la section
 * @param {(root: Element) => (void | (() => void))} setup
 *        recoit la racine, peut renvoyer une fonction de demontage
 */
export function defineSection(name, selector, setup) {
  return { name, selector, setup };
}

export function mountAll(sections) {
  for (const s of sections) {
    const root = document.querySelector(s.selector);
    if (!root) continue;
    try {
      const teardown = s.setup(root);
      mounted.set(s.name, typeof teardown === 'function' ? teardown : null);
    } catch (err) {
      console.error(`[section:${s.name}]`, err);
    }
  }
  return mounted;
}

export function unmountAll() {
  for (const [, teardown] of mounted) teardown?.();
  mounted.clear();
}
