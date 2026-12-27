/**
 * Three YouTube videos per product, about the whole product rather than one feature.
 * Chosen on 27 December 2026 from titles, descriptions and YouTube's own labels, not from watching them.
 * They are never counted as reviews. `flag` is anything the video's page says about money or free products.
 */
export interface Video { id: string; title: string; by: string; mins: number; why: string; hindi?: boolean; flag?: string }

export const VIDEO_SLOTS = ['The full look', 'After living with it', 'Before you decide'] as const;

export const VIDEOS: Record<string, [Video, Video, Video]> = {
  'iphone-18-pro': [
    { id: 'jfjleOGWEo4', title: 'iPhone 18 Pro Review: Don’t Call It A Small Upgrade', by: 'Nikias Molina', mins: 18, why: 'Camera, battery and speed, next to the 17 Pro.' },
    { id: 'Tdbn4jiUWd0', title: 'iPhone 18 Pro - 3 Months Later: My honest review', by: 'ByJuls', mins: 6, why: 'After three months of daily use.' },
    { id: 'UGoT3Ru5TdU', title: 'iPhone 18 Pro Review: What Apple Got Right (And Wrong)', by: 'VittorTech', mins: 9, why: 'Covers overheating and Face ID trouble.', flag: 'Paid promotion' },
  ],
  'iphone-17': [
    { id: 'rng_yUSwrgU', title: 'iPhone 17 Review: No Asterisks!', by: 'Marques Brownlee', mins: 11, why: 'A full review from launch.', flag: 'Phone provided by Apple' },
    { id: 'lc7WvIkI0to', title: 'iPhone 17 Long Term Review: 10 Months Later As My Daily Driver!', by: 'TECH TITANS', mins: 9, why: 'After ten months of heavy use.' },
    { id: 'pZKCCw3djso', title: 'Do I Regret Buying iPhone 17 after 10 Months?', by: 'Bhavesh Rai', mins: 18, why: 'An owner asks if it was worth it.', hindi: true },
  ],
  'iphone-16': [
    { id: '-HjkQRsG0ho', title: 'iPhone 16 Full Review - 1 Year Later', by: 'Tech Buffet', mins: 16, why: 'Judged at Indian prices.', hindi: true },
    { id: 'hsmBwHIsxpU', title: 'iPhone 16 in 2026: Long Term Review', by: 'TECH TITANS', mins: 12, why: 'How it holds up in 2026.' },
    { id: '7yaDCAoEkGM', title: 'iPhone 16 in 2026 - worth it? (Review)', by: '91Tech', mins: 13, why: 'Argues the iPhone 17 is better value.' },
  ],
  'galaxy-s26-ultra': [
    { id: 'M-ch7KartYQ', title: 'I Spent 3 Months With the Galaxy S26 Ultra - Here’s What’s GREAT (And What’s Not)', by: 'Tech It Easy', mins: 12, why: 'Ten reasons to buy it and ten not to.', flag: 'Paid promotion' },
    { id: 'AckDPptavME', title: 'Galaxy S26 Ultra after 9.5 Months Later - Great Phone but (2 Problems)', by: 'Madan Gaikwad', mins: 13, why: 'After nine and a half months of daily use.', hindi: true },
    { id: 'dgFtXOpq1h8', title: 'S26 ULTRA: 5 MAJOR PROBLEMS (2 MONTHS LATER FULL REVIEW)', by: 'Chilled Fossil', mins: 11, why: 'Why this owner might return it.' },
  ],
  'macbook-neo': [
    { id: 'mgp9H6fRdvU', title: 'MacBook Neo REVIEW: The Mac You’ve Been Waiting For!', by: 'GadgetMatch', mins: 14, why: 'For students and first-time Mac owners.' },
    { id: 'iUX_vtbYG4Y', title: 'MacBook Neo Long Term Review (8 Months Later)', by: 'Garrett Crespo', mins: 22, why: 'After eight months of everyday use.' },
    { id: 'X2DOb_zZ13s', title: 'Why Every Reviewer is WRONG about the MacBook Neo', by: 'Justin Tran', mins: 8, why: 'A student tests it on real schoolwork.' },
  ],
  'macbook-air-13-m5': [
    { id: 'NE4JrS0G3Mc', title: 'Apple MacBook Air 13 (M5) review: small changes add up to the best MacBook yet?', by: 'TechRadar', mins: 4, why: 'A quick review of the 13-inch.' },
    { id: 'qbV2G-3vSD0', title: 'M5 MacBook Air Review - 6 Months Later', by: '6 Months Later', mins: 15, why: 'Build, screen and battery after six months.', flag: 'Paid promotion' },
    { id: 'AlvUTynftLc', title: 'MacBook Air M5 After 4 Months: I Can’t Fully Recommend It Anymore.', by: 'André Creates', mins: 9, why: 'Says the price rise changes things.', flag: 'Has a brand’s discount code' },
  ],
  'macbook-pro-14-m5': [
    { id: 'NHlLPTRM8JI', title: 'M5 MacBook Pro First Review - This… or an M4 MacBook Air?', by: 'The Tech Chap', mins: 10, why: 'Compares it with a cheaper Air.' },
    { id: 'ntle5LwwPOQ', title: 'MacBook Pro M5 — 8 Months Later (As a Software Engineer). Still Worth It?', by: 'Daniel Laera', mins: 14, why: 'Eight months of coding on the base model.' },
    { id: 'GFXzkpmlO-Q', title: 'I Bought The Cheapest MacBook Pro. Big Mistake.', by: 'Jason T Lewis', mins: 15, why: 'Says creative work needs more than the base model.' },
  ],
  'sony-wh1000xm5': [
    { id: 'dEHYA-jACoU', title: 'Sony WH-1000XM5 Headphones Review - 6 Months Later', by: '6 Months Later', mins: 8, why: 'Who they suit, and where comfort falls short.' },
    { id: '_A6AIdol-Xg', title: 'SONY WH-1000XM5 — 3 Years Later (Still Worth It in 2026?)', by: 'Mr K Reviews', mins: 4, why: 'Wear and battery after three years.' },
    { id: 'vMi6olkSj7g', title: 'Sony WH-1000XM5 Two-Years Later Review: Still Worth BUYING?', by: 'SoundGuys', mins: 7, why: 'Asks if a newer pair makes more sense.' },
  ],
  'airpods-pro-3': [
    { id: 'F3wyC6ysr9w', title: 'AirPods Pro 3 Review - What happens when you try to do EVERYTHING...', by: 'SoundGuys', mins: 30, why: 'The long version, with lab results.' },
    { id: 'bGDOKhakueQ', title: 'I Used AirPods Pro 3 for 6 Months. Here’s What Nobody Tells You', by: 'Orangetech', mins: 7, why: 'What annoys after six months.' },
    { id: 'JeIKquUHjs0', title: 'AirPods Pro 3 Review - 6 Months Later', by: '6 Months Later', mins: 12, why: 'A downside early reviews missed.' },
  ],
  'airpods-max': [
    { id: 'LK8k01tSOZ4', title: 'The AirPods Max Are STILL GOOD In 2025! (Long-Term Review)', by: 'SoundGuys', mins: 10, why: 'Against newer noise-cancelling headphones.' },
    { id: 'rQEswnlmBq4', title: 'I’ve Used AirPods Max Every Day for 5 Years. Here’s the Truth', by: 'Jonathan Mizaur', mins: 11, why: 'Five years of wear and tear.' },
    { id: 'EZJth1Lxt80', title: 'The AirPods Max Problem in 2026', by: 'Joseph K Morris', mins: 7, why: 'Asks if they are still worth buying.' },
  ],
};
