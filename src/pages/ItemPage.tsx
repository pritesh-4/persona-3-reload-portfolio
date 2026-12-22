import { useState, useCallback, useMemo, type FC } from 'react';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { PlateTabs } from '../components/shared/PlateTabs';
import {
  INVENTORY_ITEMS,
  INVENTORY_CATEGORIES,
  type InventoryItem,
} from '../data/inventoryData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/item.css';

function summarizeAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:.]+$/, '')}...`;
}

interface ItemPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

export const ItemPage: FC<ItemPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [selectedItem, setSelectedItem] = useState<InventoryItem>(INVENTORY_ITEMS[0]);

  const filteredItems = useMemo(() => {
    if (selectedCat === 'ALL') return INVENTORY_ITEMS;
    return INVENTORY_ITEMS.filter((item) => item.category === selectedCat);
  }, [selectedCat]);

  const handleSelectItem = useCallback(
    (item: InventoryItem, isPreview = false) => {
      if (isPreview) {
        if (selectedItem.id !== item.id) {
          playSfx('hover');
          setSelectedItem(item);
        }
        return;
      }
      playSfx('select');
      setSelectedItem(item);
    },
    [selectedItem.id, playSfx]
  );

  const handleSelectCategory = useCallback(
    (catId: string) => {
      setSelectedCat(catId);
      const first =
        catId === 'ALL'
          ? INVENTORY_ITEMS[0]
          : INVENTORY_ITEMS.find((i) => i.category === catId) || INVENTORY_ITEMS[0];
      setSelectedItem(first);
    },
    []
  );

  return (
    <InternalPageLayout
      title="SKILL"
      sublabel="TECHNICAL ABILITY & COMPETENCY INDEX"
      sectionId="002"
      characterId="aigis"
      currentRoute="/tools"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-skill-screen">
        <div className="p3r-skill-tri-layout">
          <nav className="p3r-skill-cats" aria-label="Skill Categories">
            <PlateTabs
              idBase="skill"
              label="Category Index"
              items={INVENTORY_CATEGORIES}
              value={selectedCat}
              onChange={handleSelectCategory}
              layout="stack"
            />
          </nav>

          <section
            className="p3r-skill-list"
            id="skill-panel"
            role="tabpanel"
            aria-labelledby={`skill-tab-${selectedCat}`}
          >
            <div className="p3r-skill-list-head">
              <h2 className="p3r-subhead">REGISTERED COMPETENCIES</h2>
              <span className="p3r-skill-count">
                <b>{filteredItems.length}</b> skills
              </span>
            </div>

            <div
              key={selectedCat}
              className="p3r-skill-rows p3r-cascade"
              role="listbox"
              aria-label="Skill list"
            >
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={selectedItem.id === item.id}
                  tabIndex={0}
                  className={`p3r-skill-row ${selectedItem.id === item.id ? 'selected' : ''}`}
                  onClick={() => handleSelectItem(item)}
                  onMouseEnter={() => handleSelectItem(item, true)}
                  onFocus={() => handleSelectItem(item, true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectItem(item);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      const next = e.currentTarget.nextElementSibling as HTMLElement | null;
                      next?.focus();
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      const prev = e.currentTarget.previousElementSibling as HTMLElement | null;
                      prev?.focus();
                    }
                  }}
                >
                  <span className="p3r-skill-row-icon" aria-hidden="true">{item.icon}</span>
                  <div className="p3r-skill-row-info">
                    <div className="p3r-skill-row-main">
                      <span className="p3r-skill-row-name">{item.name}</span>
                      <span className="p3r-skill-row-cat">{item.categoryLabel}</span>
                    </div>
                    <span className="p3r-skill-row-desc">
                      {summarizeAtWord(item.whatItIsUsedFor, 88)}
                    </span>
                  </div>
                  <span className="p3r-skill-row-arrow" aria-hidden="true">
                    <ArchiveIcon name="chevron-right" size={16} />
                  </span>
                </div>
              ))}
            </div>
          </section>

          <aside className="p3r-skill-inspector" aria-label="Live Ability Inspector" aria-live="polite">
            <div key={selectedItem.id} className="p3r-panel p3r-skill-sheet">
              <span className="p3r-ghost p3r-skill-ghost" aria-hidden="true">{selectedItem.icon}</span>
              <div className="p3r-stack p3r-cascade">
                <h2 className="p3r-display">{selectedItem.name}</h2>
                <div className="p3r-chips">
                  <span className="p3r-chip p3r-chip--snow"><span>{selectedItem.categoryLabel}</span></span>
                  <span className="p3r-chip"><span>Production Stack</span></span>
                </div>
                <div className="p3r-block">
                  <h3 className="p3r-subhead">ACTUAL PURPOSE</h3>
                  <p className="p3r-prose">{selectedItem.whatItIsUsedFor}</p>
                </div>
                <div className="p3r-block">
                  <h3 className="p3r-subhead">IMPLEMENTATION NOTES</h3>
                  <p className="p3r-prose">{selectedItem.flavorText}</p>
                </div>
                <div className="p3r-block">
                  <h3 className="p3r-subhead">PROJECT DEPLOYMENTS</h3>
                  <ul className="p3r-chips">
                    {selectedItem.relevantProjects.map((proj) => (
                      <li key={proj} className="p3r-chip"><span>{proj}</span></li>
                    ))}
                  </ul>
                </div>
                {selectedItem.docsUrl && selectedItem.docsUrl !== '#' && (
                  <div className="p3r-acts">
                    <a
                      href={selectedItem.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p3r-act"
                      onClick={() => playSfx('confirm')}
                    >
                      <span>
                        OFFICIAL DOCUMENTATION
                        <ArchiveIcon name="arrow-up-right" size={16} />
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </InternalPageLayout>
  );
};
