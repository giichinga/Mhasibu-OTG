import type { SectionId } from '../core/settings';

/** Report is the home screen; everything else opens on top of it and Back returns. */
export type Route =
  | { name: 'home' }
  | { name: 'activity' }
  | { name: 'stats' }
  | { name: 'labels' }
  | { name: 'settings' }
  | { name: 'tools' }
  | { name: 'about' }
  | { name: 'rules' }
  | { name: 'unparsed' }
  | { name: 'section'; id: SectionId };

export type Go = (route: Route) => void;
