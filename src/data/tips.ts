import type { Product } from '../types';

/**
 * Things a device can already do, by the moment someone needs them, one tap per step.
 * Every step and label comes from the maker's support page in `url`, read on 27 December 2026.
 */
export type StepKind = 'app' | 'row' | 'switch' | 'side' | 'swipe' | 'icon' | 'page' | 'button' | 'keys' | 'crown' | 'palm';
/** Which device is drawn. `droid` is a phone with a round camera hole. */
export type Frame = 'phone' | 'droid' | 'tablet' | 'laptop' | 'watch' | 'cans';
/** `on` is the screen they should be looking at, `tap` is what to press, `say` is the instruction. */
export interface Step { kind: StepKind; on: string; tap: string; say: string; more?: string; times?: string; frame?: Frame }
export interface Tip { id: string; when: string; what: string; steps: Step[]; note: string; works?: string; warn?: string; url: string }

const settings: Step = { kind: 'app', on: 'Home Screen', tap: 'Settings', say: 'Open Settings' };
const row = (on: string, tap: string, say = `Tap ${tap}`, more?: string): Step => ({ kind: 'row', on, tap, say, more });
const flip = (on: string, tap: string, say = `Turn on ${tap}`, more?: string): Step => ({ kind: 'switch', on, tap, say, more });
const press = (on: string, tap: string, say = `Tap ${tap}`, more?: string): Step => ({ kind: 'button', on, tap, say, more });
const icon = (on: string, tap: string, say: string, more?: string): Step => ({ kind: 'icon', on, tap, say, more });
const keys = (tap: string, say: string, more?: string): Step => ({ kind: 'keys', on: 'Desktop', tap, say, more });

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
      { kind: 'side', on: 'Their app', tap: 'Side button', times: '3×', say: 'Press the side button three times, quickly', more: 'If a list appears, choose Guided Access.' },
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

/* ---------------------------------- iPad ---------------------------------- */
const pick = (id: string) => IPHONE_TIPS.find(t => t.id === id)!;
const onIpad = (t: Tip, swap: (x: Step) => Step = x => x): Tip => ({ ...t, steps: t.steps.map(swap) });
export const IPAD_TIPS: Tip[] = [
  {
    ...onIpad(pick('child'), x => x.kind === 'side' ? { ...x, tap: 'Top button', say: 'Press the top button three times, quickly' } : x),
    note: 'To stop, press the top button three times, enter the passcode and tap End. On iPadOS 18 or earlier, press it twice.',
  },
  { ...onIpad(pick('game')), works: 'Needs iPadOS 18 or later and a supported game.' },
  { ...onIpad(pick('scan'), x => x.kind === 'page' ? { ...x, say: 'Hold the iPad over the page' } : x) },
  {
    ...onIpad(pick('sell'), x => x.tap === 'Transfer or Reset' ? { ...x, say: 'Tap Transfer or Reset iPad' } : x.tap === 'Erase iPhone' ? { ...x, tap: 'Erase iPad', say: 'Enter your passcode if asked, then tap Erase iPad' } : x),
    warn: 'The last steps remove everything from this iPad and can’t be undone. Check that your backup finished first.',
  },
];

