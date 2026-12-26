// What Feedwalker needs to know about each site. Everything else works on any page.
// To add one: put an entry here and its address under "matches" in manifest.json.

// Instagram translates its labels but not its drawings, so icons are matched by either one.
const icon = (labels, outlines = []) => [
  ...labels.flatMap((l) => [`svg[aria-label="${l}"]`, `button[aria-label="${l}"]`]),
  ...outlines.map((o) => `svg:has(${o})`),
].join();

FW.sites = [
  {
    host: 'instagram.com',
    dialog: '[role="dialog"]',
    closeButton: '[aria-label="Close"]',
    post: 'article',
    // `undone` marks a button that is already on, so pressing it takes the like back.
    buttons: {
      like: {
        find: icon(['Like', 'Unlike'], ['path[d^="M16.792 3.904"]', 'path[d^="M34.6 3.1"]']),
        undone: icon(['Unlike'], ['path[d^="M34.6 3.1"]']),
        inPost: true,
        burst: 'heart',
      },
      comment: { find: icon(['Comment'], ['path[d^="M20.656 17.008"]']), inPost: true },
      share: { find: icon(['Share'], ['path[d^="M13.973 20.046"]']), inPost: true },
      save: { find: icon(['Save', 'Remove'], ['polygon[points^="20 21 12 13.44"]']), inPost: true },
      // The arrows on a post's photos, or the up and down arrows beside a reel.
      previous: { find: `button._afxv, ${icon(['Go back', 'Previous'], ['path[d^="M21 17.502"]'])}`, inPost: true },
      next: { find: `button._afxw, ${icon(['Next'], ['path[d^="M12 17.502"]'])}`, inPost: true },
      home: { find: 'a[href="/"]' },
      messages: { find: 'a[href^="/direct/"]' },
      reels: { find: 'a[href="/reels/"]' },
    },
  },
];

FW.site = FW.sites.find(({ host }) => location.hostname === host || location.hostname.endsWith('.' + host));
