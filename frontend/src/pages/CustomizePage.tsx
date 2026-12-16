import type { CSSProperties } from 'react';
import { BoothButton } from '../components/BoothButton';
import { ScreenShell } from '../components/ScreenShell';
import { BORDERS } from '../data/borders';
import { resolveAssetUrl } from '../lib/compose';
import type { BorderDefinition } from '../types';

interface CustomizePageProps {
  photo: string;
  selected: BorderDefinition;
  onSelect: (border: BorderDefinition) => void;
  onConfirm: () => void;
  onRetake: () => void;
}

export function CustomizePage({ photo, selected, onSelect, onConfirm, onRetake }: CustomizePageProps) {
  return (
    <ScreenShell
      eyebrow="Step 2 of 4"
      heading="Choose your universe"
      subheading={selected.description}
      accent={selected.accent}
      wide
    >
      <div className="customize">
        <figure className="customize__preview">
          <img className="customize__photo" src={photo} alt="Your photo" />
          <img
            className="customize__frame"
            src={resolveAssetUrl(selected.src)}
            alt=""
            aria-hidden="true"
          />
        </figure>

        <div className="customize__frames" role="radiogroup" aria-label="Photo frames">
          {BORDERS.map((border) => {
            const active = border.id === selected.id;
            return (
              <button
                key={border.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`frame-tile ${active ? 'frame-tile--active' : ''}`.trim()}
                style={{ '--tile-accent': border.accent } as CSSProperties}
                onClick={() => onSelect(border)}
              >
                <span className="frame-tile__thumb">
                  <img className="frame-tile__photo" src={photo} alt="" aria-hidden="true" />
                  <img
                    className="frame-tile__overlay"
                    src={resolveAssetUrl(border.src)}
                    alt=""
                    aria-hidden="true"
                  />
                </span>
                <span className="frame-tile__name">{border.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="button-row">
        <BoothButton variant="ghost" onClick={onRetake}>
          Retake photo
        </BoothButton>
        <BoothButton size="xl" onClick={onConfirm}>
          Use this frame
        </BoothButton>
      </div>
    </ScreenShell>
  );
}
