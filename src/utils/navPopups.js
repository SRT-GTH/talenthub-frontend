/*
 * One top-bar pop-up at a time (24 Dec 2026).
 *
 * The signed-in top bars keep their pop-ups in the query string, and each trigger used to set only its own key. A pop-up
 * with no outside-click handler (the accessibility panel, the Help pop-over), or one that ignores clicks on the other
 * triggers (the language menu), stayed open under the next one. A trigger that opens its pop-up now spreads
 * `closeOtherNavPopups(...)` into the same update, so the one that was open closes whatever its own handlers do.
 *
 * Each rule says which values of a key are a top-bar pop-up (`true`: any value). Other values are left alone: the Help
 * centre pages (`?help=article`), a chosen Messages language (`?lang=twi`), the profile's accessibility modes
 * (`?ax=calm`), page panels that share a key name.
 */
const HELP_PAGES = ['article', 'report', 'contact', 'sent'];
const notHelpPage = (value) => !HELP_PAGES.includes(value);

export const NAV_POPUPS = {
  // Talent shell (DashboardTopNav + TalentA11yMenu): notifications (+ its tip), streak, Help pop-over and shortcuts,
  // profile menu (open | language), switch-space menu (switch), Messages language menu, accessibility panel, and the
  // profile page's own accessibility pop-over.
  talent: {
    notif: true,
    tip: true,
    streak: true,
    help: notHelpPage,
    menu: (value) => ['open', 'language', 'switch'].includes(value),
    lang: (value) => value === 'menu',
    a11y: true,
    ax: (value) => value === 'panel',
  },
  // Recruiter pages (useRecruiterTopBarPanels + the dashboard's own panels): Help pop-over, profile menu, and the
  // bell / EN / accessibility / search / org-switcher pop-ups that share `?panel`.
  recruiter: {
    help: notHelpPage,
    menu: (value) => value === 'open',
    panel: (value) =>
      [
        'notifications',
        'notifications-empty',
        'language',
        'a11y',
        'search',
        'org',
        'org-inline',
      ].includes(value),
  },
  // Parent pages (ParentFrame + ParentTopBar): the bell's panel, the top bar's `?panel` pop-ups, the switch-space menu.
  parent: {
    notif: true,
    panel: (value) => ['search', 'language', 'a11y', 'account'].includes(value),
    menu: (value) => value === 'switch',
  },
};

/**
 * `{ key: null, ... }` for every pop-up of `bar` that is open now, except `keep` (the key the trigger is about to set).
 * Read from the live URL by default, so a second update in the same tick never brings a closed pop-up back.
 */
export const closeOtherNavPopups = (bar, keep, search = window.location.search) => {
  const rules = NAV_POPUPS[bar] || {};
  const params = new URLSearchParams(search);
  const patch = {};
  Object.entries(rules).forEach(([key, isPopup]) => {
    if (key === keep) return;
    const value = params.get(key);
    if (value !== null && (isPopup === true || isPopup(value))) patch[key] = null;
  });
  return patch;
};