/* ------------------------------ Samsung Galaxy ----------------------------- */
export const GALAXY_TIPS: Tip[] = [
  {
    id: 'child', when: 'Handing it to a child', what: 'Pin it to one app', url: 'https://www.samsung.com/us/support/answer/ANS10004865/',
    steps: [
      settings,
      row('Settings', 'Security and privacy'),
      row('Security and privacy', 'More security settings', 'Scroll down and tap More security settings', 'It may be called Other security settings.'),
      flip('More security settings', 'Pin app', 'Turn on Pin app', 'It may be called Allow apps to be pinned. Turn on the option to ask for your PIN before unpinning too.'),
      { kind: 'app', on: 'Home Screen', tap: 'Their app', say: 'Open the app you want them to use' },
      icon('Recent apps', 'Recents', 'Open Recent apps', 'Tap the Recents button, or swipe up and hold.'),
      icon('Recent apps', 'App icon', 'Tap the app’s icon above its picture'),
      row('App options', 'Pin this app'),
    ],
    note: 'To stop, follow the unpin message your device shows when you pin it. How it works depends on whether you use buttons or swipes.',
  },
  {
    id: 'charge', when: 'Charging it overnight', what: 'Stop charging at 80%', url: 'https://www.samsung.com/ca/support/mobile-devices/set-a-maximum-charge-level-on-your-samsung-galaxy/', works: 'Needs One UI 6.1 or later. Older versions stop at 85% instead.',
    steps: [
      settings,
      row('Settings', 'Battery', 'Scroll down and tap Battery', 'On some devices it’s inside Device care.'),
      row('Battery', 'Battery protection'),
      flip('Battery protection', 'Battery protection', 'Turn on the switch at the top'),
      row('Battery protection', 'Maximum', 'Choose Maximum', 'It stops at 80%. From One UI 7 you can pick 85, 90 or 95% instead.'),
    ],
    note: 'Keeping a battery at 100% for a long time can shorten its life. You start the day with less charge, so turn it off before a long day out.',
  },
  {
    id: 'sell', when: 'Before you sell it', what: 'Remove your account, then wipe it', url: 'https://www.samsung.com/my/support/mobile-devices/how-do-i-delete-all-of-my-personal-information-from-my-device/',
    warn: 'The last steps remove everything from this device and can’t be undone. Save your photos and files somewhere else first. Samsung suggests its Smart Switch app.',
    steps: [
      settings,
      row('Settings', 'Accounts and backup'),
      row('Accounts and backup', 'Manage accounts'),
      row('Manage accounts', 'Google account', 'Tap your Google account'),
      press('Google account', 'Remove account', 'Tap Remove account', 'If you have more than one, remove each of them.'),
      row('Settings', 'General management', 'Go back to Settings and tap General management'),
      row('General management', 'Reset', 'Scroll down and tap Reset'),
      row('Reset', 'Factory data reset'),
      press('Factory data reset', 'Reset', 'Read the list, scroll down and tap Reset'),
      press('Factory data reset', 'Delete all', 'Enter your PIN if asked, then tap Delete all', 'It may also ask for your Samsung account password.'),
    ],
    note: 'Removing your account first means the next owner isn’t asked for your password.',
  },
];

/* ------------------------------- Google Pixel ------------------------------ */
export const PIXEL_TIPS: Tip[] = [
  {
    id: 'charge', when: 'Charging it overnight', what: 'Stop charging at 80%', url: 'https://support.google.com/pixelphone/answer/6090612?hl=en-GB',
    steps: [
      settings,
      row('Settings', 'Battery'),
      row('Battery', 'Battery health', 'Tap Battery health', 'If you don’t see it, look for Charging optimisation here.'),
      row('Battery health', 'Charging optimisation'),
      flip('Charging optimisation', 'Use charging optimisation'),
      row('Charging optimisation', 'Limit to 80%'),
    ],
    note: 'It suits you if you usually end the day with some charge left. It will still charge to 100% now and then, to keep the reading accurate.',
  },
  {
    id: 'sell', when: 'Before you sell it', what: 'Remove your account, then wipe it', url: 'https://support.google.com/accounts/answer/17299872?hl=en',
    warn: 'The last steps remove everything from this phone and can’t be undone. Back up your data first.',
    steps: [
      settings,
      row('Settings', 'Passwords & accounts', 'Tap Passwords & accounts', 'The name varies a little between Android versions.'),
      row('Passwords & accounts', 'Google account', 'Tap your Google account'),
      press('Google account', 'Remove account', 'Tap Remove account', 'If you have more than one, remove each of them.'),
      row('Settings', 'System', 'Go back to Settings and tap System'),
      row('System', 'Reset options'),
      row('Reset options', 'Erase all data', 'Tap Erase all data (factory reset)'),
      press('Erase all data', 'Erase all data', 'Tap Erase all data, and enter your PIN if asked'),
    ],
    note: 'You need to know your Google password before you start, in case the phone asks for it.',
  },
];

