// Everything you may want to edit lives here.
export const me = {
  name: 'Sayed Siddiqui',
  email: 'sayedsiddiqui91@gmail.com',
  studioEmail: 'hello@breakthedefault.com',
  cv: './Sayed-Siddiqui-CV.pdf', // the file is in public/
  whatsapp: '8801748770090', // <- your number with country code, digits only, e.g. 8801XXXXXXXXX. The link appears once this is filled.
};
// n: how many screens are stacked in public/work/<id>.webp
export const works = [
  { id:'revlon', name:'Revlon', kind:'Menswear house, Chattogram', n:3, line:'A luggage tag flies the originals home.', more:['A family business since 1978, selling original international brands.','The page is a journey: London, Milan, Paris, New York, then Chattogram.'], url:'https://revlon.vercel.app' },
  { id:'oven', name:'OvenKhata', kind:'Bakery software', n:2, line:'A whole bakery, run from one Bangla notebook.', more:['Daily production sheet, night count, cash close, dues ledger and monthly profit.','Works offline first, in Bangla and English.','Owner, cashier and baker each get their own login.'], url:'https://ovenkhata.ovenkhata.workers.dev' },
  { id:'crystal', name:'Crystal Cup', kind:'Dessert bar', n:3, line:'Scrolling fills the glass, layer by layer.', more:['Menus for each branch, cart, checkout and live order tracking, in English and Bangla.','A full counter system behind it: billing, kitchen tickets, cash close and reports.','The counter keeps selling when the internet drops.'], url:'https://crystal-cup.vercel.app' },
  { id:'gigo', name:'Gigo Gadgets', kind:'Gadget store', n:2, line:'From Facebook comments to a real shop.', more:['Live search, colour options with real stock, cash on delivery and order tracking.','An admin panel for orders, stock, coupons and categories.'] },
  { id:'pharmacy', name:'Pharmacy ERP', kind:'Counter and stock system', n:3, line:'Point the camera at a medicine box. It knows what it is.', more:['Reads the label on the device itself. No picture leaves the shop.','Batches, expiry dates, dues, profit and staff logins.','Many pharmacies share one system. Each sees only its own books.'], url:'https://pharmacy-erp-opal.vercel.app' },
  { id:'ishelle', name:'Ishelle', kind:'Clothing label', n:3, line:'Handpicked in Thailand. Ordered with one message.', more:['No checkout: every order opens a chat on Instagram, Messenger or WhatsApp.','The owner runs the shop from a phone: photos, sizes, prices and sold-out pieces.'], url:'https://ishelle.hellobreakthedefault.workers.dev' },
  { id:'zohan', name:'Abdullah Al Abrar', kind:'Architect’s portfolio', n:3, line:'Your scroll moves the camera around him.', more:['His name stands behind him: every film frame is cut out of its studio backdrop.','Then the work rises over the stage like a curtain.'], url:'https://zohan-portfolio-vert.vercel.app' },
  { id:'aperture', name:'Aperture Visuals', kind:'Architecture studio', n:3, line:'Buildings you can visit before they exist.', more:['A cinematic site for a 3D visualization studio in Dhaka.','Film hero, project galleries and client enquiries.'], url:'https://site-g13-83da.vercel.app' },
  { id:'aucto', name:'AUCTO', kind:'Sportswear store', n:3, line:'Every product hangs on one rail that swings as you scroll.', more:['Scroll faster and the clothes swing harder.','Pick a colour and the model changes into it.','Search, filters and sharable searches.'] },
  { id:'fitted', name:'Fitted', kind:'CV builder', n:3, line:'Free CVs, tailored to the job. Never invented.', more:['Build, import or edit a CV, then match it to any job post.','Works without an account. CVs stay in your browser.','It improves your words. It refuses to make up experience.'], url:'https://fitted-cv.vercel.app' },
  { id:'smac', name:'SMAC Advisory', kind:'Advisory firm', n:3, line:'Tax advice, without the grey suit.', more:['A redesign for a chartered accountancy group in Bangladesh.','Built from the hexagon in their own logo.'] },
  { id:'game', name:'Know Your Finger Power', kind:'A 3D game', n:2, line:'Your fingers make the waves. The waves sink the boats.', more:['Set on the river at Sadarghat, entirely in Bangla.','Runs from a single file, even offline.'], links:[['Play it','./game/index.html']] },
  { id:'souvlaki', name:'Souvlaki GR', kind:'Restaurant team app', n:2, line:'A kitchen crew in one pocket.', more:['Jobs, shifts, prep checklists, announcements and events.','Installs on a phone like a normal app.'] },
  { id:'gradebook', name:'GradeBook', kind:'School results engine', n:1, line:'It shows its working, like a good student.', more:['Works out every grade and explains each decision, rule by rule.','Finds the cases a teacher should check by hand.'] },
  { id:'quote', name:'Small Tools', kind:'Made for myself', n:1, line:'Little things I made because I needed them.', more:['Quote Studio: branded quotes and invoices in minutes.','Mess Meal Manager: meals, bazar costs and who owes whom.','Invoice reader: pulls data from supplier invoices and never guesses a number.'], url:'https://quote-maker-eta.vercel.app', links:[['Mess Meal Manager','https://meal-system-ashy.vercel.app']] },
  { id:'btd', name:'Break the Default', kind:'My studio', n:3, line:'The studio behind the work.', more:['Websites, online stores and custom software.'], url:'https://break-the-default.vercel.app' },
];

