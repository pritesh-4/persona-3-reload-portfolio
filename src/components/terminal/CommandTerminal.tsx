import { useState, useEffect, useRef, useCallback, useMemo, type FC } from 'react';
import { ALL_MENU_DESTINATIONS } from '../../data/menuConfig';
import { missionName, PROJECTS_DATA, STATUS_LABEL } from '../../data/projectsData';
import { PRIMARY_CONTACT } from '../../data/socialLinksData';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArchiveIcon, type ArchiveIconName } from '../shared/ArchiveIcons';
import '../../styles/terminal.css';

export interface CommandItem {
  id: string;
  category: 'Section' | 'Project' | 'Action';
  label: string;
  sublabel: string;
  iconName: ArchiveIconName;
  keywords: string[];
  onSelect: () => void;
}

interface CommandTerminalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
  onOpenStatusPanel?: () => void;
}

export const CommandTerminal: FC<CommandTerminalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenStatusPanel,
}) => {
  const { playSfx, toggleBgm } = useAudioContext();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  // Build the complete command catalogue
  const commands: CommandItem[] = useMemo(() => {
    const items: CommandItem[] = [];

    // 1. Destinations (8 Sections)
    const destIcons: Record<string, ArchiveIconName> = {
      persona: 'user',
      skill: 'terminal',
      equip: 'file',
      experience: 'award',
      quest: 'folder',
      stats: 'compass',
      social: 'mail',
      system: 'gear',
    };

    ALL_MENU_DESTINATIONS.forEach((menuItem) => {
      items.push({
        id: `dest-${menuItem.id}`,
        category: 'Section',
        label: menuItem.label[0] + menuItem.label.slice(1).toLowerCase(),
        sublabel: menuItem.description,
        iconName: destIcons[menuItem.id] || 'chevron-right',
        keywords: [
          menuItem.label.toLowerCase(),
          menuItem.sublabel.toLowerCase(),
          menuItem.id.toLowerCase(),
          menuItem.route.toLowerCase(),
          'page',
          'section',
        ],
        onSelect: () => {
          onNavigate(menuItem.route);
        },
      });
    });

    // 2. Missions / Projects (7 Projects)
    PROJECTS_DATA.forEach((mission) => {
      items.push({
        id: `mission-${mission.id}`,
        category: 'Project',
        label: missionName(mission),
        sublabel: `${mission.subtitle}. ${STATUS_LABEL[mission.implementationStatus]}.`,
        iconName: 'folder',
        keywords: [
          mission.code.toLowerCase(),
          mission.title.toLowerCase(),
          mission.subtitle.toLowerCase(),
          mission.role.toLowerCase(),
          mission.category.toLowerCase(),
          mission.implementationStatus.toLowerCase(),
          ...mission.techStack.map((t) => t.toLowerCase()),
          'project',
          'dossier',
        ],
        onSelect: () => {
          onNavigate(`/projects?mission=${mission.id}`);
        },
      });
    });

    // 3. Quick Actions, Profiles & External Channels
    if (onOpenStatusPanel) {
      items.push({
        id: 'action-status',
        category: 'Action',
        label: 'What I’m doing now',
        sublabel: 'What I am building and exploring, and when I am available.',
        iconName: 'compass',
        keywords: ['status', 'availability', 'exploring', 'building', 'current', 'focus'],
        onSelect: () => {
          onOpenStatusPanel();
        },
      });
    }

    items.push({
      id: 'action-resume',
      category: 'Action',
      label: 'Résumé',
      sublabel: 'My degree, my role in each project, and the document itself.',
      iconName: 'file',
      keywords: ['resume', 'cv', 'education', 'nit rourkela', 'progression', 'experience'],
      onSelect: () => {
        onNavigate('/resume');
      },
    });

    items.push({
      id: 'action-github',
      category: 'Action',
      label: 'GitHub',
      sublabel: '@pritesh-4, in a new tab.',
      iconName: 'arrow-up-right',
      keywords: ['github', 'code', 'source', 'git', 'pritesh-4', 'repo'],
      onSelect: () => {
        window.open(PRIMARY_CONTACT.githubUrl, '_blank', 'noopener,noreferrer');
      },
    });

    items.push({
      id: 'action-linkedin',
      category: 'Action',
      label: 'LinkedIn',
      sublabel: 'Pritesh Jena, in a new tab.',
      iconName: 'arrow-up-right',
      keywords: ['linkedin', 'connect', 'network', 'career', 'contact'],
      onSelect: () => {
        window.open(PRIMARY_CONTACT.linkedinUrl, '_blank', 'noopener,noreferrer');
      },
    });

    items.push({
      id: 'action-email',
      category: 'Action',
      label: 'Send an email',
      sublabel: PRIMARY_CONTACT.email,
      iconName: 'mail',
      keywords: ['email', 'mail', 'contact', 'message', 'inquiry'],
      onSelect: () => {
        window.location.href = PRIMARY_CONTACT.mailtoUrl;
      },
    });

    items.push({
      id: 'action-music',
      category: 'Action',
      label: 'Music on or off',
      sublabel: 'Play or pause the soundtrack.',
      iconName: 'music',
      keywords: ['music', 'audio', 'sound', 'bgm', 'song', 'volume', 'mute'],
      onSelect: () => {
        toggleBgm();
      },
    });

    return items;
  }, [onNavigate, onOpenStatusPanel, toggleBgm]);

  // Filter commands by query string (case-insensitive substring across label, sublabel, and keywords)
  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => {
      if (cmd.label.toLowerCase().includes(q)) return true;
      if (cmd.sublabel.toLowerCase().includes(q)) return true;
      return cmd.keywords.some((kw) => kw.includes(q));
    });
  }, [commands, query]);

  // Focus management & keyboard shortcuts
  useEffect(() => {
    if (isOpen) {
      previousActiveElementRef.current = document.activeElement as HTMLElement | null;
      inputRef.current?.focus();
    } else {
      previousActiveElementRef.current?.focus();
    }
  }, [isOpen]);

  const handleExecute = useCallback(
    (item: CommandItem) => {
      playSfx('confirm');
      setQuery('');
      setSelectedIndex(0);
      onClose();
      item.onSelect();
    },
    [playSfx, onClose]
  );

  const handleClose = useCallback(() => {
    playSfx('back');
    setQuery('');
    setSelectedIndex(0);
    onClose();
  }, [playSfx, onClose]);

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>('.p3r-cmd-item.selected');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Keyboard navigation within the terminal
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      playSfx('hover');
      setSelectedIndex((prev) => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      playSfx('hover');
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        handleExecute(filteredCommands[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  if (!isOpen) return null;

  const active = filteredCommands[selectedIndex];

  return (
    <div
      className="p3r-cmd"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="p3r-cmd-plate">
        <div className="p3r-cmd-bar">
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-label="Search pages, projects and actions"
            aria-autocomplete="list"
            aria-controls="p3r-cmd-results"
            aria-activedescendant={active ? `cmd-item-${active.id}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Where to?"
          />
          <button type="button" onClick={handleClose} aria-label="Close search">
            <ArchiveIcon name="close" size={22} />
          </button>
        </div>

        <div ref={listRef} id="p3r-cmd-results" className="p3r-cmd-results" role="listbox" aria-label="Results">
          {filteredCommands.map((item, idx) => (
            <div
              key={item.id}
              id={`cmd-item-${item.id}`}
              role="option"
              aria-selected={idx === selectedIndex}
              className={`p3r-cmd-item ${idx === selectedIndex ? 'selected' : ''}`}
              onClick={() => handleExecute(item)}
              onMouseEnter={() => {
                if (selectedIndex !== idx) {
                  playSfx('hover');
                  setSelectedIndex(idx);
                }
              }}
            >
              <ArchiveIcon name={item.iconName} size={20} />
              <b>{item.label}</b>
              <span>{item.sublabel}</span>
              <small>{item.category}</small>
            </div>
          ))}
        </div>
        {filteredCommands.length === 0 && (
          <p className="p3r-cmd-empty">Nothing matches “{query}”. Try a project, a page or a language.</p>
        )}
      </div>
    </div>
  );
};