/* --------------------------------- MacBook --------------------------------- */
const appleMenu: Step = icon('Desktop', 'Apple menu', 'Click the Apple menu and choose System Settings', 'It’s in the top left corner of the screen.');
export const MAC_TIPS: Tip[] = [
  {
    id: 'record', when: 'Showing someone how', what: 'Record your screen', url: 'https://support.apple.com/en-us/102618',
    steps: [
      keys('Shift + Command + 5', 'Press Shift, Command and 5 together'),
      icon('Screenshot', 'Record', 'Click one of the record buttons in the toolbar', 'Choose the entire screen or a selected portion.'),
      press('Screenshot', 'Record', 'Click Record'),
      icon('Menu bar', 'Stop', 'Click the Stop button in the menu bar when you finish', 'Or press Command, Control and Escape.'),
    ],
    note: 'Press Escape before you click Record if you change your mind.',
  },
  {
    id: 'charge', when: 'Always plugged in', what: 'Limit how far it charges', url: 'https://support.apple.com/guide/mac-help/change-battery-settings-mchlfc3b7879/mac', works: 'If you don’t see Charge Limit, your macOS version may not have it yet.',
    steps: [
      appleMenu,
      row('System Settings', 'Battery', 'Click Battery in the sidebar'),
      icon('Battery', 'Info', 'Click the Info button next to Charging'),
      row('Charging', 'Charge Limit', 'Set the Charge Limit'),
    ],
    note: 'It helps the battery last longer over the years. Raise it before a day away from a charger.',
  },
  {
    id: 'sell', when: 'Before you sell it', what: 'Back it up, then wipe it', url: 'https://support.apple.com/en-us/102664',
    warn: 'This removes everything from your Mac and can’t be undone. Back up your files first.',
    steps: [
      appleMenu,
      row('System Settings', 'General', 'Click General in the sidebar'),
      row('General', 'Transfer or Reset', 'Scroll down and click Transfer or Reset'),
      row('Transfer or Reset', 'Erase All Content', 'Click Erase All Content and Settings'),
      press('Erase Assistant', 'Unlock', 'Enter your Mac password, then your Apple Account password if asked'),
      press('Erase Assistant', 'Erase All Content', 'Click Erase All Content & Settings'),
    ],
    note: 'When the welcome screen appears, don’t set it up again. Hold the power button until the Mac turns off.',
  },
];

/* --------------------------------- Windows --------------------------------- */
const winSettings: Step = icon('Desktop', 'Start', 'Select Start, then Settings');
export const WINDOWS_TIPS: Tip[] = [
  {
    id: 'record', when: 'Showing someone how', what: 'Record your screen', url: 'https://support.microsoft.com/en-us/windows/apps/use-snipping-tool-to-capture-screenshots',
    steps: [
      keys('Windows + Shift + R', 'Press the Windows key, Shift and R together'),
      { kind: 'page', on: 'Desktop', tap: 'Drag', say: 'Drag over the part of the screen to record' },
      icon('Snipping Tool', 'Microphone', 'Turn on the microphone if you want your voice in it'),
      press('Snipping Tool', 'Start', 'Select Start'),
    ],
    note: 'For a still picture, press the Windows key, Shift and S instead.',
  },
  {
    id: 'split', when: 'Working from two windows', what: 'Snap them side by side', url: 'https://support.microsoft.com/en-us/windows/snap-your-windows-885a9b1e-a983-a3b1-16cd-c531795e6241', works: 'Windows 11.',
    steps: [
      keys('Windows + Z', 'Press the Windows key and Z', 'Or hold the pointer over the window’s maximise button.'),
      icon('Snap layouts', 'Layout', 'Choose the layout you want'),
      row('Snap Assist', 'Second window', 'Pick a window to fill the other side'),
    ],
    note: 'The layouts you’re offered depend on the size of your screen.',
  },
  {
    id: 'power', when: 'Before a game or heavy work', what: 'Switch to best performance', url: 'https://support.microsoft.com/en-us/windows/experience/change-the-power-mode-for-your-windows-pc',
    steps: [
      winSettings,
      row('Settings', 'System', 'Select System'),
      row('System', 'Power & battery', 'Select Power & battery'),
      row('Power & battery', 'Power mode', 'Find Power mode'),
      row('Power mode', 'Best performance', 'Choose Best performance for Plugged in'),
    ],
    note: 'It uses more power, so leave On battery set to Balanced. If you can’t change it, a custom power plan may be switched on.',
  },
  {
    id: 'saver', when: 'Far from a charger', what: 'Turn on energy saver', url: 'https://support.microsoft.com/en-us/windows/experience/power-battery/battery-saving-tips-for-windows',
    steps: [
      winSettings,
      row('Settings', 'System', 'Select System'),
      row('System', 'Power & battery', 'Select Power & battery'),
      row('Power & battery', 'Energy saver', 'Select Energy saver to open its options'),
      flip('Energy saver', 'Always use energy saver', 'Turn on Always use energy saver'),
    ],
    note: 'It stays on until you next plug in. You can also set it to start by itself at a battery level you choose.',
  },
  {
    id: 'sell', when: 'Before you sell it', what: 'Back it up, then wipe it', url: 'https://support.microsoft.com/en-us/windows/experience/backup-recovery/reset-your-pc',
    warn: 'This removes everything from your laptop and can’t be undone. Back up your files first, and keep your BitLocker recovery key ready if the drive is encrypted.',
    steps: [
      winSettings,
      row('Settings', 'System', 'Select System'),
      row('System', 'Recovery', 'Select Recovery'),
      press('Recovery', 'Reset PC', 'Select Reset PC'),
      row('Reset this PC', 'Remove everything', 'Choose Remove everything'),
      flip('Additional settings', 'Clean data', 'Turn on Clean data', 'It takes longer, but makes your files harder to recover.'),
      press('Reset this PC', 'Reset', 'Follow the steps on the screen to finish'),
    ],
    note: 'The screen can stay black for more than 15 minutes. Don’t restart it yourself, because that can make the reset fail.',
  },
];

