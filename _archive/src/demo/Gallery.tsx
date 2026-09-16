import React from 'react';
import { ORIGINS, SOURCES, type Origin } from './registry';
import { Interactive } from '../components/interactive/Interactive';

// --- Amicro : eventails de cartes (motion/react) ---
import { CardArc5 } from '../components/amicro/CardArc5';
import { CardArc7 } from '../components/amicro/CardArc7';
import { CardLongArc5 } from '../components/amicro/CardLongArc5';
import { CardLinearSpread } from '../components/amicro/CardLinearSpread';
import { CardCornerFan } from '../components/amicro/CardCornerFan';
import { CardStampArc } from '../components/amicro/CardStampArc';
import { CardCascadeStagger } from '../components/amicro/CardCascadeStagger';
import { CardScatterSpread } from '../components/amicro/CardScatterSpread';
import { CardWheelFan } from '../components/amicro/CardWheelFan';
import { FocusBlur } from '../components/amicro/FocusBlur';
import { CardCarousel } from '../components/amicro/CardCarousel';
import { CardCoverFlow } from '../components/amicro/CardCoverFlow';
import { CardTimeMachine } from '../components/amicro/CardTimeMachine';
import { TextMorph } from '../components/amicro/TextMorph';

// --- Transitions.dev : React autonome, styles auto-injectes ---
import { LikeButton } from '../components/transitions/like-button';
import { SuccessCheck } from '../components/transitions/success-check';
import { Toggle } from '../components/transitions/toggle';
import { Checkbox } from '../components/transitions/checkbox-check';
import { TiltCard } from '../components/transitions/3d-tilt';
import { AvatarGroup } from '../components/transitions/avatar-group-hover';
import { LearnMore } from '../components/transitions/learn-more-hover';
import { Tooltip } from '../components/transitions/tooltip-open-close';
import { Accordion } from '../components/transitions/accordion';
import { SlidingTabs } from '../components/transitions/tabs-sliding';

// --- Canvas UI : WebGL sur du HTML reel ---
import { Ripple } from '../components/canvasui/Ripple';
import { DecryptReveal } from '../components/canvasui/DecryptReveal';

// --- Beautiful UI ---
import LoadingState from '../components/beautifui/LoadingState';
import ThinkingState from '../components/beautifui/ThinkingState';
import StreamingText from '../components/beautifui/StreamingText';
import ToolChips from '../components/beautifui/ToolChips';
import ContextCards from '../components/beautifui/ContextCards';
import CodeBlock from '../components/beautifui/CodeBlock';

/** Vrais visuels du portfolio, passes aux cartes via leur prop `images`. */
const SHOTS = [
  '/assets/projects/snaki/gallery-01-small.webp',
  '/assets/projects/visual-1/gallery-01-small.webp',
  '/assets/projects/shooting-1/hero-small.webp',
  '/assets/projects/zitawi/hero-small.webp',
  '/assets/projects/crispy/gallery-01-small.webp',
  '/assets/projects/visual-3/hero-small.webp',
  '/assets/projects/scan360/hero-small.webp',
];

/** Carousel et CoverFlow attendent des objets {src, title}. */
const TITLED = [
  { src: SHOTS[0], title: 'Snaki' },
  { src: SHOTS[1], title: 'Vintage' },
  { src: SHOTS[2], title: 'In Haircare' },
  { src: SHOTS[3], title: 'Zitawi' },
  { src: SHOTS[4], title: 'Crispy' },
  { src: SHOTS[5], title: 'Campagnes BDE' },
];

const AVATARS = ['SK', 'AM', 'TD', 'CU', 'BU'].map((initials, i) => (
  <span
    key={initials}
    className="av"
    style={{ background: `hsl(${i * 62 + 18} 62% 46%)` }}
    aria-label={`Membre ${initials}`}
  >
    {initials}
  </span>
));

/** Une vignette : titre, provenance cliquable, et le composant en vrai. */
function Slot({ name, children, wide }: { name: keyof typeof SOURCES | string; children: React.ReactNode; wide?: boolean }) {
  const s = SOURCES[name as string];
  return (
    <figure className={`slot${wide ? ' slot--wide' : ''}`}>
      <div className="slot__stage">{children}</div>
      <figcaption className="slot__foot">
        <span className="slot__name">{s ? s.title : name}</span>
        {s && <a className="slot__src" href={s.url} target="_blank" rel="noreferrer">source</a>}
        {s && <span className="slot__reacts">{s.reacts}</span>}
      </figcaption>
    </figure>
  );
}

function Section({ id, origin, children }: { id: string; origin: Origin; children: React.ReactNode }) {
  const o = ORIGINS[origin];
  return (
    <section className="sec" id={id}>
      <header className="sec__head">
        <h2 className="sec__title">{o.label}</h2>
        <p className="sec__note">{o.note}</p>
        <p className="sec__meta">
          <a href={o.site} target="_blank" rel="noreferrer">{o.site.replace('https://', '')}</a>
          <span>{o.licence}</span>
        </p>
      </header>
      <div className="grid">{children}</div>
    </section>
  );
}

