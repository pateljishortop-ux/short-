export type DiceBtnPosition = 'left' | 'center' | 'right';
export type HudStyle = 'minimal' | 'classic';

export interface UiPrefs {
  accent: string;
  hudStyle: HudStyle;
  showScoreCards: boolean;
  showSnackbar: boolean;
  showFab: boolean;
  showBottomNav: boolean;
  showTokenChips: boolean;
  showTurnBadge: boolean;
  diceBtnPos: DiceBtnPosition;
  hapticsOn: boolean;
}

export const DEFAULT_UI_PREFS: UiPrefs = {
  accent: '#ffd166',
  hudStyle: 'minimal',
  showScoreCards: true,
  showSnackbar: true,
  showFab: true,
  showBottomNav: true,
  showTokenChips: true,
  showTurnBadge: true,
  diceBtnPos: 'center',
  hapticsOn: true,
};

const UI_PREFS_KEY = 'ludo3d_ui_prefs_v2';

export function loadUiPrefs(): UiPrefs {
  try {
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return DEFAULT_UI_PREFS;
    const parsed = JSON.parse(raw) as Partial<UiPrefs> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_UI_PREFS;
    return {
      accent: typeof parsed.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.accent)
        ? parsed.accent
        : DEFAULT_UI_PREFS.accent,
      hudStyle:
        parsed.hudStyle === 'minimal' || parsed.hudStyle === 'classic'
          ? parsed.hudStyle
          : DEFAULT_UI_PREFS.hudStyle,
      showScoreCards:
        typeof parsed.showScoreCards === 'boolean'
          ? parsed.showScoreCards
          : DEFAULT_UI_PREFS.showScoreCards,
      showSnackbar:
        typeof parsed.showSnackbar === 'boolean'
          ? parsed.showSnackbar
          : DEFAULT_UI_PREFS.showSnackbar,
      showFab: typeof parsed.showFab === 'boolean' ? parsed.showFab : DEFAULT_UI_PREFS.showFab,
      showBottomNav:
        typeof parsed.showBottomNav === 'boolean'
          ? parsed.showBottomNav
          : DEFAULT_UI_PREFS.showBottomNav,
      showTokenChips:
        typeof parsed.showTokenChips === 'boolean'
          ? parsed.showTokenChips
          : DEFAULT_UI_PREFS.showTokenChips,
      showTurnBadge:
        typeof parsed.showTurnBadge === 'boolean'
          ? parsed.showTurnBadge
          : DEFAULT_UI_PREFS.showTurnBadge,
      diceBtnPos:
        parsed.diceBtnPos === 'left' ||
        parsed.diceBtnPos === 'center' ||
        parsed.diceBtnPos === 'right'
          ? parsed.diceBtnPos
          : DEFAULT_UI_PREFS.diceBtnPos,
      hapticsOn:
        typeof parsed.hapticsOn === 'boolean'
          ? parsed.hapticsOn
          : DEFAULT_UI_PREFS.hapticsOn,
    };
  } catch {
    return DEFAULT_UI_PREFS;
  }
}

export function saveUiPrefs(prefs: UiPrefs): void {
  try {
    window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