/* ------------------------------- Apple Watch ------------------------------- */
const sideButton: Step = { kind: 'side', on: 'Watch face', tap: 'Side button', times: '1×', say: 'Press the side button', more: 'It’s the flat one, below the round crown.' };
export const WATCH_TIPS: Tip[] = [
  {
    id: 'cinema', when: 'At the cinema', what: 'Keep the screen dark', url: 'https://support.apple.com/guide/watch/silence-notifications-for-extended-periods-apd41eadfc95/watchos',
    steps: [sideButton, icon('Control Centre', 'Theatre Mode', 'Tap the Theatre Mode button', 'It looks like two masks. If it opens a list, choose Theatre Mode.')],
    note: 'The screen won’t light up when you raise your wrist, and the watch goes silent. You still feel taps for notifications.',
  },
  {
    id: 'swim', when: 'After a swim', what: 'Push the water out', url: 'https://support.apple.com/en-us/108352',
    steps: [
      sideButton,
      icon('Control Centre', 'Water Lock', 'Tap the Water Lock button', 'It looks like a drop. This also stops the water from tapping the screen while you swim.'),
      { kind: 'crown', on: 'Water Lock', tap: 'Digital Crown', say: 'Press and hold the Digital Crown', more: 'You’ll hear sounds as it clears water from the speaker.' },
    ],
    note: 'If you start a swimming workout, the watch locks the screen for you.',
  },
  {
    id: 'sell', when: 'Before you sell it', what: 'Unpair it from your iPhone', url: 'https://support.apple.com/guide/watch/unpair-and-erase-applewatch-apd4ad3571d9/watchos',
    warn: 'This erases the watch.',
    steps: ([
      { kind: 'app', on: 'Home Screen', tap: 'Watch', say: 'Open the Apple Watch app on your iPhone' },
      row('My Watch', 'All Watches', 'Tap My Watch, then All Watches'),
      icon('All Watches', 'Info', 'Tap the Info button next to your watch'),
      press('Your watch', 'Unpair', 'Tap Unpair Apple Watch'),
    ] as Step[]).map(x => ({ ...x, frame: 'phone' as Frame })),
    note: 'Unpairing also removes Activation Lock, so the next owner can use it. Erasing it from the watch itself doesn’t.',
  },
];

/* -------------------------------- Headphones ------------------------------- */
const forgetAirpods: Tip = {
  id: 'sell', when: 'Before you sell them', what: 'Remove them from your account', url: 'https://support.apple.com/guide/airpods/restart-unpair-or-reset-airpods-iph561965261/web',
  steps: [settings, row('Settings', 'Your AirPods', 'Tap the name of your AirPods, near the top'), press('Your AirPods', 'Forget This Device', 'Scroll down and tap Forget This Device')],
  note: 'This removes them from all the devices on your Apple Account, so the next owner can pair them.',
};
export const AIRPODS_PRO_TIPS: Tip[] = [
  {
    id: 'talk', when: 'Someone talks to you', what: 'Let them lower the music', url: 'https://support.apple.com/guide/airpods/adjust-listening-mode-settings-dev6d977ff21/web',
    steps: [settings, row('Settings', 'Your AirPods', 'Tap the name of your AirPods, near the top', 'Wear them first, so they’re connected.'), flip('Your AirPods', 'Conversation Awareness', 'Turn on Conversation Awareness', 'If you don’t see it, tap Audio & Routing first.')],
    note: 'When you start speaking, the music drops and voices in front of you get clearer. Press and hold the stem to end it early.',
  },
  {
    id: 'fit', when: 'They feel loose', what: 'Test which tips fit', url: 'https://support.apple.com/guide/airpods/find-the-right-fit-with-airpodspro-dev5c4d302d7/web',
    steps: [settings, row('Settings', 'Your AirPods Pro', 'Put them in, then tap their name near the top'), row('Your AirPods Pro', 'Ear Tip Fit Test', 'Tap Ear Tip Fit Test and follow the steps', 'It may be called Test Acoustic Seal.')],
    note: 'If the seal is poor, move them and test again before you change the size. Each ear can need a different one.',
  },
  forgetAirpods,
];
const twoDevices: Tip = {
  id: 'two', when: 'Using a laptop and a phone', what: 'Connect to both at once', url: 'https://www.sony.co.in/electronics/support/articles/00249936',
  steps: [
    { kind: 'row', on: 'Bluetooth', tap: 'Your Sony headphones', say: 'Pair them with both devices, one after the other' },
    { kind: 'app', on: 'Home Screen', tap: 'Sound Connect', say: 'Open Sony’s Sound Connect app on your phone' },
    row('Sound Connect', 'My Device', 'Go to the My Device tab'),
    flip('My Device', 'Connect to 2 devices', 'Turn on Connect to 2 devices simultaneously'),
  ],
  note: 'It works with two devices at a time. If you connect a third, one of the first two drops off.',
};
const palm = (url: string): Tip => ({
  id: 'hear', when: 'Hearing an announcement', what: 'Cover the right side', url,
  steps: [
    { kind: 'palm', on: '', tap: 'Right side', say: 'Put your whole palm over the outside of the right earcup', more: 'The music drops and you hear what’s around you.', frame: 'cans' },
    { kind: 'palm', on: '', tap: 'Let go', times: 'off', say: 'Take your hand away to go back to your music', frame: 'cans' },
  ],
  note: 'Sony calls this Quick Attention Mode. Cover the whole panel, or it may not work.',
});

