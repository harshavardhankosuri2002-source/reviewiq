import type { Product, Review, ReviewSentiment, Take } from '../types';
import type { Topic } from '../site/evidence';

/**
 * Real reviews by named publications, read in December 2026.
 * Each point is a summary in VOX's own words, not a quotation, and links to the review it came from.
 * p = praised, m = mixed, n = criticised.
 */
type Mark = 'p' | 'm' | 'n';
type Row = [publication: string, url: string, overall: Mark, takes: [Topic, Mark, string][]];
const MARK: Record<Mark, ReviewSentiment> = { p: 'positive', m: 'mixed', n: 'negative' };

const ROWS: Record<string, Row[]> = {
  'iphone-17': [
    ['Digit', 'https://www.digit.in/reviews/mobile-phones/iphone-17-review-the-most-sensible-iphone-in-2025.html', 'p', [['screen', 'p', 'The base iPhone finally gets a 120Hz screen.'], ['battery', 'p', 'Battery life is very good.'], ['camera', 'm', 'Better cameras, but optical zoom still stops at 2x.'], ['performance', 'm', 'Quicker than its rivals, though it warms up under load.']]],
    ['Macworld', 'https://www.macworld.com/article/2925527/iphone-17-review.html', 'p', [['performance', 'p', 'Very fast.'], ['battery', 'p', 'Battery life is superb.'], ['screen', 'p', 'It has the screen features Apple used to keep for the Pro.'], ['camera', 'n', 'The cameras have trouble in low light.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/apple-iphone-17-review/', 'p', [['screen', 'p', 'The 120Hz screen is smooth and responsive.'], ['battery', 'm', 'It lasts about as long as the iPhone 16, despite a bigger battery.'], ['camera', 'm', 'Night shots are usable, but street lights cause flare.']]],
    ['TechRadar', 'https://www.techradar.com/phones/iphone/apple-iphone-17-review', 'p', [['value', 'p', 'The best-value iPhone its reviewer has used.'], ['camera', 'n', 'There is no telephoto lens.']]],
    ['IBTimes India', 'https://www.ibtimes.co.in/iphone-17-review-this-iphone-buy-period-892131', 'p', [['value', 'p', 'Neither the thinnest nor the flashiest, but the iPhone it tells people to buy.']]],
  ],
  'iphone-18-pro': [
    ['Smartprix', 'https://www.smartprix.com/bytes/apple-iphone-18-pro-review-a-familiar-iphone-with-some-welcome-upgrades/', 'm', [['battery', 'p', 'Battery life is great and charging is faster.'], ['value', 'n', 'It costs about ₹30,000 more than the 17 Pro did in India, for mostly familiar hardware.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/phones/iphones/iphone-18-pro-and-pro-max-review', 'p', [['performance', 'p', 'It set speed records in testing.'], ['camera', 'p', 'The variable aperture makes the camera far more flexible.'], ['battery', 'p', 'It lasts very long and charges faster.'], ['portable', 'n', 'It is heavier than before.'], ['value', 'n', 'The US price went up by $100.']]],
    ['Macworld', 'https://www.macworld.com/article/3242385/iphone-18-pro-review-the-best-boring-gets.html', 'm', [['performance', 'p', 'Extremely fast, and it stays cooler.'], ['camera', 'p', 'The camera finally feels made for professionals.'], ['value', 'n', 'A higher price with no major new feature.']]],
    ['Gizmodo', 'https://gizmodo.com/iphone-18-pro-and-18-pro-max-review-apple-is-just-flexing-now-2000812130', 'p', [['performance', 'p', 'Hugely powerful.'], ['battery', 'p', 'The battery goes on and on.'], ['camera', 'p', 'Terrific cameras overall.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/technology/phones/apple-iphone-18-pro-review', 'p', [['camera', 'p', 'The camera is superb.'], ['battery', 'p', 'Stamina is excellent.'], ['value', 'n', 'It costs more, and is only a modest step up from the 17 Pro.']]],
    ['Tech Advisor', 'https://www.techadvisor.com/article/3251896/iphone-18-pro-review.html', 'p', [['camera', 'p', 'The variable aperture is a highlight.'], ['performance', 'p', 'Everything runs smoothly.'], ['software', 'm', 'Siri still hands harder questions to ChatGPT.'], ['value', 'n', 'The price has gone up.']]],
  ],
  'iphone-duo': [
    ['91mobiles', 'https://www.91mobiles.com/reviews/apple-iphone-duo-review/', 'm', [['build', 'p', 'Premium, and IP68 rated, which is rare for a foldable.'], ['screen', 'p', 'No visible crease on the inner screen.'], ['battery', 'p', 'Battery life is good.'], ['performance', 'p', 'It runs smoothly.'], ['software', 'n', 'It takes learning, and other companies’ apps aren’t ready for it.'], ['value', 'n', 'Expensive, if not surprisingly so.']]],
    ['Tech Advisor', 'https://www.techadvisor.com/article/3268179/apple-iphone-duo-review.html', 'p', [['build', 'p', 'Beautifully engineered.'], ['screen', 'p', 'The matt inner screen keeps the crease faint.'], ['battery', 'p', 'It lasts longer than expected.'], ['software', 'p', 'The software adapts very well to the fold.'], ['camera', 'n', 'The cameras are a step behind the iPhone 18 Pro.'], ['value', 'n', 'Very expensive, with a long wait.']]],
    ['Android Central', 'https://www.androidcentral.com/phones/apple-iphone/apple-iphone-duo-review', 'p', [['software', 'm', 'Many apps still need work, but Apple’s developers are its hidden strength.'], ['value', 'm', 'A high price, though in line with other foldables.']]],
    ['TechRadar', 'https://www.techradar.com/phones/iphone/apple-iphone-duo-review', 'p', [['screen', 'p', 'It opens from a small phone to a screen almost twice the size.'], ['value', 'p', 'Better value than most people will assume.']]],
  ],
  'galaxy-s26-ultra': [
    ['Digit', 'https://www.digit.in/reviews/mobile-phones/samsung-galaxy-s26-ultra-review-king-of-the-hill.html', 'p', [['screen', 'p', 'The privacy display is a real innovation.'], ['camera', 'p', 'The cameras handle almost anything.'], ['performance', 'p', 'Performance is solid.'], ['build', 'n', 'It wobbles when it lies on a table.']]],
    ['TechRadar', 'https://www.techradar.com/phones/samsung-galaxy-phones/samsung-galaxy-s26-ultra-review', 'p', [['performance', 'p', 'Plenty of power.'], ['camera', 'p', 'The cameras are still excellent.'], ['portable', 'p', 'It is thinner and lighter than the last one.'], ['value', 'p', 'The US price did not go up.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/phones/samsung-phones/samsung-galaxy-s26-ultra-review', 'p', [['battery', 'p', 'Battery life is strong.'], ['software', 'p', 'The AI features are helpful.'], ['screen', 'm', 'The privacy display is useful, but the screen is dimmer than the S25 Ultra’s.']]],
    ['GSMArena', 'https://www.gsmarena.com/samsung_galaxy_s26_ultra-review-2939p6.php', 'm', [['value', 'm', 'The changes are small enough that last year’s S25 Ultra is still a sound buy.'], ['software', 'p', 'Some of the new AI features are truly interesting.']]],
    ['Smartprix', 'https://us.smartprix.com/bytes/samsung-galaxy-s26-ultra-review/', 'm', [['software', 'p', 'Its assistant can work inside apps for you.'], ['battery', 'p', 'It reaches half charge in 15 minutes.'], ['build', 'n', 'Aluminium feels like a step down from titanium, and it wobbles badly.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/samsung-galaxy-s26-ultra-review/', 'p', [['screen', 'p', 'The privacy display earns its place.'], ['battery', 'm', 'Good life and fast charging, but no built-in magnets.'], ['value', 'm', 'A modest upgrade over the last one.']]],
    ['Beebom', 'https://gadgets.beebom.com/reviews/samsung-galaxy-s26-ultra-review', 'p', [['battery', 'p', 'It lasts all day.'], ['camera', 'm', 'Strong, varied cameras, but the telephoto could be better.']]],
  ],
  'pixel-10a': [
    ['Smartprix', 'https://www.smartprix.com/bytes/google-pixel-10a-review-with-pros-and-cons/', 'm', [['camera', 'p', 'The main camera is excellent for the price.'], ['battery', 'p', 'It lasts all day, and charges faster than the 9a.'], ['software', 'p', 'Clean Android, with seven years of updates.'], ['performance', 'n', 'Ageing hardware holds it back.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/google-pixel-10a-review/', 'm', [['software', 'p', 'Seven years of updates.'], ['performance', 'n', 'It uses the same chip as the Pixel 9a.'], ['battery', 'm', 'Decent life, but slow to charge.'], ['portable', 'p', 'Compact.']]],
    ['Business Today', 'https://www.businesstoday.in/technology/reviews/story/google-pixel-10a-review-a-familiar-pixel-experience-with-refined-performance-520822-2026-03-16', 'm', [['camera', 'm', 'Decent, though rivals at ₹50,000 may do better.'], ['performance', 'm', 'Smooth in daily use, but not for heavy gaming.'], ['screen', 'p', 'The screen is brighter.']]],
    ['TechRadar', 'https://www.techradar.com/phones/google-pixel-phones/google-pixel-10a-review', 'p', [['battery', 'p', 'Long battery life.'], ['camera', 'p', 'Two flexible cameras.'], ['screen', 'p', 'A great screen for most things.'], ['build', 'p', 'The back is completely flat.']]],
    ['Engadget', 'https://www.engadget.com/mobile/smartphones/google-pixel-10a-review-small-changes-but-still-great-value-173026779.html', 'p', [['screen', 'p', 'Bright and vivid.'], ['camera', 'p', 'Great camera software.'], ['value', 'p', 'Still great value, despite small changes.'], ['battery', 'n', 'Charging is slow, by cable or without.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/mobile-phones/google-pixel-10a-review', 'm', [['battery', 'p', 'It outlasts every other Pixel.'], ['software', 'p', 'No rival is supported for longer.'], ['camera', 'n', 'There is no telephoto camera.'], ['value', 'm', 'Barely any new hardware.']]],
  ],
  'oneplus-nord-6': [
    ['Android Central', 'https://www.androidcentral.com/phones/oneplus/oneplus-nord-6-review', 'p', [['battery', 'p', 'Two days, even with heavy use.'], ['performance', 'p', 'Powerful enough for demanding games.'], ['build', 'p', 'Well made and water resistant.']]],
    ['Notebookcheck', 'https://www.notebookcheck.net/Battery-and-performance-of-this-phone-are-a-problem-for-the-competition-Review-of-the-OnePlus-Nord-6-OnePlus-Turbo-6-smartphone.1301131.0.html', 'p', [['battery', 'p', 'Great battery life and fast charging.'], ['performance', 'p', 'Fast, with very fast storage.'], ['camera', 'm', 'Photos are sharp, but the cameras aren’t flexible.'], ['build', 'm', 'Sturdy and sealed, but the body is plastic.']]],
    ['Beebom', 'https://gadgets.beebom.com/reviews/oneplus-nord-6-review', 'p', [['battery', 'p', 'Exceptional battery life.'], ['performance', 'p', 'Close to a flagship.'], ['screen', 'p', 'The screen is stunning and smooth.'], ['camera', 'm', 'The main camera is reliable, the ultra-wide disappoints.'], ['portable', 'n', 'It is heavy.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/oneplus-nord-6-review', 'p', [['battery', 'p', 'It runs for two days.'], ['performance', 'p', 'Excellent for daily use and games.'], ['camera', 'p', 'The cameras are better than expected.'], ['build', 'm', 'Tougher than before, but plastic makes it feel less premium.']]],
    ['Gizbot', 'https://www.gizbot.com/mobile/reviews/oneplus-nord-6-review-playing-in-the-big-league-now-124817.html', 'p', [['battery', 'p', 'More than two days on a charge.'], ['performance', 'p', 'It has a flagship-level chip.'], ['screen', 'p', 'An excellent, tall screen.'], ['camera', 'n', 'Average cameras. Others at this price do better.'], ['value', 'm', 'It starts at a higher price than before.']]],
    ['Smartprix', 'https://www.smartprix.com/bytes/oneplus-nord-6-review-with-pros-and-cons/', 'p', [['battery', 'p', 'The 9,000 mAh battery is the main event.'], ['performance', 'p', 'Strong performance.'], ['camera', 'm', 'Decent, but the main sensor is smaller than the Nord 5’s.']]],
  ],
  'oneplus-15r': [
    ['Android Central', 'https://www.androidcentral.com/phones/oneplus/oneplus-15r-review', 'n', [['camera', 'n', 'Dropping the telephoto camera ruins it.'], ['value', 'n', 'It costs more and gives less. Buy the 13R instead.'], ['battery', 'p', 'Great battery life.'], ['screen', 'p', 'The screen is bright.']]],
    ['Engadget', 'https://www.engadget.com/mobile/smartphones/oneplus-15r-review-a-165hz-display-and-big-battery-for-700-150000340.html', 'm', [['performance', 'p', 'A speedy chip.'], ['battery', 'p', 'A big battery that fills up fast.'], ['screen', 'p', 'Bright, vivid and very smooth.'], ['camera', 'n', 'One camera fewer than the 13R, and the rest aren’t great.'], ['software', 'm', 'Only four years of support.']]],
    ['Stuff', 'https://www.stuff.tv/review/oneplus-15r-review/', 'p', [['performance', 'p', 'Great for gaming.'], ['battery', 'p', 'It lasts for days.'], ['build', 'p', 'Modern, with impressive water resistance.'], ['camera', 'n', 'Zoom suffers without a telephoto lens.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/oneplus-15r-review/', 'p', [['performance', 'p', 'Performance is impressive.'], ['battery', 'p', 'Outstanding battery life.'], ['screen', 'p', 'An excellent screen.'], ['camera', 'n', 'Weak in low light, and no telephoto.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/phones/oneplus-phones/ive-tested-the-oneplus-15r-its-not-the-phone-i-expected', 'm', [['battery', 'p', 'Brilliant battery and quick charging.'], ['performance', 'p', 'As fast as a flagship.'], ['camera', 'n', 'The telephoto camera is gone.'], ['value', 'n', 'The most expensive R phone so far.']]],
    ['Smartprix', 'https://www.smartprix.com/bytes/oneplus-15r-review-with-pros-and-cons/', 'm', [['software', 'p', 'The software is smooth and polished.'], ['build', 'p', 'It carries every common water rating.'], ['camera', 'n', 'No telephoto, and a basic ultra-wide.'], ['value', 'm', 'Noticeably dearer than the 13R at launch.']]],
  ],
  'poco-x8-pro-max': [
    ['Beebom', 'https://gadgets.beebom.com/reviews/poco-x8-pro-max-review', 'p', [['performance', 'p', 'Flagship speed at a mid-range price.'], ['battery', 'p', 'It lasts two days.'], ['build', 'p', 'It feels great in the hand.'], ['camera', 'n', 'The cameras need work.'], ['software', 'n', 'So does the software.'], ['value', 'p', 'Worth the money for most people.']]],
    ['Cashify', 'https://www.cashify.in/review/poco-x8-pro-max-review-the-battery-beast-gamers-will-love', 'p', [['battery', 'p', 'Two to three days on a charge.'], ['performance', 'p', 'Excellent for games.']]],
    ['GSMArena', 'https://www.gsmarena.com/poco_x8_pro_max-review-2944p6.php', 'p', [['value', 'p', 'Very few compromises for the price.'], ['camera', 'm', 'Solid for its class, but no telephoto and a dull ultra-wide.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/poco-x8-pro-max-review/', 'p', [['screen', 'p', 'The screen is bright.'], ['performance', 'p', 'Excellent, and it stays cool.'], ['battery', 'p', 'An enormous battery.'], ['camera', 'n', 'The cameras need improvement.'], ['software', 'n', 'The software feels cluttered.']]],
    ['PhoneArena', 'https://www.phonearena.com/reviews/poco-x8-pro-max-review_id7905', 'p', [['value', 'p', 'The price is the first of its many strengths.'], ['camera', 'm', 'Cameras were cut back to reach that price.'], ['battery', 'm', 'A huge battery, but no wireless charging.']]],
    ['Stuff', 'https://www.stuff.tv/review/poco-x8-pro-review/', 'p', [['battery', 'p', 'The battery life is massive.'], ['screen', 'p', 'Sharp and bright.'], ['build', 'p', 'It looks and feels dearer than it is.'], ['camera', 'n', 'The cameras give away the budget.']]],
  ],
  'nothing-phone-4a-pro': [
    ['Smartprix', 'https://www.smartprix.com/bytes/nothing-phone-4a-pro-review/', 'p', [['build', 'p', 'The metal body feels truly premium.'], ['camera', 'm', 'Excellent 3.5x zoom, weak ultra-wide.'], ['battery', 'p', 'Good battery life.'], ['software', 'm', 'Fun and different, but updates end early.']]],
    ['Engadget', 'https://engadget.com/mobile/smartphones/nothing-phone-4a-pro-review-glyph-matrix-130042005.html', 'p', [['build', 'p', 'A premium aluminium body.'], ['battery', 'p', 'Better battery life than before.'], ['performance', 'p', 'A more capable chip.'], ['value', 'p', 'A great price.'], ['camera', 'n', 'Video is disappointing.'], ['software', 'n', 'Few Android updates promised.']]],
    ['91mobiles', 'https://www.91mobiles.com/index.php/nothing-phone-4a-pro-price-in-india', 'p', [['screen', 'p', 'Bright and vibrant.'], ['camera', 'm', 'Good main and zoom cameras, average ultra-wide.'], ['performance', 'p', 'Dependable.'], ['battery', 'm', 'Fine for regular use, not the best around.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/technology/phones/nothing-phone-4a-pro-review', 'm', [['build', 'p', 'Slimmer and tougher in aluminium.'], ['camera', 'm', 'A gorgeous zoom camera next to a weak ultra-wide.'], ['value', 'n', 'Too close to the cheaper Phone (4a) to cost this much.'], ['software', 'n', 'Only three major updates.']]],
    ['GSMArena', 'https://m.gsmarena.com/nothing_phone_4a_pro-review-2949p6.php', 'm', [['value', 'm', 'Likable and well rounded, but it doesn’t earn the “Pro” for most people.']]],
    ['Editorji', 'https://www.editorji.com/tech-news/gadget-review/nothing-phone-4a-pro-review-this-one-finally-feels-complete-1773988838263', 'p', [['build', 'p', 'The aluminium design feels refined.'], ['screen', 'p', 'Sharp and smooth.'], ['camera', 'm', 'Strong zoom, average ultra-wide.'], ['software', 'p', 'Clean and fast.'], ['battery', 'p', 'It gets through a day reliably.']]],
  ],
  'macbook-neo': [
    ['91mobiles', 'https://www.91mobiles.com/reviews/apple-macbook-neo-review/', 'p', [['value', 'p', 'Good value.'], ['battery', 'p', 'Good battery life.'], ['build', 'm', 'Light and well built, but the keys aren’t backlit.'], ['performance', 'm', 'Good for everyday work, not for heavy jobs.']]],
    ['Tom’s Guide', 'https://tomsguide.com/computing/macbooks/apple-macbook-neo-review', 'p', [['value', 'p', 'Nothing else comes close for the money.'], ['battery', 'p', 'It lasts a long time.'], ['screen', 'p', 'A great screen.'], ['sound', 'p', 'Surprisingly loud speakers.'], ['build', 'm', 'Sturdy aluminium, but no lit keys.']]],
    ['TechRadar', 'https://www.techradar.com/computing/macbooks/apple-macbook-neo', 'p', [['value', 'p', 'Excellent value.'], ['build', 'p', 'Fantastic build quality.'], ['performance', 'm', 'Its 8GB of memory could become frustrating.']]],
    ['Engadget', 'https://engadget.com/computing/laptops/macbook-neo-review-apple-puts-every-600-windows-pc-to-shame-130000878.html', 'p', [['value', 'p', 'The best $599 laptop it has seen.'], ['screen', 'p', 'Brighter than expected.'], ['build', 'p', 'Premium, with an excellent keyboard.'], ['performance', 'm', 'Decent, but you can’t get more than 8GB of memory.']]],
    ['Macworld', 'https://www.macworld.com/article/3081612/macbook-neo-a18-pro-review.html', 'p', [['build', 'p', 'Nothing about it feels cheap.'], ['screen', 'm', 'It looks great, but shows fewer colours than other MacBooks.'], ['performance', 'm', 'Quick at single tasks, slower at many at once.']]],
    ['Beebom', 'https://beebom.com/apple-macbook-neo-review', 'p', [['value', 'p', 'The laptop it would give a student.'], ['screen', 'p', 'Clear and sharp.'], ['performance', 'p', 'Smooth with light work.'], ['battery', 'm', 'Some compromise here, and the bundled charger is slow.'], ['sound', 'n', 'Speakers turn shrill at full volume.']]],
  ],
  'macbook-air-13-m5': [
    ['TechRadar', 'https://www.techradar.com/computing/macbooks/apple-macbook-air-13-inch-m5-review', 'p', [['performance', 'p', 'Close to a Pro.'], ['battery', 'p', 'Excellent battery life.'], ['portable', 'p', 'Light, yet durable.'], ['value', 'm', 'A little dearer, but with double the storage.']]],
    ['Macworld', 'https://www.macworld.com/article/3086162/13-inch-macbook-air-m5-review.html', 'p', [['performance', 'p', 'Fantastic for this kind of laptop.'], ['battery', 'p', 'All day and then some.'], ['screen', 'n', 'Still no HDR and no faster refresh rate.']]],
    ['Digital Trends', 'https://www.digitaltrends.com/computing/apple-macbook-air-m5-review/', 'p', [['battery', 'p', 'Great battery life.'], ['portable', 'p', 'Thin and light.'], ['screen', 'm', 'Accurate colours, but no OLED, and there’s a notch.']]],
    ['Tom’s Hardware', 'https://www.tomshardware.com/laptops/macbooks/apple-macbook-air-13-inch-m5-review', 'p', [['performance', 'p', 'Strong, with 16GB of memory as the minimum.'], ['battery', 'p', 'It lasts long.'], ['build', 'p', 'A comfortable keyboard and trackpad.'], ['value', 'm', 'The starting price rose, though storage doubled.']]],
    ['BGR', 'https://www.bgr.com/2131659/macbook-air-m5-review/', 'p', [['battery', 'p', 'Very good, if short of the 18 hours Apple claims.'], ['sound', 'm', 'Adequate speakers. Cheap headphones sound better.'], ['value', 'm', 'It is no longer the budget MacBook.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/technology/laptops/m5-apple-macbook-air-review', 'p', [['performance', 'p', 'Fast and dependable.'], ['battery', 'p', 'Long lasting.'], ['value', 'n', 'Windows laptops give you more power for less.']]],
  ],
  'macbook-pro-14-m5': [
    ['Engadget', 'https://www.engadget.com/computing/laptops/apple-macbook-pro-m5-14-inch-review-a-huge-graphics-upgrade-for-creators-and-gamers-170009179.html', 'p', [['performance', 'p', 'A big jump in graphics, even for games.'], ['build', 'p', 'Excellent design and a wonderful keyboard.']]],
    ['TechRadar', 'https://www.techradar.com/computing/macbooks/apple-macbook-pro-14-inch-m5-2025', 'm', [['battery', 'p', 'Excellent battery life, with full speed when unplugged.'], ['screen', 'p', 'One of the best screens on any laptop.'], ['value', 'n', 'The price went up for a small upgrade.']]],
    ['Tom’s Hardware', 'https://www.tomshardware.com/laptops/ultrabooks-ultraportables/apple-macbook-pro-14-inch-m5-late-2025-review', 'p', [['performance', 'p', 'Much faster storage and a real performance gain.'], ['screen', 'p', 'The anti-glare option is worth paying for.'], ['sound', 'p', 'Great speakers.'], ['value', 'n', 'Memory and storage upgrades stay expensive.']]],
    ['Gizmodo', 'https://gizmodo.com/14-inch-macbook-pro-m5-review-new-soul-in-an-old-body-2000677593', 'p', [['performance', 'p', 'Better graphics, and solid speed for the price.'], ['build', 'm', 'Sturdy, but overdue a redesign.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/technology/laptops/m5-apple-macbook-pro-review', 'p', [['build', 'p', 'Beautifully solid.'], ['performance', 'p', 'Great all round.'], ['battery', 'p', 'Great battery life.'], ['value', 'm', 'Same price as the M4 in the UK, but extras cost a lot.']]],
    ['RTINGS', 'https://www.rtings.com/laptop/reviews/apple/macbook-pro-14-m5-2025', 'p', [['battery', 'p', 'Well over a full day of normal work.'], ['build', 'p', 'Exceptionally solid.']]],
  ],
  'dell-xps-14-2026': [
    ['Engadget', 'https://engadget.com/computing/laptops/dell-xps-14-2026-review-a-beautiful-laptop-that-excels-at-almost-everything-except-typing-130000656.html', 'm', [['build', 'n', 'The keyboard has baffling problems.'], ['battery', 'n', 'Battery life is mediocre.'], ['screen', 'p', 'The OLED screen is lovely.'], ['portable', 'p', 'Light and beautiful.'], ['performance', 'p', 'The chips are powerful.']]],
    ['Tom’s Guide', 'https://tomsguide.com/computing/laptops/dell-xps-14-2026-review', 'p', [['battery', 'p', 'Extraordinarily long battery life.'], ['screen', 'p', 'The OLED option is gorgeous.'], ['performance', 'p', 'Strong performance.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/dell-xps-14-2026-review/', 'p', [['battery', 'p', 'It ran for over 11 hours in testing.'], ['screen', 'm', 'Brilliant, but it reflects in bright rooms.'], ['build', 'p', 'Premium, with a comfortable keyboard.'], ['performance', 'p', 'Great performance.']]],
    ['Digit', 'https://www.digit.in/reviews/laptops/dell-xps-14-review-bold-and-beautiful-but-at-a-cost.html', 'p', [['build', 'p', 'Excellent build quality.'], ['performance', 'p', 'Strong performance.'], ['sound', 'p', 'Great speakers.'], ['value', 'n', 'Too expensive.']]],
    ['PCWorld', 'https://www.pcworld.com/article/3067275/dell-xps-14-review.html', 'p', [['screen', 'p', 'A beautiful 120Hz touchscreen.'], ['sound', 'p', 'Exceptional speakers.'], ['performance', 'p', 'Solid performance.'], ['portable', 'n', 'A little heavy for its size.'], ['build', 'm', 'Luxurious, but the keyboard could be better.']]],
    ['Gizmodo', 'https://gizmodo.com/dell-xps-14-2026-review-congratulations-you-almost-made-a-macbook-2000721760', 'm', [['screen', 'p', 'A bright OLED screen.'], ['sound', 'p', 'Great sound for its size.'], ['battery', 'p', 'Good battery life.'], ['build', 'n', 'An awkward keyboard, and memory you can’t upgrade.'], ['value', 'n', 'The price sits close to more powerful laptops.']]],
    ['Business Today', 'https://www.businesstoday.in/technology/reviews/story/dell-xps-14-2026-review-impressive-performance-in-a-premium-package-553962-2026-09-08', 'p', [['battery', 'p', 'A full workday, comfortably.'], ['performance', 'p', 'Impressive performance.'], ['screen', 'm', 'Bright outdoors, but reflections get in the way.']]],
  ],
  'apple-watch-series-11': [
    ['Macworld', 'https://www.macworld.com/article/2945537/apple-watch-series-11-review-2.html', 'p', [['battery', 'p', 'Superb battery life and fast charging.'], ['comfort', 'p', 'It looks and feels great.'], ['value', 'n', 'Overpriced next to the SE 3.']]],
    ['Engadget', 'https://www.engadget.com/wearables/apple-watch-series-11-review-a-reliable-wearable-for-when-it-matters-most-120016945.html', 'p', [['battery', 'p', 'It outlasts the last model.'], ['comfort', 'p', 'Thin and light.'], ['value', 'n', 'Most people would do better with the SE 3.']]],
    ['Wareable', 'https://www.wareable.com/apple/apple-watch-series-11-review', 'p', [['battery', 'm', 'Still not a watch for several days.'], ['screen', 'p', 'The glass resists scratches better.'], ['software', 'p', 'The software is polished.']]],
    ['Business Today', 'https://www.businesstoday.in/technology/reviews/story/apple-watch-series-11-review-coming-down-from-the-ultra-and-not-missing-much-511464-2026-01-19', 'p', [['comfort', 'p', 'The Apple Watch most people will be happiest wearing every day.']]],
    ['Digital Trends', 'https://www.digitaltrends.com/wearables/apple-watch-series-11-review/', 'p', [['screen', 'p', 'A lovely screen that is now sturdier.'], ['battery', 'p', 'The longer battery life is welcome.'], ['software', 'm', 'Health alerts are a step forward, but sleep scores are shaky.']]],
    ['Tech Advisor', 'https://www.techadvisor.com/article/2939553/apple-watch-series-11-review.html', 'p', [['battery', 'p', 'The best battery of any standard Apple Watch.'], ['build', 'p', 'Durable.'], ['software', 'm', 'Better health tracking, but little advice on sleep.']]],
  ],
  'apple-watch-se-3': [
    ['TechRadar', 'https://www.techradar.com/health-fitness/smartwatches/apple-watch-se-3-review', 'p', [['screen', 'p', 'The screen now stays on.'], ['battery', 'p', 'Solid battery life.'], ['build', 'm', 'An older design.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/beauty-wellness/wearables/apple-watch-se-3-review', 'p', [['value', 'p', 'Nearly a Series 11, at a great price.'], ['battery', 'n', 'Battery life is poor.']]],
    ['Wareable', 'https://www.wareable.com/apple/apple-watch-se-3-review', 'p', [['value', 'p', 'Superb value.'], ['battery', 'm', 'One day per charge.'], ['screen', 'm', 'Wide borders make it look dated.']]],
    ['Macworld', 'https://www.macworld.com/article/2935472/apple-watch-se-3-review.html', 'p', [['comfort', 'p', 'Comfortable enough to forget.'], ['screen', 'p', 'An always-on screen at last.'], ['battery', 'p', 'Excellent battery life.'], ['value', 'p', 'A great price.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/wellness/smartwatches/apple-watch-se-3-review', 'p', [['value', 'p', 'The best smartwatch value around.'], ['build', 'm', 'The design is outdated.']]],
    ['Cult of Mac', 'https://www.cultofmac.com/?p=912364', 'p', [['value', 'p', 'It can save you money over the Series 11.'], ['screen', 'p', 'The always-on screen makes the difference.'], ['software', 'p', 'It has most of the pricier watches’ features.']]],
  ],
  'ipad-air-11-m4': [
    ['Business Today', 'https://www.businesstoday.in/technology/reviews/story/ipad-air-m4-review-powerful-polished-and-surprisingly-sensible-533648-2026-05-28', 'p', [['performance', 'p', 'Close to an iPad Pro.'], ['value', 'p', 'It does that without the Pro price.'], ['battery', 'm', 'It could charge faster.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/apple-ipad-air-m4-review/', 'p', [['performance', 'p', 'Smooth.'], ['battery', 'p', 'Solid battery life.'], ['software', 'p', 'The apps are the reason to buy it.'], ['screen', 'n', 'Still a 60Hz LCD.']]],
    ['Engadget', 'https://www.engadget.com/mobile/tablets/ipad-air-m4-review-apples-best-overall-tablet-with-a-few-caveats-130000100.html', 'p', [['performance', 'p', 'Extremely powerful.'], ['software', 'p', 'Multitasking is much better.'], ['screen', 'n', 'It is time for a better screen.'], ['value', 'm', 'Accessories push the price up quickly.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/computing/ipads/apple-ipad-air-m4-review-small-tweaks-to-the-gold-standard', 'p', [['performance', 'p', 'Faster, without using more power.'], ['screen', 'p', 'An excellent screen.'], ['battery', 'm', 'Battery life hasn’t moved.'], ['value', 'm', 'Same US price as before, but the keyboard is dear.']]],
    ['TechRadar', 'https://www.techradar.com/tablets/ipad/embargoed-i-tested-the-ipad-air-with-m4-and-apple-just-stretched-the-value-of-the-air-even-further', 'p', [['performance', 'p', 'Excellent performance.'], ['screen', 'm', 'Vibrant and sharp, but not as smooth as the Pro.'], ['value', 'p', 'Better value than before.']]],
    ['Tech Advisor', 'https://www.techadvisor.com/article/3082064/apple-ipad-air-m4-review.html', 'm', [['performance', 'p', 'More memory lets it do heavier work.'], ['screen', 'n', 'The 60Hz screen is a clear weakness at this price.'], ['battery', 'n', 'Slow charging, and no charger in the box.']]],
  ],
  'oneplus-pad-3': [
    ['Tom’s Guide', 'https://www.tomsguide.com/computing/android-tablets/oneplus-pad-3', 'p', [['value', 'p', 'Amazing value.'], ['performance', 'p', 'A strong chip.'], ['screen', 'p', 'Big, bright and colourful.'], ['battery', 'p', 'It lasts long.']]],
    ['Stuff', 'https://www.stuff.tv/review/oneplus-pad-3-review/', 'p', [['performance', 'p', 'As fast as the best.'], ['screen', 'p', 'Great for creative work.'], ['battery', 'p', 'Long lasting and quick to charge.'], ['software', 'n', 'Only three years of new Android versions.'], ['value', 'm', 'Sensibly priced until you add the keyboard and pen.']]],
    ['91mobiles', 'https://www.91mobiles.com/reviews/oneplus-pad-3-review/', 'p', [['performance', 'p', 'Smooth throughout.'], ['screen', 'p', 'Immersive.'], ['sound', 'p', 'The sound matches the screen.'], ['battery', 'p', 'Good life, full in about an hour and a half.']]],
    ['IBTimes India', 'https://www.ibtimes.co.in/oneplus-pad-3-review-too-good-pass-885281', 'p', [['performance', 'p', 'Never stutters.'], ['screen', 'p', 'A great screen.'], ['portable', 'n', 'At 675g it’s too heavy to hold for long.']]],
    ['Android Central', 'https://www.androidcentral.com/tablets/oneplus-pad-3-review', 'p', [['value', 'p', 'Incredible performance for the price.'], ['portable', 'p', 'Thin and light, even with its keyboard.']]],
    ['TechRadar', 'https://www.techradar.com/tablets/oneplus-pad-3-review', 'p', [['screen', 'p', 'Great for work and films.'], ['software', 'm', 'Some Android apps still don’t suit a tablet.'], ['value', 'm', 'Accessories make it pricey.']]],
  ],
  'sony-wh1000xm6': [
    ['TechRadar', 'https://www.techradar.com/audio/wireless-headphones/sony-wh-1000xm6-review', 'p', [['anc', 'p', 'Among the very best at blocking noise.'], ['sound', 'p', 'Excellent sound.'], ['comfort', 'p', 'Very light and comfortable.'], ['portable', 'p', 'They fold again.'], ['value', 'n', 'They cost more than the last pair.']]],
    ['Engadget', 'https://engadget.com/audio/headphones/sony-wh-1000xm6-review-the-best-headphones-just-keep-on-getting-better-160058170.html', 'p', [['comfort', 'p', 'Supremely comfortable.'], ['calls', 'n', 'Call quality drops in loud places.'], ['value', 'n', 'The price has gone up again.']]],
    ['What Hi-Fi?', 'https://www.whathifi.com/headphones/sony-wh-1000xm6', 'p', [['sound', 'p', 'Detailed, lively and spacious.'], ['anc', 'p', 'Superb noise cancelling.'], ['calls', 'p', 'Calls are the best in the class.'], ['comfort', 'p', 'Great comfort.'], ['portable', 'm', 'The case is still rather large.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/audio/over-ear-headphones/sony-wh-1000xm6-review', 'p', [['comfort', 'p', 'Incredibly comfortable.'], ['battery', 'p', 'Close to 30 hours every time.'], ['sound', 'm', 'Voices are very clear, but the sound isn’t wide.']]],
    ['Expert Reviews', 'https://www.expertreviews.co.uk/technology/headphones-audio/sony-wh-1000xm6-review', 'p', [['anc', 'p', 'Effective and clever noise cancelling.'], ['sound', 'p', 'Fantastic sound.'], ['comfort', 'p', 'Light and comfortable.'], ['calls', 'n', 'Calls struggle when it’s loud around you.']]],
    ['Gizmodo', 'https://gizmodo.com/sony-wh-1000xm6-review-a-damn-near-perfect-pair-of-anc-headphones-2000603120', 'p', [['sound', 'p', 'Excellent sound.'], ['calls', 'p', 'Excellent call quality too.'], ['anc', 'p', 'Powerful noise cancelling.'], ['battery', 'm', 'Battery life could be longer.'], ['value', 'n', 'Pricey.']]],
    ['Laptop Mag', 'https://www.laptopmag.com/headphones/noise-cancelling-headphones/sony-wh-1000xm6-review', 'p', [['sound', 'p', 'Full and rich.'], ['battery', 'p', 'Long battery life.'], ['comfort', 'm', 'Soft cushions, but they do squeeze.'], ['value', 'n', 'Expensive.']]],
  ],
  'airpods-pro-3': [
    ['TechRadar', 'https://www.techradar.com/audio/earbuds-airpods/apple-airpods-pro-3-review', 'p', [['comfort', 'p', 'Far more comfortable and secure.'], ['battery', 'n', 'Stamina is doubtful with everything switched on.']]],
    ['T3', 'https://www.t3.com/tech/earbuds/apple-airpods-pro-3-review', 'p', [['sound', 'p', 'They sound fantastic.'], ['battery', 'p', 'They last longer.'], ['comfort', 'n', 'They fit worse than the Pro 2.'], ['anc', 'n', 'Noise cancelling felt weaker in real use.']]],
    ['Android Central', 'https://www.androidcentral.com/accessories/earbuds/airpods-pro-3-review', 'm', [['anc', 'p', 'The best noise cancelling in earbuds, if they fit you.'], ['sound', 'p', 'Better sound.'], ['comfort', 'm', 'Fit still depends on your ears.'], ['battery', 'm', 'Longer per charge, but four hours less with the case.']]],
    ['Tom’s Guide', 'https://www.tomsguide.com/audio/airpods/airpods-pro-3-review', 'p', [['anc', 'p', 'Stronger noise cancelling.'], ['battery', 'p', 'Eight hours per charge.'], ['calls', 'p', 'Better microphones on calls.']]],
    ['What Hi-Fi?', 'https://www.whathifi.com/headphones/apple-airpods-pro-3', 'p', [['sound', 'p', 'Spacious, powerful sound.'], ['anc', 'p', 'Improved noise cancelling.'], ['comfort', 'm', 'Its testers disagreed on the fit.'], ['battery', 'm', 'Battery life could be better.']]],
    ['Smartprix', 'https://www.smartprix.com/bytes/airpods-pro-3-review-comparison/', 'p', [['anc', 'p', 'Excellent noise cancelling.'], ['battery', 'p', 'Good life on one charge.'], ['sound', 'm', 'Sound depends on getting a good seal.'], ['value', 'm', 'Expensive if you don’t use an iPhone.']]],
  ],
};

export const PUBLISHED_REVIEWS: Review[] = Object.entries(ROWS).flatMap(([productId, rows]) =>
  rows.map(([publication, url, overall, takes], i) => ({
    id: `pub-${productId}-${i + 1}`,
    productId,
    productVariant: '',
    author: publication,
    source: 'Publication' as const,
    publication,
    url,
    takes: takes.map(([topic, mark, text]): Take => ({ topic, sentiment: MARK[mark], text })),
    rating: 0, // publications score on different scales, so VOX doesn't convert them
    date: '',
    sentiment: MARK[overall],
    attributes: [],
    title: publication,
    originalText: takes.map(t => t[2]).join(' '),
    helpfulCount: 0,
    verifiedPurchase: false,
  }))
);

type Spec = Product['specsSummary'];
const make = (
  id: string, name: string, brand: string, category: string, releaseYear: number, price: string, priceNote: string,
  officialUrl: string, variants: string[], specs: Partial<Spec>
): Product => {
  const none = { title: '', points: [], supportingReviewIds: [] };
  return {
    id, name, brand, category, releaseYear, variants, defaultVariant: variants[0], priceMSRP: price, priceNote, officialUrl,
    imageUrl: '', retailerName: '',
    specsSummary: { battery: '', weight: '', ...specs },
    sampleRating: 0, sampleReviewCount: 0, dateRange: { start: '', end: '' }, quickVerdict: '',
    aiSummary: { appreciatedFeatures: none, commonComplaints: none, mixedOpinions: none, importantCaveats: none },
    trustIndicators: { sourceCoverageScore: 0, duplicatePatternFlag: false, duplicatePatternNote: '', variantCompletenessScore: 0, variantNote: '', recencyConfidence: 'High', recencyNote: '' },
  };
};
const LAUNCH = 'India launch price';

export const PUBLISHED_PRODUCTS: Product[] = [
  make('iphone-18-pro', 'Apple iPhone 18 Pro', 'Apple', 'Smartphones', 2026, '₹1,64,900', LAUNCH, 'https://www.apple.com/in/iphone/', ['256GB', '512GB', '1TB', '2TB'], { display: '6.3" OLED', chipset: 'Apple A20 Pro (2nm)' }),
  make('iphone-duo', 'Apple iPhone Duo', 'Apple', 'Smartphones', 2026, '₹2,99,900', LAUNCH, 'https://www.apple.com/in/iphone/', ['256GB', '512GB', '1TB', '2TB'], { display: 'Folds: 7.6" inside, 5.4" outside', chipset: 'Apple A20 Pro (2nm)', diveRating: 'IP68' }),
  make('iphone-17', 'Apple iPhone 17', 'Apple', 'Smartphones', 2025, '₹82,900', LAUNCH, 'https://www.apple.com/in/iphone/', ['256GB', '512GB'], { display: '6.3" OLED, 120Hz', chipset: 'Apple A19', battery: '3,692 mAh, 40W charging', camera: '48MP main, 48MP ultra-wide, 18MP front', diveRating: 'IP68' }),
  make('galaxy-s26-ultra', 'Samsung Galaxy S26 Ultra', 'Samsung', 'Smartphones', 2026, '₹1,39,999', LAUNCH, 'https://www.samsung.com/in/smartphones/', ['256GB', '512GB', '1TB'], { display: '6.9" AMOLED with privacy display', chipset: 'Snapdragon 8 Elite Gen 5', battery: '60W charging', camera: '200MP main, 50MP 5x zoom, 10MP 3x zoom, 50MP ultra-wide' }),
  make('pixel-10a', 'Google Pixel 10a', 'Google', 'Smartphones', 2026, '₹49,999', LAUNCH, 'https://store.google.com/in/', ['256GB'], { display: '6.3" OLED, 120Hz', chipset: 'Google Tensor G4', diveRating: 'IP68' }),
  make('oneplus-nord-6', 'OnePlus Nord 6', 'OnePlus', 'Smartphones', 2026, '₹38,999', LAUNCH, 'https://www.oneplus.in/', ['256GB'], { display: 'AMOLED, 165Hz', chipset: 'Snapdragon 8s Gen 4', battery: '9,000 mAh, 80W charging', camera: '50MP main, ultra-wide, 32MP front', weight: '217g', diveRating: 'IP68, IP69K' }),
  make('oneplus-15r', 'OnePlus 15R', 'OnePlus', 'Smartphones', 2025, '₹47,999', LAUNCH, 'https://www.oneplus.in/', ['256GB', '512GB'], { display: 'AMOLED, 165Hz', battery: '7,400 mAh, 80W charging', camera: '50MP main, 8MP ultra-wide, 32MP front', diveRating: 'IP68, IP69K' }),
  make('poco-x8-pro-max', 'POCO X8 Pro Max', 'POCO', 'Smartphones', 2026, '₹42,999', LAUNCH, 'https://www.po.co/in/', ['256GB', '512GB'], { display: '6.83" AMOLED, 120Hz', chipset: 'MediaTek Dimensity 9500s', battery: '8,500 mAh, 100W charging', camera: '50MP main, 8MP ultra-wide, 20MP front' }),
  make('nothing-phone-4a-pro', 'Nothing Phone (4a) Pro', 'Nothing', 'Smartphones', 2026, '₹39,999', LAUNCH, 'https://in.nothing.tech/', ['8GB + 128GB', '8GB + 256GB', '12GB + 256GB'], { display: '6.83" AMOLED, 144Hz', chipset: 'Snapdragon 7 Gen 4', battery: '5,400 mAh, 50W charging', camera: '50MP main, 50MP 3.5x zoom, 8MP ultra-wide, 32MP front' }),
  make('macbook-neo', 'Apple MacBook Neo', 'Apple', 'Laptops', 2026, '₹69,900', LAUNCH, 'https://www.apple.com/in/mac/', ['256GB', '512GB'], { display: '13" IPS, 500 nits', chipset: 'Apple A18 Pro', memory: '8GB' }),
  make('macbook-air-13-m5', 'Apple MacBook Air 13 (M5)', 'Apple', 'Laptops', 2026, '₹1,19,900', LAUNCH, 'https://www.apple.com/in/mac/', ['512GB'], { display: '13.6" IPS, 500 nits', chipset: 'Apple M5', battery: 'Up to 18 hours, says Apple', memory: '16GB', connectivity: 'Wi-Fi 7, Bluetooth 6' }),
  make('macbook-pro-14-m5', 'Apple MacBook Pro 14 (M5)', 'Apple', 'Laptops', 2025, '₹1,69,900', LAUNCH, 'https://www.apple.com/in/mac/', ['512GB', '1TB'], { display: '14.2" mini-LED, 120Hz', chipset: 'Apple M5', battery: '72.4 Wh', weight: '1.55 kg', memory: '16GB' }),
  make('dell-xps-14-2026', 'Dell XPS 14 (2026)', 'Dell', 'Laptops', 2026, '₹2,05,990', 'Starting price in India', 'https://www.dell.com/en-in', ['IPS screen', 'OLED touchscreen'], { display: '14", or 14" 2.8K OLED touch, 120Hz', chipset: 'Intel Core Ultra Series 3', battery: '70 Wh', weight: '1.36 kg', connectivity: 'Wi-Fi 7, Bluetooth 6' }),
  make('apple-watch-series-11', 'Apple Watch Series 11', 'Apple', 'Wearables', 2025, '₹46,900', LAUNCH, 'https://www.apple.com/in/watch/', ['42mm', '46mm'], { chipset: 'Apple S10', battery: '24 hours', sensors: 'Heart rate, ECG, blood oxygen, temperature' }),
  make('apple-watch-se-3', 'Apple Watch SE 3', 'Apple', 'Wearables', 2025, '₹25,900', LAUNCH, 'https://www.apple.com/in/watch/', ['40mm', '44mm'], { display: 'Always on', chipset: 'Apple S10', battery: '18 hours', sensors: 'Heart rate, temperature', diveRating: '50 m' }),
  make('ipad-air-11-m4', 'Apple iPad Air 11 (M4)', 'Apple', 'Tablets', 2026, '₹64,900', LAUNCH, 'https://www.apple.com/in/ipad/', ['128GB', '256GB', '512GB', '1TB'], { display: '11" LCD, 60Hz', chipset: 'Apple M4', camera: '12MP back, 12MP front', memory: '12GB' }),
  make('oneplus-pad-3', 'OnePlus Pad 3', 'OnePlus', 'Tablets', 2025, '₹47,999', LAUNCH, 'https://www.oneplus.in/', ['256GB', '512GB'], { display: '13.2" LCD, 144Hz', chipset: 'Snapdragon 8 Elite', battery: '12,140 mAh, 80W charging', weight: '675g' }),
  make('sony-wh1000xm6', 'Sony WH-1000XM6', 'Sony', 'Headphones', 2025, '₹39,790', 'Seen in India, June 2026', 'https://www.sony.co.in/', ['Black'], { anc: 'QN3 processor, 12 microphones', battery: '30 hours with noise cancelling' }),
  make('airpods-pro-3', 'Apple AirPods Pro 3', 'Apple', 'Headphones', 2025, '₹25,900', LAUNCH, 'https://www.apple.com/in/airpods/', ['One version'], { battery: '8 hours with noise cancelling', diveRating: 'IP57', sensors: 'Heart rate' }),
];