// The day job, newest first, all from the CV. from/to are months (1-12) and turn the hands of the dial.
// to:'now' follows the calendar. No months: the ring closes. year: when it began, shown in the small window. project: id of a work above, and what the two share.
export const career = [
  { role:'Accounts Executive', where:'SMAC Advisory', when:'January 2026 to now', year:'2026', from:1, to:'now', line:'I handle financial operations for an agribusiness client in Australia and the USA: invoices, reconciliations, month-end reports and audit files.', project:'quote', built:'An invoice reader that never guesses a number' },
  { role:'Client and Vendor Management Associate', where:'Wilbur, USA clients', when:'August to December 2025', year:'2025', from:8, to:12, line:'Mortgage files used to take 4 to 5 days. Better coordination brought that down to about 2. I also helped close 3 property deals.', project:'souvlaki', built:'Souvlaki GR, where a whole crew sees its jobs and shifts' },
  { role:'Audit intern', where:'KPMG in Bangladesh', when:'July to September 2025', year:'2025', from:7, to:9, line:'Vouching, working papers, financial statements and internal controls, in the field with audit teams.', project:'gradebook', built:'GradeBook, which explains every result rule by rule' },
  { role:'Founder', where:'No Signature, online clothing', when:'2020 to 2022', year:'2020', line:'My own shop, from sourcing and supplier deals to pricing and finding customers.', project:'aucto', built:'AUCTO, a store where the clothes hang on a moving rail' },
  { role:'BBA in Finance', where:'North South University, Dhaka', when:'2019 to 2025', year:'2019', line:'ACCA part-qualified, with 3 of 13 papers done. I also built optimised share portfolios with the Black-Litterman model.', project:'oven', built:'OvenKhata, with cash close, dues and monthly profit' },
];
export const skills = [
  ['Finance', ['Accounts payable','Reconciliation','Month-end reporting','Audit support','Financial analysis']],
  ['Tools', ['Excel, PowerPoint and Word','Dashboards','Famous ERP','Jira','Arrive loan platform']],
  ['AI and automation', ['Claude and ChatGPT','Higgsfield AI','Google DeepMind','Grok bot automation','Prompt engineering']],
  ['With people', ['Stakeholder coordination','Process improvement','Project tracking','English, fluent','Bangla, native']],
];
