/**
 * Interactive - couche d'adaptation du projet.
 *
 * Les cartes Amicro n'ecoutent que la souris (onMouseEnter / onMouseLeave),
 * elles sont donc muettes au clavier. Elles acceptent en revanche une prop
 * `hovered?: boolean` qui court-circuite leur etat interne.
 *
 * Ce composant est le seul endroit ou le projet ajoute du comportement :
 * il suit le survol, le focus clavier et l'appui, puis pousse le resultat
 * dans `hovered`. Aucun composant recupere en amont n'est modifie.
 */
import React, { useCallback, useId, useRef, useState } from 'react';

export type InteractiveState = {
  hovered: boolean;
  focused: boolean;
  pressed: boolean;
  /** Vrai des que l'un des trois est actif. C'est ce qu'on passe aux cartes. */
  active: boolean;
};

export interface InteractiveProps {
  /** Recoit l'etat courant et rend le composant a piloter. */
  children: (state: InteractiveState) => React.ReactNode;
  /** Libelle lu par les lecteurs d'ecran. Rend l'element focusable. */
  label: string;
  /** Appele sur clic et sur Entree ou Espace. */
  onActivate?: () => void;
  className?: string;
}

export function Interactive({ children, label, onActivate, className = '' }: InteractiveProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  const release = useCallback(() => setPressed(false), []);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setPressed(true);
      onActivate?.();
    }
  }, [onActivate]);

  const onKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') setPressed(false);
  }, []);

  return (
    <div
      ref={ref}
      id={id}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed || undefined}
      className={`iv ${className}`}
      data-hovered={hovered || undefined}
      data-focused={focused || undefined}
      data-pressed={pressed || undefined}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => { setHovered(false); release(); }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={release}
      onPointerCancel={release}
      onFocus={() => setFocused(true)}
      onBlur={() => { setFocused(false); release(); }}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onClick={onActivate}
    >
      {children({ hovered, focused, pressed, active: hovered || focused || pressed })}
    </div>
  );
}
