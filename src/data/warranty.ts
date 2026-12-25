/**
 * The maker's own page, opened and checked on 25 December 2026.
 * `checks` is true when the page looks up one device. Brands without a page that loaded are left out.
 */
const serial = 'the serial number';
const imei = 'the IMEI (dial *#06#) or serial number';
export const WARRANTY: Record<string, { url: string; checks: boolean; needs: string }> = {
  Apple: { url: 'https://checkcoverage.apple.com/in/en/', checks: true, needs: serial },
  Nothing: { url: 'https://in.nothing.tech/pages/imei', checks: true, needs: imei },
  Vivo: { url: 'https://www.vivo.com/in/support/IMEI', checks: true, needs: imei },
  HP: { url: 'https://support.hp.com/in-en/check-warranty', checks: true, needs: serial },
  Lenovo: { url: 'https://pcsupport.lenovo.com/in/en/warranty-lookup', checks: true, needs: serial },
  ASUS: { url: 'https://www.asus.com/in/support/warranty-status-inquiry/', checks: true, needs: serial },
  Google: { url: 'https://support.google.com/pixelphone/answer/6160400?hl=en-IN', checks: false, needs: imei },
  Dell: { url: 'https://www.dell.com/support/home/en-in', checks: false, needs: 'the Service Tag' },
  Samsung: { url: 'https://www.samsung.com/in/support/warranty/', checks: false, needs: 'the bill' },
  OnePlus: { url: 'https://service.oneplus.com/in', checks: false, needs: imei },
  Xiaomi: { url: 'https://www.mi.com/in/support/policy/warranty/', checks: false, needs: 'the bill' },
  Redmi: { url: 'https://www.mi.com/in/support/policy/warranty/', checks: false, needs: 'the bill' },
  POCO: { url: 'https://www.mi.com/in/support/policy/warranty/', checks: false, needs: 'the bill' },
  Sony: { url: 'https://www.sony.co.in/electronics/support', checks: false, needs: 'the bill' },
  Realme: { url: 'https://www.realme.com/in/legal/warranty-terms', checks: false, needs: 'the bill' },
  Motorola: { url: 'https://en-in.support.motorola.com/', checks: false, needs: imei },
  Garmin: { url: 'https://support.garmin.com/en-IN/', checks: false, needs: 'the bill' },
  Microsoft: { url: 'https://support.microsoft.com/en-us/surface/', checks: false, needs: serial },
  Bose: { url: 'https://support.bose.com/', checks: false, needs: 'the bill' },
  Razer: { url: 'https://mysupport.razer.com/app/home', checks: false, needs: serial },
};
