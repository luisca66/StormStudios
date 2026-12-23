export interface IntervalGroup {
  id: string;
  name: { es: string; en: string };
  intervals: readonly string[];
  active: boolean;
}

export const INTERVAL_GROUPS: readonly IntervalGroup[] = [
  { id: '2as', name: { es: '2as', en: '2nds' }, intervals: ['2m', '2M'], active: true },
  { id: '3as', name: { es: '3as', en: '3rds' }, intervals: ['3m', '3M'], active: true },
  { id: '458', name: { es: '4as 5as 8as', en: '4ths 5ths 8ves' }, intervals: ['4J', '5J', '8J'], active: false },
  { id: '45dis5', name: { es: '4J 5dis 5J', en: 'P4 d5 P5' }, intervals: ['4J', '5dis', '5J'], active: true },
  { id: '6as', name: { es: '6as', en: '6ths' }, intervals: ['6m', '6M'], active: true },
  { id: '7as', name: { es: '7as', en: '7ths' }, intervals: ['7m', '7M'], active: true },
  { id: '9as', name: { es: '9as', en: '9ths' }, intervals: ['9m', '9M'], active: false },
];

export const TIMBRES = ['Piano', 'Coro', 'Corno', 'Cello', 'Fagot'] as const;
export const PLAY_MODES = ['harmonic', 'melodic', 'random'] as const;

/** Columnas de la consola: menor arriba, mayor abajo; las justas ocupan todo el alto. */
export const COLUMNS: readonly { ids: readonly string[]; color: string }[] = [
  { ids: ['2m', '2M'], color: '#6cecf8' },
  { ids: ['3m', '3M'], color: '#4fd9bd' },
  { ids: ['4J'], color: '#ffd35c' },
  { ids: ['5dis'], color: '#ff8060' },
  { ids: ['5J'], color: '#f0a030' },
  { ids: ['6m', '6M'], color: '#ff7dc0' },
  { ids: ['7m', '7M'], color: '#c4a0ff' },
  { ids: ['8J'], color: '#e8f1fb' },
  { ids: ['9m', '9M'], color: '#8fb4ff' },
];

export const colorOf = (id: string): string => COLUMNS.find((c) => c.ids.includes(id))?.color ?? '#ffffff';