/* ------------------------------ Who gets which ----------------------------- */
/** iPhones whose buttons and gestures match the steps. The SE has a Home button and the Duo folds, so they are left out. */
const IPHONES = ['iphone-18-pro', 'iphone-17', 'iphone-16-pro-max', 'iphone-16', 'iphone-15-pro', 'iphone-15-plus', 'iphone-15', 'iphone-14', 'iphone-13'];
const NO_CHARGE_LIMIT = ['iphone-14', 'iphone-13'];
const SONY_GUIDE: Record<string, string> = {
  'sony-wh1000xm6': 'https://helpguide.sony.net/mdr/2984/v1/en/print.pdf',
  'sony-wh1000xm5': 'https://helpguide.sony.net/mdr/wh1000xm5/v1/en/contents/TP1000534514.html',
  'sony-wh1000xm4': 'https://helpguide.sony.net/mdr/wh1000xm4/v1/en/print.pdf',
};
const NONE = { tips: [] as Tip[], frame: 'phone' as Frame };

export const tipsFor = (p: Pick<Product, 'id' | 'brand' | 'category'>): { tips: Tip[]; frame: Frame } => {
  const { id, brand, category } = p;
  if (IPHONES.includes(id)) return { tips: NO_CHARGE_LIMIT.includes(id) ? IPHONE_TIPS.filter(t => t.id !== 'charge') : IPHONE_TIPS, frame: 'phone' };
  if (category === 'Tablets' && brand === 'Apple') return { tips: IPAD_TIPS, frame: 'tablet' };
  if (category === 'Smartphones' && brand === 'Samsung') return { tips: GALAXY_TIPS, frame: 'droid' };
  if (category === 'Tablets' && brand === 'Samsung') return { tips: GALAXY_TIPS, frame: 'tablet' };
  if (category === 'Smartphones' && brand === 'Google') return { tips: PIXEL_TIPS, frame: 'droid' };
  if (category === 'Laptops') return { tips: brand === 'Apple' ? MAC_TIPS : WINDOWS_TIPS, frame: 'laptop' };
  if (category === 'Tablets' && brand === 'Microsoft') return { tips: WINDOWS_TIPS, frame: 'laptop' };
  if (category === 'Wearables' && brand === 'Apple') return { tips: WATCH_TIPS, frame: 'watch' };
  if (id.startsWith('airpods-pro')) return { tips: AIRPODS_PRO_TIPS, frame: 'phone' };
  if (id === 'airpods-max') return { tips: [forgetAirpods], frame: 'phone' };
  if (id in SONY_GUIDE) return { tips: [palm(SONY_GUIDE[id]), twoDevices], frame: 'phone' };
  if (id === 'sony-wf1000xm5') return { tips: [twoDevices], frame: 'phone' };
  return NONE;
};

export const makerOf = (url: string): string => {
  const host = new URL(url).hostname;
  return ['Apple', 'Samsung', 'Google', 'Microsoft', 'Sony'].find(m => host.includes(m.toLowerCase())) || '';
};
