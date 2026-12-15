/* Words and facts shared across pages. Contact details are shown as text only: no tel: or
   mailto: links, so nothing on the site opens the phone or email app. */

export const PHONE = "0113 460 1048";
export const EMAIL = "info@thecamperco.uk";
export const BRAND = "The Camper Co";

export const NAV = [
  { href: "/campers", label: "The fleet" },
  { href: "/#how", label: "How hire works" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQs" },
  { href: "/contact", label: "Contact" },
] as const;

export const HOW_STEPS = [
  { when: "Today", title: "Send a request", text: "Choose your dates and a van. Booking online is a request, so there's nothing to pay yet." },
  { when: "Within a working day", title: "We confirm", text: "One of the team calls or emails to check the details. Then you can pay the hire online, all at once or in parts." },
  { when: "Before you travel", title: "Send your documents", text: "Upload photo ID and proof of address dated within the last three months." },
  { when: "Collection day, from 3pm", title: "Pick up in Leeds", text: "Bring your licence and a card for the deposit. The handover takes about half an hour." },
  { when: "Last day, by 11am", title: "Bring it back", text: "Same fuel as it left with. We check the van over and return your deposit." },
];

export const REVIEWS = [
  { quote: "The three of us had an incredible trip to Germany in the four-berth campervan. It was just the right size, and Katrina was extremely helpful.", name: "Ryan G.", van: "four-berth campervan" },
  { quote: "My wife and I had a delightful journey in a two-berth campervan. It was cosy, well equipped and easy to drive.", name: "Margaret & Harold", van: "two-berth campervan" },
  { quote: "Hired a motorhome for a week in West Yorkshire. The van had everything we needed for a family getaway.", name: "Sophie M.", van: "family motorhome" },
];

export type Faq = { q: string; a: string };

export const FAQ_GROUPS: { id: string; title: string; intro: string; items: Faq[] }[] = [
  {
    id: "booking",
    title: "Booking",
    intro: "Dates, deposits, drivers and everything before you set off.",
    items: [
      { q: "Where do I collect the camper?", a: "All our campers are collected from our depot in Leeds, about a seven-minute drive from Leeds train station. We'll send you the exact address and directions once your booking is confirmed." },
      { q: "What is the age limit for hire?", a: "For insurance purposes, drivers must be aged between 21 and 79 and have held a full driving licence for at least two years." },
      { q: "Is there a mileage allowance?", a: "No. Every hire comes with unlimited mileage, so you can explore Yorkshire, the Lakes or the Scottish Highlands without watching the miles." },
      { q: "Is insurance included?", a: "Yes. Every camper comes with fully comprehensive insurance and breakdown cover. Only drivers named on the rental agreement are covered." },
      { q: "What is the minimum hire period?", a: "In July and August the minimum hire is seven nights. At other times of year it's three nights. The calendar on each camper page shows the dates that are free and applies the right minimum." },
      { q: "What does the price include?", a: "The vehicle, insurance, breakdown cover and a gas bottle for the hire. Diesel is not included, so you'll need to fill up as you go. There are no hidden charges." },
      { q: "What are the collection and return times?", a: "Collection is from 3pm onwards. Please return the camper by 11am unless we've agreed a different time, so we can clean and prepare it for the next hire." },
      { q: "Can we travel abroad?", a: "Yes, you can take our motorhomes abroad at no extra cost. Please tell us when booking so we can arrange the insurance documents." },
      { q: "Are pets allowed?", a: "Small pets are welcome. We ask for a £150 pet deposit, which is fully refunded when the van comes back clean and without pet damage." },
      { q: "Who can drive during my hire?", a: "Only the drivers named on the rental agreement. Additional drivers can be added for £25 per hire. Anyone not on the agreement won't be insured." },
      { q: "Can I leave my car with you?", a: "Yes. We have secure off-road parking at the depot, monitored by CCTV. We take every precaution, but cars are left at your own risk." },
      { q: "Do you deliver?", a: "Yes, we can deliver the camper to you. Delivery charges depend on the distance, so give us a ring and we'll work out a price." },
      { q: "What is the security deposit for?", a: "The deposit makes sure the camper comes back undamaged, clean and with an empty toilet cassette. It's taken on a card in the hirer's name at collection. You get it back in full if all is well, or in part if there's minor damage." },
    ],
  },
  {
    id: "the-van",
    title: "The van",
    intro: "What's on board, what to pack and what we provide.",
    items: [
      { q: "Do you provide kitchen utensils?", a: "Yes. Every camper comes with crockery, cutlery, pots, pans and the utensils you need for cooking." },
      { q: "Is bedding supplied?", a: "Bedding isn't supplied as standard, so please bring your own. If you'd rather not, we can hire you a bedding set. Just ask us in advance." },
    ],
  },
  {
    id: "on-the-road",
    title: "On the road",
    intro: "Help while you're away, and what to do if something goes wrong.",
    items: [
      { q: "What happens if something goes wrong while we're away?", a: `Call us on ${PHONE}. Every van has breakdown cover, and we'll do everything we can to get you back on the road quickly.` },
    ],
  },
];

/** The short list on the home page. */
export const HOME_FAQS: Faq[] = [
  { q: "What is the minimum hire?", a: "Three nights, or seven for pick-ups in July and August. The maximum is 28 nights." },
  { q: "Who can drive?", a: "Drivers aged 21 to 79 with a full licence held for at least two years. Only drivers named on the agreement are insured. Extra drivers are £25 per hire." },
  { q: "What's included in the price?", a: "The van, fully comprehensive insurance, breakdown cover, unlimited mileage and a gas bottle. Diesel isn't included." },
  { q: "Are pets allowed?", a: "Small pets are welcome with a £150 refundable pet deposit." },
  { q: "Can we travel abroad?", a: "Yes, at no extra cost. Tell us when you book and we'll arrange the right insurance documents." },
  { q: "Can I leave my car at the depot?", a: "Yes. There's secure CCTV parking at the depot, at your own risk." },
];

export const TERMS: { id: string; title: string; points: string[] }[] = [
  {
    id: "drivers",
    title: "Who can drive",
    points: [
      "Drivers must be aged between 21 and 79 and have held a full driving licence for at least two years.",
      "Only drivers named on the rental agreement are insured. You can add extra drivers for £25 per hire.",
      "You'll need to show your driving licence at collection, plus proof of address dated within the last three months.",
      "Drivers must not have more than six penalty points or any disqualification in the last five years without telling us first.",
    ],
  },
  {
    id: "booking",
    title: "Booking and confirmation",
    points: [
      "A booking made on this website is a request, not a confirmed contract. We'll confirm by email or phone within one working day.",
      "Nothing is paid when you send a request. The hire is confirmed once we've spoken to you and checked your details.",
      "Once your hire is confirmed, pay the hire charge by card on our secure payment page (Pay your balance), all at once or in parts of £50 or more, before pick-up. You can also pay by bank transfer or over the phone.",
      "Prices shown are per night and include the vehicle, comprehensive insurance, breakdown cover and a gas bottle. Diesel isn't included.",
      "The minimum hire is three nights, or seven nights for pick-ups in July and August. The maximum is 28 nights.",
    ],
  },
  {
    id: "deposit",
    title: "Security deposit",
    points: [
      "A refundable security deposit of £500 or £1,000 (depending on the van) is taken on a card in the hirer's name at collection.",
      "It's returned after the van is checked back in, provided it's clean, undamaged and the toilet cassette is empty.",
      "We may keep part of the deposit to cover cleaning, damage or missing items, and we'll explain any deduction in writing.",
    ],
  },
  {
    id: "collection",
    title: "Collection and return",
    points: [
      "Collection is from 3pm at our Leeds depot. Please return by 11am unless we've agreed another time in advance.",
      "Late returns can affect the next hire, so may incur an extra charge.",
      "We'll show you round the van before you leave: water, gas, electrics, heating and the toilet. Allow about half an hour.",
      "The van must come back with the same amount of fuel it left with. There's a fuel station close to the depot.",
    ],
  },
  {
    id: "on-the-road",
    title: "On the road",
    points: [
      "Every van has unlimited mileage, comprehensive insurance and breakdown cover. Only drivers on the agreement are insured.",
      "You're responsible for any parking fines, tolls, congestion charges or other penalties during your hire.",
      `If something goes wrong, call us on ${PHONE}. For breakdowns, use the number in the van's folder.`,
      "Please don't attempt repairs yourself, and don't drive a damaged van if it isn't safe.",
      "Accidents and damage must be reported to us straight away, with photos and the other party's details where possible.",
    ],
  },
  {
    id: "pets-smoking",
    title: "Pets and smoking",
    points: [
      "Small pets are welcome with a £150 refundable pet deposit, returned when the van comes back clean and without pet damage.",
      "All our vans are strictly non-smoking, including e-cigarettes. A cleaning charge applies if this is broken.",
    ],
  },
  {
    id: "changes",
    title: "Changes and cancellations",
    points: [
      "If your plans change, tell us as soon as possible and we'll do what we can to move your dates or find another van.",
      "Any cancellation charges depend on how much notice you give and whether we can re-let the dates. We'll explain clearly before you commit.",
      "If we ever have to cancel your hire, we'll offer alternative dates or a full refund of anything you've paid.",
    ],
  },
  {
    id: "abroad",
    title: "Travelling abroad",
    points: [
      "You're welcome to take our motorhomes abroad at no extra cost. Please tell us when booking so we can arrange the right insurance documents.",
      "European breakdown cover and any required travel kit may need to be added for some countries. Ask us and we'll confirm.",
    ],
  },
];

export const GOOD_TO_KNOW = (deposit: string) => [
  ["Minimum hire", "3 nights, or 7 nights for pick-ups in July and August. Up to 28 nights."],
  ["Deposit", `${deposit}, refundable after return. Paid by card in the hirer's name at collection.`],
  ["Included", "Insurance, breakdown cover and unlimited mileage. Diesel isn't included."],
  ["Collection", "From our Leeds depot from 3pm. Please return by 11am."],
  ["Drivers", "Aged 21 to 79, with a full licence held for at least two years. Extra drivers are £25 per hire."],
  ["Booking", "Booking online is a request. We confirm by email or phone, usually within one working day, then you can pay online in full or in parts."],
] as const;
