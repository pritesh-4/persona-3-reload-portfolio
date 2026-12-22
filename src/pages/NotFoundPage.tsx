import { useEffect, type FC } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateRow } from '../components/shared/PlateRow';
import { ALL_MENU_DESTINATIONS } from '../data/menuConfig';

interface NotFoundPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

export const NotFoundPage: FC<NotFoundPageProps> = ({ onNavigate, onBackToMenu }) => {
  useEffect(() => {
    console.warn(`No route matches ${window.location.pathname}`);
  }, []);

  return (
    <PlateLayout title="Not found" currentRoute="" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero title="Not here" characterId="makoto" lead="There is no page at this address. The menu has every section.">
        <button type="button" className="pl-button" onClick={onBackToMenu}>
          <span>Back to the menu</span>
        </button>
      </PlateHero>
      <section className="pl-deep" aria-label="All sections">
        <div className="pl-wrap">
          <ul className="pl-rows">
            {ALL_MENU_DESTINATIONS.map((d) => (
              <PlateRow key={d.id} compact name={d.label} onSelect={() => onNavigate(d.route)}>
                {d.description}
              </PlateRow>
            ))}
          </ul>
        </div>
      </section>
    </PlateLayout>
  );
};