/** Les eventails Amicro passent par Interactive : survol + focus + clic. */
function Fanned({ name, render }: { name: string; render: (active: boolean) => React.ReactNode }) {
  const s = SOURCES[name];
  return (
    <Slot name={name}>
      <Interactive label={`${s.title}, deployer l'eventail`}>
        {({ active }) => <>{render(active)}</>}
      </Interactive>
    </Slot>
  );
}

export default function Gallery() {
  const count = Object.keys(SOURCES).length;
  return (
    <main className="page">
      <header className="hero">
        <p className="hero__kicker">Bibliotheque de composants</p>
        <h1 className="hero__title">{count} composants qui repondent au doigt.</h1>
        <p className="hero__lead">
          Chaque element reagit au survol, au focus clavier et au clic. Le code vient de quatre
          bibliotheques, copie tel quel. Navigue a la touche Tab pour verifier le focus.
        </p>
        <nav className="hero__nav">
          <a href="#amicro">Amicro</a>
          <a href="#transitions">Transitions.dev</a>
          <a href="#canvasui">Canvas UI</a>
          <a href="#beautifui">Beautiful UI</a>
        </nav>
      </header>

      <Section id="amicro" origin="amicro">
        <Fanned name="CardArc5" render={(a) => <CardArc5 hovered={a} images={SHOTS} />} />
        <Fanned name="CardArc7" render={(a) => <CardArc7 hovered={a} images={SHOTS} />} />
        <Fanned name="CardLongArc5" render={(a) => <CardLongArc5 hovered={a} images={SHOTS} />} />
        <Fanned name="CardLinearSpread" render={(a) => <CardLinearSpread hovered={a} images={SHOTS} />} />
        <Fanned name="CardCornerFan" render={(a) => <CardCornerFan hovered={a} images={SHOTS} />} />
        <Fanned name="CardCascadeStagger" render={(a) => <CardCascadeStagger hovered={a} images={SHOTS} />} />
        <Fanned name="CardScatterSpread" render={(a) => <CardScatterSpread hovered={a} images={SHOTS} />} />
        <Fanned name="CardWheelFan" render={(a) => <CardWheelFan hovered={a} images={SHOTS} />} />
        <Slot name="FocusBlur"><FocusBlur /></Slot>
        <Slot name="CardStampArc"><CardStampArc images={SHOTS} /></Slot>
        <Slot name="CardCarousel" wide><CardCarousel images={TITLED} /></Slot>
        <Slot name="CardCoverFlow" wide><CardCoverFlow images={TITLED} /></Slot>
        <Slot name="CardTimeMachine" wide><CardTimeMachine /></Slot>
        <Slot name="TextMorph"><TextMorph /></Slot>
      </Section>

      <Section id="transitions" origin="transitions">
        <Slot name="LikeButton"><LikeButton /></Slot>
        <Slot name="SuccessCheck">
          <SuccessCheck>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
                 strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </SuccessCheck>
        </Slot>
        <Slot name="Toggle"><Toggle /></Slot>
        <Slot name="Checkbox"><Checkbox label="Me prevenir des nouveaux projets" /></Slot>
        <Slot name="LearnMore"><LearnMore /></Slot>
        <Slot name="Tooltip">
          <Tooltip id="tt-demo" content="Visible au survol et au focus clavier">
            {(triggerProps: Record<string, unknown>) => (
              <button type="button" {...triggerProps}>Pointe-moi</button>
            )}
          </Tooltip>
        </Slot>
        <Slot name="AvatarGroup">
          <AvatarGroup items={AVATARS} />
        </Slot>
        <Slot name="TiltCard">
          <TiltCard>
            <div className="tilt__card">
              <strong>Inclinaison 3D</strong>
              <span>Deplace le pointeur sur la carte.</span>
            </div>
          </TiltCard>
        </Slot>
        <Slot name="Accordion" wide>
          <Accordion title="Comment se deroule un projet ?">
            Un premier echange pour cadrer le besoin, une proposition chiffree,
            puis des points reguliers jusqu&apos;a la mise en ligne.
          </Accordion>
        </Slot>
        <Slot name="SlidingTabs" wide>
          <SlidingTabs tabs={['Design', 'Developpement', 'Direction artistique']} />
        </Slot>
      </Section>

      <Section id="canvasui" origin="canvasui">
        <Slot name="Ripple" wide>
          <Ripple className="cu" trigger="hover">
            <div className="cu__card">
              <strong>Ripple</strong>
              <span>Passe le pointeur, clique. Les ondes deforment ce vrai texte.</span>
            </div>
          </Ripple>
        </Slot>
        <Slot name="DecryptReveal" wide>
          <DecryptReveal className="cu">
            <div className="cu__card">
              <strong>Decrypt reveal</strong>
              <span>Les caracteres se recomposent au survol.</span>
            </div>
          </DecryptReveal>
        </Slot>
      </Section>

      <Section id="beautifui" origin="beautifui">
        <Slot name="LoadingState" wide><LoadingState /></Slot>
        <Slot name="ContextCards" wide><ContextCards /></Slot>
        <Slot name="ThinkingState" wide><ThinkingState /></Slot>
        <Slot name="ToolChips" wide><ToolChips /></Slot>
        <Slot name="StreamingText" wide><StreamingText /></Slot>
        <Slot name="CodeBlock" wide><CodeBlock /></Slot>
      </Section>
    </main>
  );
}
