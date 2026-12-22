import { useState, type FC } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { PlateList } from '../components/shared/PlateEntry';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateLink } from '../components/shared/PlateLink';
import { INVENTORY_CATEGORIES, INVENTORY_ITEMS } from '../data/inventoryData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/item.css';

interface ItemPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

export const ItemPage: FC<ItemPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [openId, setOpenId] = useState<string | null>(INVENTORY_ITEMS[0].id);
  const open = INVENTORY_ITEMS.find((item) => item.id === openId);

  return (
    <PlateLayout title="Skill" currentRoute="/tools" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero
        title="Skill"
        characterId="aigis"
        lead={`${INVENTORY_ITEMS.length} tools I work with. Pick one to see what I use it for and which projects it went into.`}
      />

      <section className="pl-deep" aria-label="Skills">
        <div className="pl-wrap">
          {INVENTORY_CATEGORIES.map((category) => (
            <section key={category.id} className="sk-group" aria-labelledby={`sk-${category.id}`}>
              <h2 id={`sk-${category.id}`}>{category.label}</h2>
              <div>
                <ul className="sk-picks">
                  {INVENTORY_ITEMS.filter((item) => item.category === category.id).map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="sk-pick"
                        aria-expanded={item.id === openId}
                        aria-controls={item.id === openId ? 'sk-detail' : undefined}
                        onClick={() => {
                          playSfx('select');
                          setOpenId(item.id === openId ? null : item.id);
                        }}
                        onMouseEnter={() => playSfx('hover')}
                      >
                        <span>{item.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>

                {open?.category === category.id && (
                  <div key={open.id} id="sk-detail" className="sk-detail">
                    <div>
                      <h3>{open.name}</h3>
                      <p>{open.whatItIsUsedFor}</p>
                      <p>{open.flavorText}</p>
                    </div>
                    <div>
                      <h4>Used in</h4>
                      <PlateList items={open.relevantProjects} />
                      {open.docsUrl !== '#' && <PlateLink href={open.docsUrl}>Official site</PlateLink>}
                    </div>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </section>
    </PlateLayout>
  );
};
