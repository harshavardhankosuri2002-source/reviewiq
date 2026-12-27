/**
 * Things a device can already do, by the moment someone needs them, one tap per step.
 * Every step and label comes from the Apple Support page in `url`, read on 27 December 2026.
 */
export type StepKind = 'app' | 'row' | 'switch' | 'side' | 'swipe' | 'icon' | 'page' | 'button';
/** `on` is the screen they should be looking at, `tap` is what to press, `say` is the instruction. */
export interface Step { kind: StepKind; on: string; tap: string; say: string; more?: string }
export interface Tip { id: string; when: string; what: string; steps: Step[]; note: string; works?: string; warn?: string; url: string }

const settings: Step = { kind: 'app', on: 'Home Screen', tap: 'Settings', say: 'Open Settings' };

export const IPHONE_TIPS: Tip[] = [
  {
    id: 'child', when: 'Handing it to a child', what: 'Lock it to one app', url: 'https://support.apple.com/en-us/111795',
    steps: [
      settings,
      { kind: 'row', on: 'Settings', tap: 'Accessibility', say: 'Tap Accessibility' },
      { kind: 'row', on: 'Accessibility', tap: 'Guided Access', say: 'Scroll down and tap Guided Access' },
      { kind: 'switch', on: 'Guided Access', tap: 'Guided Access', say: 'Turn on Guided Access' },
      { kind: 'row', on: 'Guided Access', tap: 'Passcode Settings', say: 'Tap Passcode Settings and set a passcode', more: 'You need it to unlock the phone from the app later.' },
      { kind: 'app', on: 'Home Screen', tap: 'Their app', say: 'Open the app you want them to use' },
      { kind: 'side', on: 'Their app', tap: 'Side button', say: 'Press the side button three times, quickly', more: 'If a list appears, choose Guided Access.' },
      { kind: 'button', on: 'Guided Access', tap: 'Start', say: 'Tap Start' },
    ],
    note: 'To stop, press the side button three times, enter the passcode and tap End. On iOS 18 or earlier, press it twice. Emergency services aren’t available while it’s on.',
  },
  {
    id: 'game', when: 'Before a long game', what: 'Check Game Mode is on', url: 'https://support.apple.com/en-us/105118', works: 'Needs iOS 18 or later and a supported game.',
    steps: [
      { kind: 'app', on: 'Home Screen', tap: 'Your game', say: 'Open your game and let it fill the screen', more: 'Game Mode should switch on by itself. The next steps check it.' },
      { kind: 'swipe', on: 'Your game', tap: 'Swipe down', say: 'Swipe down from the top right corner' },
      { kind: 'row', on: 'Control Centre', tap: 'Game Overlay', say: 'Tap your game’s name, followed by Game Overlay', more: 'It’s at the top of the screen.' },
      { kind: 'icon', on: 'Game Overlay', tap: 'Controls', say: 'Tap the Controls button' },
      { kind: 'switch', on: 'Controls', tap: 'Game Mode', say: 'Check that Game Mode is on' },
    ],
    note: 'It puts your game ahead of background tasks, for steadier frame rates. If you turn it off, it stays off for that game.',
  },
  {
    id: 'charge', when: 'Charging it overnight', what: 'Stop charging at 80%', url: 'https://support.apple.com/guide/iphone/set-a-charge-limit-iph0777c60aa/ios', works: 'Needs an iPhone 15 or later.',
    steps: [
      settings,
      { kind: 'row', on: 'Settings', tap: 'Battery', say: 'Tap Battery' },
      { kind: 'row', on: 'Battery', tap: 'Charging', say: 'Tap Charging' },
      { kind: 'row', on: 'Charging', tap: '80%', say: 'Choose 80%', more: 'Set it back to 100% before a long day out.' },
    ],
    note: 'This reduces battery wear, but you start the day with less charge. It will still charge to 100% now and then, to keep the percentage accurate.',
  },
  {
    id: 'scan', when: 'Someone wants a scan', what: 'Scan paper without an extra app', url: 'https://support.apple.com/en-us/108963',
    steps: [
      { kind: 'app', on: 'Home Screen', tap: 'Notes', say: 'Open Notes, then open a note or start a new one' },
      { kind: 'icon', on: 'Your note', tap: 'Attachment', say: 'Tap the Attachment button', more: 'It looks like a paper clip.' },
      { kind: 'row', on: 'Your note', tap: 'Scan Documents', say: 'Tap Scan Documents' },
      { kind: 'page', on: 'Camera', tap: 'Hold steady', say: 'Hold the phone over the page', more: 'It scans by itself. If it doesn’t, tap the shutter button, fit the corners to the page and tap Keep Scan.' },
      { kind: 'icon', on: 'Camera', tap: 'Done', say: 'Tap the Done button, or scan another page first', more: 'It looks like a tick.' },
    ],
    note: 'The scan is saved in the note as a PDF.',
  },
  {
    id: 'sell', when: 'Before you sell it', what: 'Back it up, then wipe it', url: 'https://support.apple.com/en-us/109511',
    warn: 'The last steps remove everything from this phone and can’t be undone. Check that your backup finished first. If you use an Apple Watch, unpair it before you start.',
    steps: [
      settings,
      { kind: 'row', on: 'Settings', tap: 'Your name', say: 'Tap your name at the top' },
      { kind: 'row', on: 'Your name', tap: 'iCloud', say: 'Tap iCloud' },
      { kind: 'row', on: 'iCloud', tap: 'iCloud Backup', say: 'Tap iCloud Backup' },
      { kind: 'row', on: 'iCloud Backup', tap: 'Back Up Now', say: 'Tap Back Up Now and stay on Wi-Fi', more: 'Wait until the time of your last backup shows as just now.' },
      { kind: 'row', on: 'Settings', tap: 'General', say: 'Go back to Settings and tap General' },
      { kind: 'row', on: 'General', tap: 'Transfer or Reset', say: 'Tap Transfer or Reset iPhone' },
      { kind: 'row', on: 'Transfer or Reset', tap: 'Erase All Content', say: 'Tap Erase All Content and Settings', more: 'If you use an eSIM, choose to erase that too.' },
      { kind: 'button', on: 'Erase', tap: 'Erase iPhone', say: 'Enter your passcode if asked, then tap Erase iPhone' },
    ],
    note: 'Don’t delete photos or contacts by hand first. If you’re signed in to iCloud, they disappear from your other devices too.',
  },
];

/** iPhones whose buttons and gestures match the steps. The SE has a Home button and the Duo folds, so they are left out. */
const IPHONES = ['iphone-18-pro', 'iphone-17', 'iphone-16-pro-max', 'iphone-16', 'iphone-15-pro', 'iphone-15-plus', 'iphone-15', 'iphone-14', 'iphone-13'];
const NO_CHARGE_LIMIT = ['iphone-14', 'iphone-13'];

export const tipsFor = (id: string): Tip[] =>
  !IPHONES.includes(id) ? [] : NO_CHARGE_LIMIT.includes(id) ? IPHONE_TIPS.filter(t => t.id !== 'charge') : IPHONE_TIPS;
export const TIP_PRODUCTS = IPHONES;
