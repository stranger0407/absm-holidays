export const PACKAGE_CATEGORIES = ['Domestic', 'International'];

export const PACKAGE_STYLES = [
  'Mountain escape',
  'Nature & slow living',
  'Adventure',
  'Beach days',
  'Culture & heritage',
  'Island retreat',
  'Spiritual journeys',
  'City & discovery',
  'Family holidays',
];

export const TRAVEL_MOODS = [
  {
    id: 'water',
    label: 'By the water',
    caption: 'Backwaters, coral lagoons & golden bays',
    styles: ['Beach days', 'Island retreat'],
    image: '/images/maldives.webp',
  },
  {
    id: 'mountains',
    label: 'Up in the mountains',
    caption: 'Alpine passes, cedar valleys & misty peaks',
    styles: ['Mountain escape', 'Adventure', 'Spiritual journeys'],
    image: '/images/himachal.webp',
  },
  {
    id: 'stories',
    label: 'Somewhere full of stories',
    caption: 'Historic capitals, Silk Road domes & tea country',
    styles: ['Culture & heritage', 'Nature & slow living'],
    image: '/images/rajasthan.webp',
  },
];

export const SERVICE_ICONS = [
  'Compass',
  'Building2',
  'Plane',
  'TrainFront',
  'Ship',
  'BookOpenCheck',
  'ShieldCheck',
  'Globe2',
];

export const INITIAL_PACKAGES = [
  {
    id: 'kashmir',
    category: 'Domestic',
    destination: 'Kashmir',
    title: 'Kashmir Valleys & Lake Stays',
    days: 6,
    nights: 5,
    route: 'Srinagar → Gulmarg → Pahalgam',
    style: 'Mountain escape',
    summary:
      'Glide past Dal Lake lotus gardens, ride up into Gulmarg pine meadows, and unwind beside the Lidder River in Pahalgam.',
    image: '/images/kashmir.webp',
    featured: true,
    published: true,
    sortOrder: 1,
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Srinagar & Dal Lake Shikara',
        description:
          'Private airport pick-up in Srinagar and check-in to your houseboat or lakeside hotel. Spend a calm late afternoon gliding through floating gardens and wooden markets by private shikara.',
      },
      {
        day: 2,
        title: 'Mughal Gardens & Old City Walk',
        description:
          'Visit Shalimar Bagh, Nishat Bagh and Chashme Shahi overlooking the Zabarwan foothills, followed by a relaxed evening browsing Kashmiri handicrafts and saffron stores.',
      },
      {
        day: 3,
        title: 'Srinagar to Gulmarg Meadow Excursion',
        description:
          'Drive past willow avenues into Gulmarg. Take time on the high alpine slopes and optional Gondola phases with sweeping views across snow-lined ridges before an overnight mountain stay.',
      },
      {
        day: 4,
        title: 'Gulmarg to Pahalgam via Pampore Saffron Fields',
        description:
          'Travel south toward Pahalgam, pausing at Pampore saffron fields and Avantipura stone ruins along the Jhelum before settling beside the rushing Lidder valley.',
      },
      {
        day: 5,
        title: 'Betaab Valley, Aru Meadow & Chandanwari',
        description:
          'Explore Pahalgam’s pine-framed valleys using local union cabs as required by mountain regulations, leaving the evening unhurried by the river.',
      },
      {
        day: 6,
        title: 'Return to Srinagar Airport',
        description:
          'Enjoy an unhurried breakfast in the pines followed by private road transfer back to Srinagar Airport for your onward flight.',
      },
    ],
    inclusions: [
      '5 nights accommodation (Srinagar hotel/houseboat, Gulmarg & Pahalgam)',
      'Daily breakfast and dinner at all stays',
      'Private AC vehicle for intercity transfers and Srinagar sightseeing',
      'One-hour private shikara ride on Dal Lake',
      'Dedicated trip coordination from ABSM Holidays',
    ],
    exclusions: [
      'Airfare or railway tickets unless added on request',
      'Gulmarg Gondola tickets and union cab rides in Pahalgam/Sonamarg',
      'Lunches, pony rides, adventure sports and personal tips',
    ],
    notes:
      'Best visited March to October for green meadows and December to February for snow. Local union vehicles are mandatory inside Pahalgam and Sonamarg valleys.',
  },
  {
    id: 'kerala',
    category: 'Domestic',
    destination: 'Kerala',
    title: 'Kerala Tea Hills & Backwaters',
    days: 6,
    nights: 5,
    route: 'Kochi → Munnar → Alleppey',
    style: 'Nature & slow living',
    summary:
      "Combine Kochi's historic streets, the tea-growing hills of Munnar and a backwater stay around Alleppey.",
    image: '/images/kerala.webp',
    featured: true,
    published: true,
    sortOrder: 2,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Kochi & Fort Kochi Heritage Walk',
        description:
          'Meet your driver at Cochin Airport or Ernakulam station and settle into Fort Kochi. Stroll past the Chinese fishing nets, spice-warehouse lanes and St. Francis Church at sunset.',
      },
      {
        day: 2,
        title: 'Kochi to Munnar Through Spice & Waterfall Valleys',
        description:
          'Ascend into the Western Ghats past Cheeyappara and Valara waterfalls and spice gardens before checking into a hillside estate retreat in Munnar.',
      },
      {
        day: 3,
        title: 'Munnar Tea Gardens, Eravikulam & Echo Point',
        description:
          'Morning visit to Eravikulam National Park (seasonal) and the Tata Tea Museum, continuing past Mattupetty Dam and Kundala Lake across mist-wrapped ridges.',
      },
      {
        day: 4,
        title: 'Munnar Hills to Alleppey Backwaters',
        description:
          'Descend from the highlands toward Vembanad Lake. Board your private backwater houseboat or lakeside resort in Alleppey for a quiet afternoon drifting past coconut groves and paddy fields.',
      },
      {
        day: 5,
        title: 'Morning Canals & Coastal Unwind',
        description:
          'Wake to village canoe traffic along narrow canals, disembark after breakfast, and spend a restful final evening near Marari or back in Kochi harbour.',
      },
      {
        day: 6,
        title: 'Departure from Kochi',
        description:
          'Relaxed breakfast followed by private transfer to Cochin International Airport or railway station.',
      },
    ],
    inclusions: [
      '5 nights accommodation across Kochi, Munnar and Alleppey',
      'Daily breakfast plus all freshly cooked meals onboard an Alleppey houseboat',
      'Private AC chauffeur-driven vehicle throughout the circuit',
      'All road tolls, parking and driver allowances',
    ],
    exclusions: [
      'Flights or train fares unless arranged separately',
      'National park, museum and cultural show entry fees',
      'Lunches on hotel days and personal expenses',
    ],
    notes:
      'September to March brings crisp hill mornings and clear lagoon skies; June to August offers lush monsoon wellness stays. Eravikulam closes briefly during early-year breeding season.',
  },
  {
    id: 'leh-ladakh',
    category: 'Domestic',
    destination: 'Leh Ladakh',
    title: 'Leh Ladakh High Passes & Lakes',
    days: 7,
    nights: 6,
    route: 'Leh → Nubra Valley → Pangong',
    style: 'Adventure',
    summary:
      'Acclimatise gently in Leh before crossing Khardung La into Nubra sand dunes and sleeping beside cobalt Pangong Tso.',
    image: '/images/leh-ladakh.webp',
    featured: false,
    published: true,
    sortOrder: 3,
    itinerary: [
      {
        day: 1,
        title: 'Leh Arrival & Full Acclimatisation',
        description:
          'Airport transfer to your Leh hotel. Rest completely through the afternoon with warm fluids to adapt smoothly to the 3,500 m altitude, taking only a gentle market stroll at dusk.',
      },
      {
        day: 2,
        title: 'Sham Valley Monasteries & Magnetic Hill',
        description:
          'Visit Sangam confluence of the Indus and Zanskar rivers, Gurudwara Pathar Sahib, Alchi or Likir monastery and Hall of Fame before sunset at Shanti Stupa.',
      },
      {
        day: 3,
        title: 'Leh to Nubra Valley via Khardung La',
        description:
          'Cross high mountain passes into the Shyok valley. Arrive in Diskit for monastery views and optional double-humped Bactrian camel rides on the Hunder dunes.',
      },
      {
        day: 4,
        title: 'Turtuk Village Excursion & Return to Hunder',
        description:
          'Optional full-day drive along the Shyok River to historic Turtuk village with apricot orchards and Balti stone architecture, returning to Nubra for the night.',
      },
      {
        day: 5,
        title: 'Nubra Valley to Pangong Tso via Shyok',
        description:
          'Follow the dramatic Shyok river gorge directly to Pangong Tso, arriving in time to watch the lake shift through deep shades of sapphire and turquoise.',
      },
      {
        day: 6,
        title: 'Pangong Sunrise & Chang La Return to Leh',
        description:
          'Catch first light over the lake before climbing over Chang La pass, pausing at Thiksey Monastery on the descent back to Leh for a warm shower and dinner.',
      },
      {
        day: 7,
        title: 'Leh Airport Departure',
        description:
          'Early morning transfer to Kushok Bakula Rimpochee Airport with clear views over the Indus valley.',
      },
    ],
    inclusions: [
      '6 nights stay in Leh, Nubra Valley and Pangong lakeside cottages/camps',
      'Daily breakfast and dinner',
      'Dedicated mountain SUV (Innova/Xylo or similar) with experienced Ladakh driver',
      'Inner Line / environmental permits arranged ahead of arrival',
    ],
    exclusions: [
      'Flights into and out of Leh',
      'Monastery donations, camel rides, ATV rides and oxygen cylinder rentals',
      'Lunches and personal winter gear',
    ],
    notes:
      'Operational window runs May through early October. Day 1 full rest in Leh is vital for comfortable altitude acclimatisation; carry valid government photo ID for Ladakh permits.',
  },
  {
    id: 'himachal',
    category: 'Domestic',
    destination: 'Himachal',
    title: 'Shimla & Manali Alpine Circuit',
    days: 7,
    nights: 6,
    route: 'Shimla → Manali → Solang Valley',
    style: 'Mountain escape',
    summary:
      'Pair Shimla’s cedar ridge walks with Kullu river valleys, old Manali cafés and snowy excursions in Solang Valley.',
    image: '/images/himachal.webp',
    featured: false,
    published: true,
    sortOrder: 4,
    itinerary: [
      {
        day: 1,
        title: 'Chandigarh / Delhi to Shimla Ridge',
        description:
          'Scenic mountain drive into Shimla. Check in and stroll along Mall Road, Scandal Point and Christ Church at twilight.',
      },
      {
        day: 2,
        title: 'Kufri Highlands & Jakhu Temple',
        description:
          'Morning trip to Kufri pine ridges and Himalayan viewpoints, returning for a relaxed afternoon exploring Shimla’s colonial architecture.',
      },
      {
        day: 3,
        title: 'Shimla to Manali via Kullu Valley',
        description:
          'Travel along the Beas River valley through Pandoh Dam and Kullu shawl weaving cooperatives before arriving among Manali’s deodar forests.',
      },
      {
        day: 4,
        title: 'Old Manali, Hadimba Temple & Vashisht',
        description:
          'Visit the timber-carved Hadimba Devi Temple, Manu Temple lanes, Tibetan Monastery and Vashisht hot-water springs.',
      },
      {
        day: 5,
        title: 'Solang Valley & Atal Tunnel Excursion',
        description:
          'Head up to Solang Valley for mountain cable cars or winter snow play, continuing through Atal Tunnel toward Sissu waterfall weather permitting.',
      },
      {
        day: 6,
        title: 'Naggar Castle & Quiet Orchard Afternoon',
        description:
          'Take a slow drive to heritage Naggar Castle and the Roerich Art Gallery overlooking the Kullu hills, leaving the evening free.',
      },
      {
        day: 7,
        title: 'Manali to Chandigarh Departure',
        description:
          'Morning mountain descent back to Chandigarh Airport or railway station (or Volvo coach drop-off if preferred).',
      },
    ],
    inclusions: [
      '6 nights stay across Shimla and Manali',
      'Daily breakfast and dinner',
      'Private vehicle for transfers and sightseeing from Chandigarh/Delhi',
      'Driver allowances, tolls and state taxes',
    ],
    exclusions: [
      'Flights, trains or Volvo tickets unless requested',
      'Rohtang Pass permit/vehicle surcharge when open seasonally',
      'Ropeway, paragliding, ski gear and monument tickets',
    ],
    notes:
      'Ideal year-round: March–June for pleasant hills, October–November for crisp valley skies, and December–February for snow in Kufri and Solang.',
  },
  {
    id: 'goa',
    category: 'Domestic',
    destination: 'Goa',
    title: 'North & South Goa Coastal Escape',
    days: 4,
    nights: 3,
    route: 'North Goa → Panjim → South Goa',
    style: 'Beach days',
    summary:
      'Balance lively northern forts and Latin Quarter streets in Panjim with unhurried coconut-lined beaches in South Goa.',
    image: '/images/goa.webp',
    featured: true,
    published: true,
    sortOrder: 5,
    itinerary: [
      {
        day: 1,
        title: 'Arrival & North Goa Sunset Fort',
        description:
          'Private transfer from Dabolim or Mopa airport to your coastal resort. Unwind by the pool or catch golden hour from Chapora or Aguada Fort.',
      },
      {
        day: 2,
        title: 'North Goa Bays & Seafront Dining',
        description:
          'Spend the morning across Vagator, Anjuna or Sinquerim coves with flexible time for water sports or beach cafés.',
      },
      {
        day: 3,
        title: 'Fontainhas Latin Quarter & South Goa Shores',
        description:
          'Morning walk through Panjim’s pastel-painted Fontainhas lanes and Old Goa churches before relocating south to peaceful Colva, Benaulim or Palolem.',
      },
      {
        day: 4,
        title: 'Leisurely Morning & Airport Drop',
        description:
          'Quiet coastal breakfast followed by private airport or railway transfer for your journey home.',
      },
    ],
    inclusions: [
      '3 nights stay (choice of boutique beach resort or family hotel)',
      'Daily breakfast',
      'Private AC airport transfers and one full-day Panjim/North–South sightseeing car',
    ],
    exclusions: [
      'Airfare or rail tickets',
      'Water sports, river cruises and personal meals',
      'Peak festive New Year gala supplements if travelling late December',
    ],
    notes:
      'October to March brings dry sea breezes; July to September transforms Goa into a lush monsoon retreat with dramatic green headlands.',
  },
  {
    id: 'rajasthan',
    category: 'Domestic',
    destination: 'Rajasthan',
    title: 'Royal Cities of Rajasthan',
    days: 7,
    nights: 6,
    route: 'Jaipur → Jodhpur → Udaipur',
    style: 'Culture & heritage',
    summary:
      'Step inside Amber’s hilltop courtyards, the blue lanes below Mehrangarh Fort, and Udaipur’s marble lakeshore palaces.',
    image: '/images/rajasthan.webp',
    featured: true,
    published: true,
    sortOrder: 6,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Jaipur & Chokhi/Bazaar Evening',
        description:
          'Pick-up in Jaipur and check in to a heritage haveli or garden hotel. Evening stroll through Johari Bazaar and illuminated Albert Hall.',
      },
      {
        day: 2,
        title: 'Amber Fort, City Palace & Hawa Mahal',
        description:
          'Morning ascent to Amber Fort overlooking Maota Lake, followed by Jantar Mantar observatory, City Palace and the sandstone facade of Hawa Mahal.',
      },
      {
        day: 3,
        title: 'Jaipur to Jodhpur — The Blue City',
        description:
          'Drive west across Marwar plains to Jodhpur. Spend the evening wandering the spice stalls around Clock Tower market.',
      },
      {
        day: 4,
        title: 'Mehrangarh Fort & Jaswant Thada',
        description:
          'Tour imposing Mehrangarh Fort, its museum galleries and the white marble cenotaphs of Jaswant Thada with panoramic views over blue-washed roofs.',
      },
      {
        day: 5,
        title: 'Jodhpur to Udaipur via Ranakpur Jain Temple',
        description:
          'Cross the wooded Aravalli hills with an architectural stop at the 1,444-pillar marble Jain temple at Ranakpur before reaching Udaipur by evening.',
      },
      {
        day: 6,
        title: 'Udaipur City Palace & Lake Pichola Boat Ride',
        description:
          'Visit City Palace, Jagdish Temple and Saheliyon-ki-Bari gardens, ending with a late-afternoon boat cruise on Lake Pichola past Jag Mandir.',
      },
      {
        day: 7,
        title: 'Departure from Udaipur',
        description:
          'Breakfast overlooking the Aravalli hills and private drop-off at Udaipur Airport or railway station.',
      },
    ],
    inclusions: [
      '6 nights heritage or modern hotel stays in Jaipur, Jodhpur and Udaipur',
      'Daily breakfast',
      'Private AC sedan or SUV with chauffeur for the entire circuit',
      'All highway tolls, parking and state border permits',
    ],
    exclusions: [
      'Flights or rail tickets',
      'Monument entry fees, audio guides and Lake Pichola shared/private boat tickets',
      'Lunches, dinners and camera fees',
    ],
    notes:
      'October to March offers comfortable daytime sightseeing. Can easily extend by two nights to include Jaisalmer desert camps on request.',
  },
  {
    id: 'uttarakhand',
    category: 'Domestic',
    destination: 'Uttarakhand',
    title: 'Himalayan Foothills & River Valley',
    days: 6,
    nights: 5,
    route: 'Dehradun → Mussoorie → Rishikesh',
    style: 'Nature & slow living',
    summary:
      'Breathe crisp deodar air on Mussoorie’s Camel’s Back ridge before descending to quiet riverside evenings along the Ganga in Rishikesh.',
    image: '/images/uttarakhand.webp',
    featured: false,
    published: true,
    sortOrder: 7,
    itinerary: [
      {
        day: 1,
        title: 'Dehradun Arrival & Mussoorie Ridge',
        description:
          'Pick-up from Jolly Grant Airport or Dehradun station and drive up winding forest roads to Mussoorie for sunset over the Doon Valley.',
      },
      {
        day: 2,
        title: 'Landour Pines, Lal Tibba & Kempty Falls',
        description:
          'Morning walk through quiet Landour heritage lanes and Lal Tibba viewpoints, followed by afternoon falls or Company Garden.',
      },
      {
        day: 3,
        title: 'Dhanaulti Eco Park Excursion',
        description:
          'Day drive along cedar ridges to Dhanaulti’s tranquil forests and mountain picnic overlooks before returning to Mussoorie.',
      },
      {
        day: 4,
        title: 'Mussoorie to Rishikesh & Evening Ganga Aarti',
        description:
          'Descend to the foothills beside the emerald Ganga. Check into a riverside retreat and attend evening prayers at Triveni Ghat or Parmarth Niketan.',
      },
      {
        day: 5,
        title: 'Rishikesh Bridges, Ashrams & Optional Rafting',
        description:
          'Cross Lakshman Jhula / Ram Jhula pedestrian spans, explore Beatles Ashram trails or opt for a gentle Ganga rafting stretch.',
      },
      {
        day: 6,
        title: 'Departure via Dehradun / Haridwar',
        description:
          'Morning riverfront breakfast followed by transfer to Dehradun Airport or Haridwar railway station.',
      },
    ],
    inclusions: [
      '5 nights stays in Mussoorie and Rishikesh',
      'Daily breakfast and dinner',
      'Private AC car for transfers and local sightseeing',
    ],
    exclusions: [
      'Air/train fares and ropeway tickets',
      'River rafting, bungee or café meals',
      'Personal expenses',
    ],
    notes:
      'Pleasant from March to June and September to December. Also easy to adapt into a Nainital–Corbett Kumaon itinerary.',
  },
  {
    id: 'lakshadweep',
    category: 'Domestic',
    destination: 'Lakshadweep',
    title: 'Lakshadweep Coral Lagoon Retreat',
    days: 5,
    nights: 4,
    route: 'Agatti → Island excursions',
    style: 'Island retreat',
    summary:
      'Unplug beside glassy turquoise coral lagoons on Agatti with boat excursions to uninhabited Bangaram and Thinnakara sandbanks.',
    image: '/images/lakshadweep.webp',
    featured: false,
    published: true,
    sortOrder: 8,
    itinerary: [
      {
        day: 1,
        title: 'Arrive at Agatti Island & Lagoon Walk',
        description:
          'Touch down over bright coral reefs at Agatti Airport, transfer to your beachfront cottage and enjoy a calm sunset walk on white sand.',
      },
      {
        day: 2,
        title: 'Bangaram & Thinnakara Sandbank Day Trip',
        description:
          'Boat across shallow turquoise reef flats to uninhabited Thinnakara and Bangaram islands for swimming, beach picnics and reef spotting.',
      },
      {
        day: 3,
        title: 'Snorkelling & Kayaking in Agatti Lagoon',
        description:
          'Spend a slow day gliding over coral gardens by glass-bottom boat, kayak or guided snorkel session right off the beach.',
      },
      {
        day: 4,
        title: 'Kalpitti Island & Cultural Village Tour',
        description:
          'Short morning boat ride to Kalpitti rocky shoreline and a relaxed afternoon cycling past coconut groves on Agatti.',
      },
      {
        day: 5,
        title: 'Agatti Airport Departure',
        description:
          'Morning sea breeze breakfast followed by transfer back to Agatti airstrip for your flight to Kochi.',
      },
    ],
    inclusions: [
      '4 nights beachfront cottage stay on Agatti',
      'Daily breakfast, lunch and dinner',
      'Mandatory Lakshadweep entry permit processing assistance',
      'Agatti airport transfers and scheduled boat excursion to Bangaram/Thinnakara',
    ],
    exclusions: [
      'Flights between Kochi and Agatti',
      'Scuba diving, deep-sea fishing and watersport rentals',
      'Police clearance certificate fee in your home district',
    ],
    notes:
      'Entry permits are compulsory for all visitors and require clean ID/police verification 3–4 weeks ahead of travel. Best season is October through May.',
  },
  {
    id: 'golden-triangle',
    category: 'Domestic',
    destination: 'Golden Triangle',
    title: 'Classic Golden Triangle Heritage',
    days: 6,
    nights: 5,
    route: 'Delhi → Agra → Jaipur',
    style: 'Culture & heritage',
    summary:
      'Trace Mughal monuments and Rajput palaces across Delhi’s wide boulevards, sunrise at the Taj Mahal and Jaipur’s walled pink streets.',
    image: '/images/golden-triangle.webp',
    featured: false,
    published: true,
    sortOrder: 9,
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Delhi & India Gate Drive',
        description:
          'Private arrival transfer in New Delhi with a gentle evening drive past India Gate, Parliament House and Humayun’s Tomb gardens.',
      },
      {
        day: 2,
        title: 'Old & New Delhi Landmarks',
        description:
          'Explore Jama Masjid and Chandni Chowk lanes by rickshaw, then visit Qutub Minar and Lotus Temple in the afternoon.',
      },
      {
        day: 3,
        title: 'Delhi to Agra & Mehtab Bagh Sunset',
        description:
          'Smooth expressway drive to Agra. Visit Agra Fort’s marble pavilions and watch sunset light over the Yamuna from Mehtab Bagh.',
      },
      {
        day: 4,
        title: 'Taj Mahal Sunrise & Drive to Jaipur via Fatehpur Sikri',
        description:
          'Enter the Taj Mahal at dawn in crisp morning light. Continue toward Jaipur with a midday stop at red sandstone Fatehpur Sikri.',
      },
      {
        day: 5,
        title: 'Amber Fort, City Palace & Jantar Mantar',
        description:
          'Full-day guided exploration of Jaipur’s hill fort, royal museum courtyards, observatory and craft markets.',
      },
      {
        day: 6,
        title: 'Return to Delhi or Jaipur Departure',
        description:
          'Morning at leisure before transfer to Jaipur Airport or expressway drive back to Delhi Airport for your flight home.',
      },
    ],
    inclusions: [
      '5 nights 4-star/heritage hotels in Delhi, Agra and Jaipur',
      'Daily breakfast',
      'Private AC vehicle with chauffeur throughout the circuit',
      'Local licensed monument guides on sightseeing days on request',
    ],
    exclusions: [
      'Flights and monument admission tickets',
      'Lunches, dinners and camera charges',
      'Optional Ranthambore wildlife extension',
    ],
    notes:
      'Remember the Taj Mahal is closed every Friday. Ideal October to March; early morning departures keep road travel comfortable.',
  },
  {
    id: 'char-dham',
    category: 'Domestic',
    destination: 'Char Dham',
    title: 'Garhwal Char Dham Sacred Yatra',
    days: 12,
    nights: 11,
    route: 'Yamunotri → Gangotri → Kedarnath → Badrinath',
    style: 'Spiritual journeys',
    summary:
      'A well-paced 12-day pilgrimage across all four Himalayan shrines with unhurried valley stops, registration help and reliable mountain transport.',
    image: '/images/char-dham.webp',
    featured: false,
    published: true,
    sortOrder: 10,
    itinerary: [
      {
        day: 1,
        title: 'Haridwar / Dehradun to Barkot',
        description:
          'Morning pick-up and scenic mountain ascent along the Yamuna valley via Mussoorie to Barkot for overnight rest.',
      },
      {
        day: 2,
        title: 'Yamunotri Darshan & Return to Barkot',
        description:
          'Early drive to Janki Chatti followed by the 6 km trek (or optional pony/palki) to Yamunotri shrine and thermal springs before returning to Barkot.',
      },
      {
        day: 3,
        title: 'Barkot to Uttarkashi',
        description:
          'Drive across wooded ridges into Uttarkashi town on the banks of the Bhagirathi, visiting Kashi Vishwanath Temple in the evening.',
      },
      {
        day: 4,
        title: 'Gangotri Temple & Harsil Valley',
        description:
          'Follow the Bhagirathi gorge past Harsil apple orchards to Gangotri shrine for morning darshan, returning to Uttarkashi by dusk.',
      },
      {
        day: 5,
        title: 'Uttarkashi to Guptkashi',
        description:
          'Full mountain transfer crossing Tehri Lake viewpoints into the Mandakini valley toward Guptkashi or Sitapur.',
      },
      {
        day: 6,
        title: 'Ascent to Kedarnath Shrine',
        description:
          'Transfer to Sonprayag/Gaurikund and trek (or pre-booked helicopter shuttle) up to Kedarnath for evening aarti beneath snow peaks.',
      },
      {
        day: 7,
        title: 'Morning Darshan & Descent to Guptkashi',
        description:
          'Early temple darshan before descending cleanly to Gaurikund and resting overnight in Guptkashi.',
      },
      {
        day: 8,
        title: 'Rest & Buffer Day in Chopta / Guptkashi',
        description:
          'Intentional recovery and weather-buffer day around Chopta meadows so elders and families travel without rush.',
      },
      {
        day: 9,
        title: 'Guptkashi to Badrinath',
        description:
          'Drive past Joshimath and Vishnuprayag confluence up to Badrinath valley; evening Tapt Kund bath and temple darshan.',
      },
      {
        day: 10,
        title: 'Mana Village & Return to Rudraprayag',
        description:
          'Morning visit to Mana—India’s scenic border village—followed by descent along the Alaknanda to Rudraprayag.',
      },
      {
        day: 11,
        title: 'Rudraprayag to Rishikesh / Haridwar',
        description:
          'Descend through Devprayag confluence where Alaknanda and Bhagirathi unite, reaching Haridwar or Rishikesh by late afternoon.',
      },
      {
        day: 12,
        title: 'Departure from Haridwar / Dehradun',
        description:
          'Breakfast and drop-off at Haridwar railway station or Dehradun Jolly Grant Airport.',
      },
    ],
    inclusions: [
      '11 nights clean mountain hotel/guesthouse stays along the yatra route',
      'Daily vegetarian breakfast and dinner',
      'Experienced hill driver with dedicated SUV or tempo traveller',
      'Uttarakhand Yatra biometric/online registration assistance',
    ],
    exclusions: [
      'Kedarnath helicopter shuttle tickets, ponies, doli or palki charges',
      'Lunches, VIP darshan passes and medical evacuations',
      'Extra nights caused by mountain roadblocks or landslide delays',
    ],
    notes:
      'Shrines open May to October/early November. Senior travellers should consult a physician for high-altitude readiness and carry layered woollens and rainwear.',
  },
  {
    id: 'dubai',
    category: 'International',
    destination: 'Dubai',
    title: 'Dubai & Abu Dhabi Skyline Week',
    days: 5,
    nights: 4,
    route: 'Dubai → Abu Dhabi',
    style: 'City & discovery',
    summary:
      'Pair Burj Khalifa views, Marina dhow evenings and golden desert dunes in Dubai with Abu Dhabi’s white marble grand mosque.',
    image: '/images/dubai.webp',
    featured: true,
    published: true,
    sortOrder: 11,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Dubai & Marina Dhow Cruise',
        description:
          'Private airport meet-and-greet to your city hotel, followed by an evening illuminated dinner cruise along Dubai Marina.',
      },
      {
        day: 2,
        title: 'Half-Day Dubai City & Burj Khalifa At The Top',
        description:
          'Explore Old Dubai’s Al Fahidi creekside district and Jumeirah coastline before afternoon mall fountains and Burj Khalifa observatory entry.',
      },
      {
        day: 3,
        title: 'Evening Red Dunes Desert Safari',
        description:
          'Free morning for souks or Museum of the Future, then head into Lahbab red dunes for 4x4 dune drive, camel sunset and desert camp barbecue.',
      },
      {
        day: 4,
        title: 'Full-Day Abu Dhabi Cultural Excursion',
        description:
          'Drive down the coast to Sheikh Zayed Grand Mosque, Qasr Al Watan or Louvre Abu Dhabi, and Yas Island photo stops.',
      },
      {
        day: 5,
        title: 'Last-Minute Shopping & Airport Drop',
        description: 'Relaxed morning and private transfer to Dubai International Airport (DXB).',
      },
    ],
    inclusions: [
      '4 nights 4-star Dubai hotel with daily breakfast',
      'Return DXB airport transfers in private vehicle',
      'Marina Dhow Cruise, Desert Safari with BBQ dinner, Burj Khalifa 124/125th floor & Abu Dhabi day tour',
      'UAE tourist visa support available on request',
    ],
    exclusions: [
      'International return airfare and Tourism Dirham hotel fee payable locally',
      'UAE single-entry tourist visa fee (can be added with ABSM Visa & Forex)',
      'Lunches and optional theme park tickets (Global Village, Miracle Garden, Ferrari World)',
    ],
    notes:
      'November to March offers prime outdoor desert and promenade weather; summer months suit family indoor parks and luxury staycations.',
  },
  {
    id: 'malaysia',
    category: 'International',
    destination: 'Malaysia',
    title: 'Kuala Lumpur, Genting & Langkawi',
    days: 6,
    nights: 5,
    route: 'Kuala Lumpur → Genting → Langkawi',
    style: 'City & discovery',
    summary:
      'See Kuala Lumpur’s twin skyline, ride the misty cable car up to Genting Highlands and end on emerald beaches in Langkawi.',
    image: '/images/malaysia.webp',
    featured: false,
    published: true,
    sortOrder: 12,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Kuala Lumpur & Bukit Bintang',
        description:
          'Private KLIA airport transfer to your central city hotel with a relaxed evening around Bukit Bintang and Petronas Towers park.',
      },
      {
        day: 2,
        title: 'Batu Caves & Genting Highlands Skyway',
        description:
          'Morning stop at colourful Batu Caves limestone steps before ascending the Awana Skyway gondola into cool Genting Highlands.',
      },
      {
        day: 3,
        title: 'Kuala Lumpur City Tour & Flight to Langkawi',
        description:
          'Visit Merdeka Square, King’s Palace and KL Tower observation deck before a short domestic hop to tropical Langkawi island.',
      },
      {
        day: 4,
        title: 'Langkawi SkyCab & SkyBridge Views',
        description:
          'Ride one of the world’s steepest cable cars up Gunung Mat Cincang for sweeping Andaman Sea views and Oriental Village strolls.',
      },
      {
        day: 5,
        title: 'Mangrove Boat Safari or Island Hopping',
        description:
          'Morning boat excursion through Kilim Karst Geoforest or Pregnant Maiden Lake, followed by beach sunset along Pantai Cenang.',
      },
      {
        day: 6,
        title: 'Departure from Langkawi',
        description:
          'Breakfast and private airport transfer for your connection home via Kuala Lumpur or Singapore.',
      },
    ],
    inclusions: [
      '5 nights stays (3 nights Kuala Lumpur, 2 nights Langkawi)',
      'Daily breakfast',
      'Private transfers, Batu Caves & Genting day tour, KL city tour, Langkawi SkyCab & island hopping',
    ],
    exclusions: [
      'International and domestic KUL–LGK flights unless bundled in quote',
      'Malaysia tourism tax (MYR 10/room/night) and personal meals',
      'Genting indoor/outdoor theme park admission',
    ],
    notes:
      'Ensure passport validity of at least 6 months and complete the Malaysia Digital Arrival Card (MDAC) 3 days before departure—we handle guidance for you.',
  },
  {
    id: 'thailand',
    category: 'International',
    destination: 'Thailand',
    title: 'Bangkok Cities & Andaman Islands',
    days: 6,
    nights: 5,
    route: 'Bangkok → Phuket → Phi Phi',
    style: 'Beach days',
    summary:
      'Mix Bangkok’s river temples and lively markets with Phuket sea cliffs and a clear-water speedboat day through the Phi Phi islands.',
    image: '/images/thailand.webp',
    featured: true,
    published: true,
    sortOrder: 13,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Phuket & Coastal Evening',
        description:
          'Touch down in Phuket with private resort transfer; unwind beside Patong, Kata or Kamala shoreline.',
      },
      {
        day: 2,
        title: 'Phi Phi Islands & Maya Bay Speedboat',
        description:
          'Full-day shared or private speedboat across emerald lagoons—Phi Phi Don, Pileh Lagoon snorkelling and beach lunch.',
      },
      {
        day: 3,
        title: 'Phuket Old Town & Sunset Viewpoints',
        description:
          'Stroll colourful Sino-Portuguese shophouses in Old Phuket Town, visit Wat Chalong and catch sunset from Promthep Cape.',
      },
      {
        day: 4,
        title: 'Fly to Bangkok & Chao Phraya River Evening',
        description:
          'Short domestic flight to Bangkok; evening riverfront stroll or optional Chao Phraya dinner cruise.',
      },
      {
        day: 5,
        title: 'Bangkok Golden Temples & Markets',
        description:
          'Guided morning visit to Wat Traimit and Wat Pho reclining Buddha, leaving the afternoon free for Siam or Chatuchak shopping.',
      },
      {
        day: 6,
        title: 'Bangkok Airport Transfer',
        description:
          'Breakfast and private transfer to Suvarnabhumi (BKK) or Don Mueang (DMK) airport.',
      },
    ],
    inclusions: [
      '5 nights stays (3 nights Phuket, 2 nights Bangkok)',
      'Daily breakfast plus buffet lunch on Phi Phi tour',
      'Airport transfers, Phi Phi speedboat excursion (incl. National Park fee) and Bangkok half-day temple tour',
    ],
    exclusions: [
      'International & domestic Thailand flights unless quoted together',
      'Personal meals and optional Safari World / Alcazar / James Bond Island tours',
    ],
    notes:
      'November to April delivers calm Andaman sea crossings; we tailor island choices toward Krabi or Koh Samui during monsoon months.',
  },
  {
    id: 'singapore',
    category: 'International',
    destination: 'Singapore',
    title: 'Singapore Harbour & Family Highlights',
    days: 5,
    nights: 4,
    route: 'Marina Bay → Sentosa → Gardens by the Bay',
    style: 'Family holidays',
    summary:
      'Designed around effortless family logistics—Sentosa Island adventures, Cloud Forest domes, Night Safari and vibrant heritage neighbourhoods.',
    image: '/images/singapore.webp',
    featured: false,
    published: true,
    sortOrder: 14,
    itinerary: [
      {
        day: 1,
        title: 'Changi Arrival & Night Safari',
        description:
          'Private airport transfer to your central hotel. Spend the evening gliding past nocturnal wildlife habitats on the Night Safari tram.',
      },
      {
        day: 2,
        title: 'City Discovery & Gardens by the Bay',
        description:
          'Morning harbour tour around Merlion Park, Chinatown and Little India; afternoon at Cloud Forest, Flower Dome and the Supertree light show.',
      },
      {
        day: 3,
        title: 'Full Day on Sentosa Island',
        description:
          'Ride the cable car into Sentosa for Universal Studios Singapore or S.E.A. Aquarium, ending with Wings of Time beachfront show.',
      },
      {
        day: 4,
        title: 'Mandai Wildlife or Marina Bay SkyPark',
        description:
          'Flexible family day—choose Bird Paradise/Singapore Zoo or Marina Bay Sands SkyPark and Orchard Road at your own pace.',
      },
      {
        day: 5,
        title: 'Jewel Changi & Flight Home',
        description:
          'Transfer early enough to enjoy Jewel Changi’s indoor Rain Vortex waterfall and gardens before boarding.',
      },
    ],
    inclusions: [
      '4 nights centrally located hotel with daily breakfast',
      'Return Changi airport private transfers',
      'City orientation tour, Gardens by the Bay Two Conservatories, Night Safari & Sentosa cable car/Wings of Time',
    ],
    exclusions: [
      'International flights and Singapore tourist e-visa',
      'Lunches, dinners and optional Universal Studios passes (added on request)',
    ],
    notes:
      'Singapore e-visas require processing through an authorised agent roughly 10–14 days prior to travel; ABSM handles complete documentation.',
  },
  {
    id: 'vietnam',
    category: 'International',
    destination: 'Vietnam',
    title: 'Hanoi, Ha Long Bay & Central Coast',
    days: 7,
    nights: 6,
    route: 'Hanoi → Ha Long Bay → Da Nang',
    style: 'Nature & slow living',
    summary:
      'Sip egg coffee in Hanoi’s Old Quarter, wake aboard a Ha Long Bay limestone cruise and stroll lantern-lit Hoi An near Da Nang.',
    image: '/images/vietnam.webp',
    featured: false,
    published: true,
    sortOrder: 15,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Hanoi & Old Quarter Walk',
        description:
          'Private Noi Bai airport pick-up; late-afternoon loop around Hoan Kiem Lake, Train Street cafés and Old Quarter street life.',
      },
      {
        day: 2,
        title: 'Hanoi Landmarks & Temple of Literature',
        description:
          'Visit Ho Chi Minh’s stilt house complex, One Pillar Pagoda and the 11th-century Temple of Literature.',
      },
      {
        day: 3,
        title: 'Ha Long Bay Overnight Cruise',
        description:
          'Morning transfer to Tuan Chau marina to board an overnight cruise gliding past karst islands with kayaking and sunset on deck.',
      },
      {
        day: 4,
        title: 'Morning Bay Tai Chi & Flight to Da Nang',
        description:
          'Explore limestone caves after sunrise brunch, disembark and catch a late-afternoon flight south to coastal Da Nang.',
      },
      {
        day: 5,
        title: 'Ba Na Hills Golden Bridge Excursion',
        description:
          'Ascend misty hills by cable car to walk the iconic Golden Bridge held by giant stone hands before returning to the coast.',
      },
      {
        day: 6,
        title: 'Coconut Basket Boats & Hoi An Lantern Town',
        description:
          'Drift through Cam Thanh water palms in bamboo basket boats, then spend golden hour and dinner inside heritage Hoi An.',
      },
      {
        day: 7,
        title: 'Da Nang Departure',
        description: 'Morning coffee along My Khe Beach followed by private airport transfer.',
      },
    ],
    inclusions: [
      '6 nights stay (2 Hanoi, 1 Ha Long Bay luxury cabin cruise, 3 Da Nang/Hoi An)',
      'Daily breakfast plus onboard cruise meals',
      'Private airport/intercity transfers and guided sightseeing per itinerary',
    ],
    exclusions: [
      'International & internal Hanoi–Da Nang flights unless bundled',
      'Vietnam e-visa fee (handled seamlessly via our Visa desk)',
      'Personal meals and gratuities',
    ],
    notes:
      'Vietnam offers easy online e-visas; spring (February–April) and autumn (September–November) bring crisp weather across north and central coasts.',
  },
  {
    id: 'maldives',
    category: 'International',
    destination: 'Maldives',
    title: 'Maldives Private Lagoon Escape',
    days: 5,
    nights: 4,
    route: 'Malé → Resort island',
    style: 'Island retreat',
    summary:
      'Step off at Velana Airport onto a speedboat or seaplane bound for a calm reef island with beach or overwater villa living.',
    image: '/images/maldives.webp',
    featured: true,
    published: true,
    sortOrder: 16,
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Malé & Speedboat / Seaplane Transfer',
        description:
          'Warm island welcome at Velana International Airport and smooth boat or seaplane hop straight to your private resort jetty.',
      },
      {
        day: 2,
        title: 'House Reef Snorkelling & Lagoon Time',
        description:
          'Spend a unhurried morning swimming right off your beach or overwater deck along coral drop-offs teeming with parrotfish and rays.',
      },
      {
        day: 3,
        title: 'Sunset Dolphin Cruise or Spa Afternoon',
        description:
          'Take a late-afternoon dhoni boat out to spot spinner dolphins, or book an ocean-breeze wellness session.',
      },
      {
        day: 4,
        title: 'Kayaking, Sandbank Picnic & Stargazing',
        description:
          'Paddle glass-clear shallows by kayak or stand-up paddleboard and savour a quiet final island dinner beside the tide.',
      },
      {
        day: 5,
        title: 'Return Transfer to Malé Airport',
        description:
          'Morning swim and breakfast before your scheduled resort speedboat or seaplane back to Malé.',
      },
    ],
    inclusions: [
      '4 nights beach villa, overwater villa or split-stay accommodation',
      'Half-board, full-board or all-inclusive meal plans tailored to preference',
      'Return shared speedboat or seaplane transfers from Malé Airport',
      'Maldives green tax and resort service charges included in final quote',
    ],
    exclusions: [
      'International flights into Malé',
      'Motorised watersports, scuba courses and private candlelight dining',
    ],
    notes:
      'Indian passport holders receive free 30-day visa-on-arrival; complete the IMUGA traveller declaration online within 96 hours of arrival.',
  },
  {
    id: 'indonesia',
    category: 'International',
    destination: 'Indonesia',
    title: 'Bali Highlands, Volcano & Coast',
    days: 6,
    nights: 5,
    route: 'Ubud → Kintamani → Seminyak',
    style: 'Island retreat',
    summary:
      'Wake among Ubud’s emerald rice terraces, overlook Mount Batur volcanic caldera in Kintamani and finish on golden Seminyak shores.',
    image: '/images/indonesia.webp',
    featured: false,
    published: true,
    sortOrder: 17,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Denpasar & Drive to Ubud',
        description:
          'Private airport transfer north into Ubud’s green river valleys; evening settle-in amid tropical gardens.',
      },
      {
        day: 2,
        title: 'Kintamani Volcano, Tegalalang & Waterfalls',
        description:
          'Morning stop at Tegalalang terraced rice fields and Tirta Empul spring temple before lunch overlooking Mount Batur caldera.',
      },
      {
        day: 3,
        title: 'Ubud Art Markets & Jungle Swing',
        description:
          'Unhurried day exploring Ubud Palace, Sacred Monkey Forest and local Balinese silver and coffee estates.',
      },
      {
        day: 4,
        title: 'Nusa Penida West Island Day Trip',
        description:
          'Fast boat across Badung Strait to photograph dramatic Kelingking cliffs, Broken Beach and Angel’s Billabong before transferring to Seminyak.',
      },
      {
        day: 5,
        title: 'Uluwatu Cliff Temple & Beach Sunset',
        description:
          'Leisurely morning near Seminyak or Canggu followed by late-afternoon drive to Uluwatu sea cliffs for sunset and Kecak dance.',
      },
      {
        day: 6,
        title: 'Departure from Ngurah Rai Airport',
        description: 'Morning Balinese coffee and private transfer to DPS airport.',
      },
    ],
    inclusions: [
      '5 nights stays (3 nights Ubud resort/pool villa, 2 nights Seminyak/Kuta)',
      'Daily breakfast',
      'Private AC driver throughout plus Nusa Penida fast-boat excursion with lunch',
    ],
    exclusions: [
      'International flights and Indonesia Visa-on-Arrival / Bali tourist levy',
      'Lunches/dinners not stated and personal watersports',
    ],
    notes:
      'April to October brings sunny dry days across Bali; private pool villas in Ubud are especially popular for couples and families.',
  },
  {
    id: 'azerbaijan',
    category: 'International',
    destination: 'Azerbaijan',
    title: 'Baku Boulevards & Caucasus Peaks',
    days: 6,
    nights: 5,
    route: 'Baku → Absheron → Gabala',
    style: 'City & discovery',
    summary:
      'Walk Baku’s UNESCO stone old town, see eternal fire sites on the Absheron Peninsula and breathe mountain air in forested Gabala.',
    image: '/images/azerbaijan.webp',
    featured: false,
    published: true,
    sortOrder: 18,
    itinerary: [
      {
        day: 1,
        title: 'Baku Arrival & Caspian Boulevard',
        description:
          'Airport pick-up and check-in. Evening stroll along Baku Boulevard and Highland Park overlooking the illuminated Flame Towers.',
      },
      {
        day: 2,
        title: 'Icherisheher Old City & Heydar Aliyev Centre',
        description:
          'Explore Maiden Tower, Shirvanshahs Palace and Nizami Street before photographing the sweeping curves of the Heydar Aliyev Centre.',
      },
      {
        day: 3,
        title: 'Absheron Peninsula — Ateshgah & Yanar Dag',
        description:
          'Visit the historic Ateshgah Fire Temple and natural gas flames of Yanar Dag hillside on the Caspian peninsula.',
      },
      {
        day: 4,
        title: 'Baku to Gabala via Shamakhi',
        description:
          'Drive west into the Greater Caucasus foothills, pausing at Juma Mosque and alpine pine ridges before reaching Nohur Lake in Gabala.',
      },
      {
        day: 5,
        title: 'Tufandag Cable Cars & Return to Baku',
        description:
          'Morning cable-car ride up Tufandag mountain peaks before afternoon road return to Baku for a farewell dinner.',
      },
      {
        day: 6,
        title: 'Heydar Aliyev Airport Drop-Off',
        description: 'Morning breakfast and private transfer to GYD airport.',
      },
    ],
    inclusions: [
      '5 nights stays (4 nights Baku, 1 night Gabala or 5 nights Baku base)',
      'Daily breakfast',
      'Private AC vehicle, airport transfers and scheduled excursions',
    ],
    exclusions: [
      'Flights and Azerbaijan ASAN e-visa (arranged easily via ABSM Visa desk)',
      'Tufandag cable car tickets, museum entries and lunches/dinners',
    ],
    notes:
      'Direct flights from India make Azerbaijan an easy 5–6 day break; spring (April–June) and autumn (September–October) are especially crisp.',
  },
  {
    id: 'kazakhstan',
    category: 'International',
    destination: 'Kazakhstan',
    title: 'Almaty Peaks, Canyons & Alpine Lakes',
    days: 6,
    nights: 5,
    route: 'Almaty → Charyn Canyon → Mountain lakes',
    style: 'Adventure',
    summary:
      'Ride high above Almaty to Shymbulak snowfields, trek red sandstone gorges at Charyn Canyon and stand beside mirror-clear Tien Shan lakes.',
    image: '/images/kazakhstan.webp',
    featured: false,
    published: true,
    sortOrder: 19,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Almaty & Panfilov Park',
        description:
          'Pick-up at Almaty Airport; afternoon walk past Zenkov’s wooden Ascension Cathedral, Green Bazaar and Arbat pedestrian street.',
      },
      {
        day: 2,
        title: 'Medeu Skating Rink, Shymbulak & Kok Tobe',
        description:
          'Ride multi-stage gondolas above Medeu up to Shymbulak alpine station at 3,200 m, followed by sunset city views from Kok Tobe hill.',
      },
      {
        day: 3,
        title: 'Charyn Canyon — Valley of Castles',
        description:
          'Full-day drive across Kazakh steppe into dramatic red sandstone formations of Charyn Canyon, walking down to the Charyn River.',
      },
      {
        day: 4,
        title: 'Kolsai & Kaindy Mountain Lakes',
        description:
          'Travel deep into the Tien Shan pines to Kolsai Lake and the sunken spruce forest of turquoise Kaindy Lake.',
      },
      {
        day: 5,
        title: 'Almaty Cafés, Metro & Local Markets',
        description:
          'Unpaced city day for boutique cafés, Central State Museum and souvenir shopping.',
      },
      {
        day: 6,
        title: 'Almaty Airport Departure',
        description: 'Breakfast and private transfer to Almaty International Airport.',
      },
    ],
    inclusions: [
      '5 nights 4-star Almaty city hotel with daily breakfast',
      'Private airport transfers and dedicated mountain/steppe touring vehicle',
      'Shymbulak gondola pass and Charyn/Kolsai environmental fees',
    ],
    exclusions: [
      'International flights',
      'Eco-shuttle/UAZ ride up to Kaindy Lake, lunches and dinners',
    ],
    notes:
      'Indian passport holders enjoy 14-day visa-free entry into Kazakhstan; carry good walking shoes for Charyn gorge and warm layers even in summer.',
  },
  {
    id: 'uzbekistan',
    category: 'International',
    destination: 'Uzbekistan',
    title: 'Silk Road Jewels of Uzbekistan',
    days: 7,
    nights: 6,
    route: 'Tashkent → Samarkand → Bukhara',
    style: 'Culture & heritage',
    summary:
      'Travel high-speed Afrosiyob rails across the Silk Road—linking Tashkent’s leafy boulevards, Samarkand’s turquoise domes and Bukhara’s ancient bazaars.',
    image: '/images/uzbekistan.webp',
    featured: false,
    published: true,
    sortOrder: 20,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Tashkent & Chorsu Bazaar',
        description:
          'Airport welcome and orientation past Independence Square, Amir Timur Monument and colourful Chorsu domed market.',
      },
      {
        day: 2,
        title: 'Chimgan Mountains & Charvak Lake',
        description:
          'Day escape into the western Tien Shan foothills with Amirsoy cable car views above turquoise Charvak reservoir.',
      },
      {
        day: 3,
        title: 'Afrosiyob Train to Samarkand',
        description:
          'Morning high-speed train into Samarkand. Visit Gur-e-Amir mausoleum and catch evening floodlights across Registan Square.',
      },
      {
        day: 4,
        title: 'Registan Square, Shah-i-Zinda & Bibi-Khanym',
        description:
          'Guided architectural walk through Samarkand’s dazzling mosaic madrasahs, tiled necropolis and Siyob bazaar.',
      },
      {
        day: 5,
        title: 'Samarkand to Historic Bukhara',
        description:
          'Morning train or highway drive to Bukhara; wander Lyabi-Hauz reflecting pool and ancient trading domes.',
      },
      {
        day: 6,
        title: 'Ark Fortress, Po-i-Kalyan & Return to Tashkent',
        description:
          'Morning tour of Kalyan Minaret and Ark citadel before afternoon high-speed train back to Tashkent.',
      },
      {
        day: 7,
        title: 'Departure from Tashkent',
        description: 'Breakfast and private airport transfer.',
      },
    ],
    inclusions: [
      '6 nights boutique/4-star stays across Tashkent, Samarkand and Bukhara',
      'Daily breakfast',
      'High-speed Afrosiyob rail tickets (subject to early booking) & private road transfers',
      'Local English-speaking heritage guides',
    ],
    exclusions: [
      'International flights and Uzbekistan e-visa fee',
      'Monument entry fees, lunches and dinners',
    ],
    notes:
      'April–June and September–October offer ideal Silk Road weather. Early booking secures preferred high-speed Afrosiyob train seats.',
  },
  {
    id: 'armenia',
    category: 'International',
    destination: 'Armenia',
    title: 'Yerevan Monasteries & Lake Sevan',
    days: 6,
    nights: 5,
    route: 'Yerevan → Garni → Lake Sevan',
    style: 'Culture & heritage',
    summary:
      'Discover Yerevan’s pink-tuff boulevards, cliffside Geghard cave monastery, basalt columns of Garni and alpine Lake Sevan under Mount Ararat.',
    image: '/images/armenia.webp',
    featured: false,
    published: true,
    sortOrder: 21,
    itinerary: [
      {
        day: 1,
        title: 'Yerevan Arrival & Cascade Steps',
        description:
          'Private airport transfer to central Yerevan; evening walk around Republic Square and up the Cascade sculpture terraces.',
      },
      {
        day: 2,
        title: 'Garni Temple, Symphony of Stones & Geghard',
        description:
          'Morning drive to the Greco-Roman colonnade at Garni, dramatic hexagonal basalt gorge and rock-carved Geghard Monastery.',
      },
      {
        day: 3,
        title: 'Lake Sevan & Dilijan Alpine Forests',
        description:
          'Ascend to blue Lake Sevan’s peninsula monastery and continue through wooded mountain roads into charming Dilijan.',
      },
      {
        day: 4,
        title: 'Khor Virap & Areni Wine Valley',
        description:
          'Drive south for iconic views of Mount Ararat behind Khor Virap monastery, continuing into dramatic red cliffs of Noravank.',
      },
      {
        day: 5,
        title: 'Tsaghkadzor Ropeway & Vernissage Market',
        description:
          'Morning mountain chairlift at Tsaghkadzor followed by unhurried browsing at Yerevan’s weekend crafts market.',
      },
      {
        day: 6,
        title: 'Zvartnots Airport Departure',
        description: 'Breakfast and private airport drop-off.',
      },
    ],
    inclusions: [
      '5 nights central Yerevan hotel with daily breakfast',
      'Private airport transfers and dedicated touring car with driver',
      'Guided day excursions to Garni, Geghard, Sevan, Dilijan & Khor Virap',
    ],
    exclusions: [
      'International flights and Armenia e-visa',
      'Ropeway tickets, monument entries and lunches/dinners',
    ],
    notes:
      'Pairs effortlessly with Georgia for travellers seeking a longer 10-day Caucasus itinerary.',
  },
  {
    id: 'sri-lanka',
    category: 'International',
    destination: 'Sri Lanka',
    title: 'Sri Lanka Highlands & South Coast',
    days: 6,
    nights: 5,
    route: 'Kandy → Nuwara Eliya → Bentota',
    style: 'Nature & slow living',
    summary:
      'Ride scenic hill trains through misty tea estates from Kandy to Nuwara Eliya before relaxing along Bentota’s golden palm beaches.',
    image: '/images/sri-lanka.webp',
    featured: false,
    published: true,
    sortOrder: 22,
    itinerary: [
      {
        day: 1,
        title: 'Colombo Airport to Kandy Hills',
        description:
          'Meet your chauffeur at Bandaranaike Airport and drive inland to Kandy via Pinnawala or spice gardens; evening Temple of the Tooth visit.',
      },
      {
        day: 2,
        title: 'Peradeniya Gardens & Scenic Drive to Nuwara Eliya',
        description:
          'Stroll Royal Botanical Gardens before climbing past Ramboda Falls and tea factories into cool highland Nuwara Eliya.',
      },
      {
        day: 3,
        title: 'Tea Estates & Gregory Lake (Optional Train)',
        description:
          'Take a morning scenic rail stretch across Nanu Oya / Ella ridges or explore Horton Plains and manicured tea bungalows.',
      },
      {
        day: 4,
        title: 'Highlands to Bentota Coast',
        description:
          'Descend through emerald valleys to the southwest coastline in Bentota for ocean-breeze relaxation.',
      },
      {
        day: 5,
        title: 'Madu River Mangroves & Galle Fort',
        description:
          'Morning boat trip through Madu Ganga lagoon islands followed by an afternoon walk atop UNESCO Galle Dutch Fort ramparts.',
      },
      {
        day: 6,
        title: 'Colombo Orientation & Airport Drop',
        description:
          'Coastal highway return via Colombo city highlights in time for your departure flight.',
      },
    ],
    inclusions: [
      '5 nights stays across Kandy, Nuwara Eliya and Bentota',
      'Daily breakfast and dinner',
      'Private AC chauffeur-guide throughout the trip',
    ],
    exclusions: [
      'International airfare and Sri Lanka ETA visa',
      'Monument, botanical garden and scenic train reserve seats (arranged on request)',
    ],
    notes:
      'December–April brings prime dry weather on the west & south coast (Bentota/Galle); May–September suits east coast Trincomalee extensions.',
  },
  {
    id: 'hong-kong-macau',
    category: 'International',
    destination: 'Hong Kong & Macau',
    title: 'Hong Kong Harbour, Lantau & Macau',
    days: 5,
    nights: 4,
    route: 'Hong Kong → Lantau → Macau',
    style: 'City & discovery',
    summary:
      'Take in Victoria Peak tram vistas, glide over Lantau’s green ridges by cable car and cross the Pearl River Delta to historic Macau.',
    image: '/images/hong-kong-macau.webp',
    featured: false,
    published: true,
    sortOrder: 23,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Hong Kong & Victoria Harbour',
        description:
          'Airport transfer to Kowloon or Hong Kong Island hotel; evening Symphony of Lights stroll along Tsim Sha Tsui promenade.',
      },
      {
        day: 2,
        title: 'Victoria Peak, Repulse Bay & Star Ferry',
        description:
          'Morning city orientation riding the Peak Tram up Victoria Peak, viewing Aberdeen fishing harbour and crossing via Star Ferry.',
      },
      {
        day: 3,
        title: 'Lantau Island — Ngong Ping 360 & Big Buddha',
        description:
          'Ride the panoramic cable car over Lantau peaks to Tian Tan Buddha and Po Lin Monastery (or swap for Hong Kong Disneyland day).',
      },
      {
        day: 4,
        title: 'High-Speed Ferry Excursion to Macau',
        description:
          'Day ferry across to Macau—explore Ruins of St. Paul’s, Senado Square Portuguese tiles and Cotai Strip architecture.',
      },
      {
        day: 5,
        title: 'Final Markets & Airport Departure',
        description: 'Free morning for Ladies’ Market or harbour coffee before airport transfer.',
      },
    ],
    inclusions: [
      '4 nights Hong Kong hotel with daily breakfast',
      'Return airport transfers and half-day Hong Kong city tour with Peak Tram',
      'Ngong Ping 360 cable car and return Macau ferry day excursion',
    ],
    exclusions: [
      'International flights and Hong Kong Pre-Arrival Registration (PAR)',
      'Disneyland/Ocean Park passes, lunches and dinners',
    ],
    notes:
      'Indian passport holders need a quick online Hong Kong PAR prior to travel; October to March offers clear harbour skies.',
  },
  {
    id: 'japan',
    category: 'International',
    destination: 'Japan',
    title: 'Tokyo, Kyoto & Osaka Classic Rail',
    days: 8,
    nights: 7,
    route: 'Tokyo → Kyoto → Osaka',
    style: 'Culture & heritage',
    summary:
      'Experience Tokyo’s neon neighbourhoods and Mount Fuji views before riding Shinkansen bullet trains to Kyoto shrines and Osaka street food.',
    image: '/images/japan.webp',
    featured: true,
    published: true,
    sortOrder: 24,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Tokyo & Shinjuku Evening',
        description:
          'Smooth airport transfer or Limousine Bus into Tokyo; evening orientation walk around Shinjuku or Shibuya Crossing.',
      },
      {
        day: 2,
        title: 'Asakusa Senso-ji, Meiji Shrine & Ginza',
        description:
          'Morning contrast between serene Meiji Jingu forest, historic Asakusa temple lanterns and Ginza’s wide avenues.',
      },
      {
        day: 3,
        title: 'Mount Fuji & Hakone Valley Excursion',
        description:
          'Full-day trip toward Mount Fuji 5th Station (weather permitting), Lake Ashi cruise and Owakudani volcanic valley.',
      },
      {
        day: 4,
        title: 'Bullet Train to Kyoto & Gion Lanes',
        description:
          'Board the Nozomi Shinkansen west to Kyoto. Stroll wooden geisha-district lanes of Gion and Pontocho Alley at dusk.',
      },
      {
        day: 5,
        title: 'Arashiyama Bamboo & Kinkaku-ji Golden Pavilion',
        description:
          'Walk through towering Arashiyama bamboo groves early, visit Tenryu-ji garden and the shimmering Golden Pavilion.',
      },
      {
        day: 6,
        title: 'Fushimi Inari Torii & Nara Deer Park',
        description:
          'Morning hike beneath Fushimi Inari’s vermilion gates, then hop south to Todai-ji Great Buddha and Nara’s friendly roaming deer.',
      },
      {
        day: 7,
        title: 'Osaka Castle & Dotonbori Canal',
        description:
          'Short train into lively Osaka—tour Osaka Castle grounds and sample local specialties under Dotonbori’s glowing canal signs.',
      },
      {
        day: 8,
        title: 'Departure from Kansai / Tokyo Airport',
        description: 'Breakfast and seamless airport rail/coach transfer for your flight home.',
      },
    ],
    inclusions: [
      '7 nights central hotels near transit stations in Tokyo, Kyoto & Osaka',
      'Daily breakfast',
      'Tokyo–Kyoto Shinkansen bullet train seat reservations',
      'Mount Fuji/Hakone day excursion & guided Tokyo/Kyoto highlights',
    ],
    exclusions: [
      'International flights and Japan tourist visa (VFS documentation supported by ABSM)',
      'Local subway IC card top-ups, lunches and dinners',
    ],
    notes:
      'Cherry blossom (late March–early April) and autumn foliage (November) book 4–6 months ahead; winter brings crisp Mount Fuji views.',
  },
  {
    id: 'philippines',
    category: 'International',
    destination: 'Philippines',
    title: 'Palawan Limestone Lagoons & Bays',
    days: 7,
    nights: 6,
    route: 'Manila → El Nido → Coron',
    style: 'Island retreat',
    summary:
      'Connect vibrant Manila with dramatic black-marble karst lagoons in El Nido and crystal-clear shipwreck lakes around Coron.',
    image: '/images/philippines.webp',
    featured: false,
    published: true,
    sortOrder: 25,
    itinerary: [
      {
        day: 1,
        title: 'Manila Arrival & Intramuros Dusk',
        description:
          'Airport meet-and-greet to your Makati or Bay hotel, followed by an easy walk through walled Spanish-era Intramuros.',
      },
      {
        day: 2,
        title: 'Fly to El Nido, Palawan',
        description:
          'Morning island flight into Lio Airport and private transfer to your El Nido cove resort.',
      },
      {
        day: 3,
        title: 'El Nido Tour A — Big Lagoon & Secret Lagoons',
        description:
          'Spend the day kayaking turquoise lagoons, hidden coves and white beaches aboard a traditional outrigger bangka boat.',
      },
      {
        day: 4,
        title: 'Snake Island Sandbar & Sunset Beach',
        description:
          'Optional second island-hopping day or relaxed afternoon overlooking Bacuit Bay from Las Cabanas Beach.',
      },
      {
        day: 5,
        title: 'Fast Ferry or Flight to Coron',
        description:
          'Cross northern Palawan waters to Busuanga/Coron and unwind at natural Maquinit saltwater hot springs.',
      },
      {
        day: 6,
        title: 'Kayangan Lake & Twin Lagoon',
        description:
          'Climb to the iconic Kayangan Lake viewpoint, swim in warm-cold thermocline Twin Lagoon and snorkel coral reefs.',
      },
      {
        day: 7,
        title: 'Return to Manila for Onward Flight',
        description:
          'Morning flight from Busuanga back to Manila NAIA connecting smoothly with your international departure.',
      },
    ],
    inclusions: [
      '6 nights coastal & city stays (1 Manila, 3 El Nido, 2 Coron)',
      'Daily breakfast plus fresh grilled lunches on island-hopping days',
      'Airport/pier transfers and guided El Nido & Coron lagoon boat tours',
    ],
    exclusions: [
      'International and domestic Palawan flights unless quoted as a single itinerary',
      'Philippines tourist visa and lagoon eco-fees',
    ],
    notes:
      'Best sea conditions run November through May; we coordinate domestic flight connections closely to avoid tight terminal transfers in Manila.',
  },
  {
    id: 'nepal',
    category: 'International',
    destination: 'Nepal',
    title: 'Kathmandu Valley & Pokhara Himalayas',
    days: 6,
    nights: 5,
    route: 'Kathmandu → Pokhara → Nagarkot',
    style: 'Mountain escape',
    summary:
      'Walk ancient brick temple squares in Kathmandu, gaze at Annapurna mirrored in Pokhara’s Phewa Lake and catch Himalayan sunrise from Nagarkot.',
    image: '/images/nepal.webp',
    featured: false,
    published: true,
    sortOrder: 26,
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Kathmandu & Boudhanath Dusk',
        description:
          'Airport welcome and hotel check-in; evening walk around the great white dome of Boudhanath Stupa lit with butter lamps.',
      },
      {
        day: 2,
        title: 'Pashupatinath, Swayambhunath & Drive to Pokhara',
        description:
          'Morning visit to sacred Pashupatinath and hilltop Swayambhunath before taking the scenic Trishuli river road or short flight to Pokhara.',
      },
      {
        day: 3,
        title: 'Sarangkot Sunrise & Pokhara Lakeside',
        description:
          'Pre-dawn drive to Sarangkot ridge for golden light over Annapurna and Machapuchare, followed by boating on Phewa Lake and Davis Falls.',
      },
      {
        day: 4,
        title: 'Peace Pagoda & Return to Kathmandu / Nagarkot',
        description:
          'Morning walk up to the World Peace Stupa before travelling back east up into ridge-top Nagarkot.',
      },
      {
        day: 5,
        title: 'Nagarkot Sunrise & Bhaktapur Durbar Square',
        description:
          'Wake to broad eastern Himalayan vistas, then descend through historic Bhaktapur’s wood-carved courtyards back to Kathmandu.',
      },
      {
        day: 6,
        title: 'Tribhuvan Airport Departure',
        description: 'Relaxed breakfast and private transfer to Kathmandu airport.',
      },
    ],
    inclusions: [
      '5 nights stays (2 Kathmandu, 2 Pokhara, 1 Nagarkot)',
      'Daily breakfast',
      'Private AC vehicle for transfers, Pokhara road journey and sightseeing',
    ],
    exclusions: [
      'Flights into Kathmandu (or optional domestic KTM–PKR flights)',
      'Monument entry fees, Phewa Lake boating and optional Everest scenic flight',
    ],
    notes:
      'Indian nationals can travel with a valid passport or Voter ID (per prevailing airline/immigration rules). Clear mountain skies peak October–December and March–April.',
  },
];

export const INITIAL_SERVICES = [
  {
    id: 'tour-packages',
    name: 'Domestic & International Tour Packages',
    subtitle: 'Tailor-made holidays paced around your dates and travel style',
    description:
      'From family hill breaks across India to multi-city international circuits, every route, hotel category and local transfer is planned end-to-end without hidden compromises.',
    icon: 'Compass',
    assistance: [
      'Custom day-by-day route planning for couples, families and small groups',
      'Handpicked hotels, houseboats and private chauffeur vehicles',
      'Balanced sightseeing pace with child- and senior-friendly options',
      'Direct phone & WhatsApp trip support throughout your journey',
    ],
    image: '/images/kashmir.webp',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'hotel-reservation',
    name: 'Hotel Reservation',
    subtitle: 'Verified resorts, boutique heritage stays & family rooms',
    description:
      'We match properties to your exact neighbourhood, meal preference and room layout—avoiding surprise location compromises or unclear room inclusions.',
    icon: 'Building2',
    assistance: [
      '3-star, 4-star, 5-star and heritage haveli options worldwide',
      'Interconnecting family rooms, twin/king bedding and veg/Jain meal requests',
      'Clear breakfast/dinner plan comparisons before confirmation',
      'Direct coordination with hotels for early check-in or celebration requests',
    ],
    image: '/images/rajasthan.webp',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'flight-booking',
    name: 'Flight Ticket Booking',
    subtitle: 'Domestic & international airfares with sensible connections',
    description:
      'Book straightforward single or multi-city flights with clear baggage allowances, comfortable layovers and timely schedule updates.',
    icon: 'Plane',
    assistance: [
      'Economy, premium economy and business class ticketing across airlines',
      'Checked baggage, meal and preferred seat selection support',
      'Coordinated group fares for family celebrations and corporate trips',
      'Schedule change monitoring and re-accommodation assistance',
    ],
    image: '/images/dubai.webp',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'train-bus-booking',
    name: 'Train / Bus Ticket Booking',
    subtitle: 'Point-to-point rail reservations and comfortable Volvo coaches',
    description:
      'Reliable assistance for Indian Railways reserved seating, scenic hill trains and intercity sleeper or semi-sleeper tourist coaches.',
    icon: 'TrainFront',
    assistance: [
      'Indian Railways AC classes, Vande Bharat and Shatabdi seatings',
      'Overnight Volvo and luxury tourist coach bookings for hill routes',
      'Connecting station transfers coordinated with hotel check-in times',
      'International high-speed rail segments such as Shinkansen or Afrosiyob',
    ],
    image: '/images/himachal.webp',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'cruise-booking',
    name: 'Cruise Booking',
    subtitle: 'Ocean sailings, river cruises & family deck holidays',
    description:
      'Compare cruise lines, cabin categories and shore excursions across Asia, the Middle East and European waterways with plain-English clarity.',
    icon: 'Ship',
    assistance: [
      'Domestic coastal sailings and Singapore / Dubai / Mediterranean voyages',
      'Oceanview, balcony and family suite cabin comparisons',
      'Port transfers, pre/post hotel stays and shore excursion guidance',
      'Clear breakdown of dining plans and port charges upfront',
    ],
    image: '/images/singapore.webp',
    published: true,
    sortOrder: 5,
  },
  {
    id: 'passport-assistance',
    name: 'Passport Assistance',
    subtitle: 'Guided fresh applications, renewals and appointment preparation',
    description:
      'Avoid paperwork errors and repeat PSK visits with clear document checklists, form filling and appointment slot guidance.',
    icon: 'BookOpenCheck',
    assistance: [
      'Fresh adult and minor passport application preparation',
      'Passport renewal, damaged-booklet or page-exhaustion re-issue',
      'Document verification checklist before PSK / POPSK appointment',
      'Tatkaal eligibility check and slot scheduling guidance',
    ],
    image: '/images/about-planning.webp',
    published: true,
    sortOrder: 6,
  },
  {
    id: 'travel-insurance',
    name: 'Travel Insurance',
    subtitle: 'Medical, baggage and trip-interruption cover tailored to destination',
    description:
      'Travel with confidence backed by Schengen-compliant or worldwide medical, evacuation and flight-delay policies matched to your itinerary.',
    icon: 'ShieldCheck',
    assistance: [
      'Single-trip and annual multi-trip coverage for individuals and families',
      'Schengen-compliant policies with required EUR 30,000+ medical limits',
      'Senior-citizen coverage checks and pre-existing condition clarity',
      'Quick digital policy issuance aligned to exact travel dates',
    ],
    image: '/images/uzbekistan.webp',
    published: true,
    sortOrder: 7,
  },
  {
    id: 'visa-forex',
    name: 'Visa & Forex Assistance',
    subtitle: 'Tourist e-visas, embassy file checks and travel currency support',
    description:
      'Step-by-step tourist visa documentation and foreign currency / multi-currency forex card guidance so every border crossing goes smoothly.',
    icon: 'Globe2',
    assistance: [
      'E-visa processing for Dubai, Vietnam, Azerbaijan, Sri Lanka, Uzbekistan & more',
      'Sticker/VFS appointment document checklist for Japan, Singapore & Europe',
      'Travel currency cash & multi-currency forex card coordination',
      'Itinerary, hotel voucher and return-flight proof aligned for visa files',
    ],
    image: '/images/japan.webp',
    published: true,
    sortOrder: 8,
  },
];

export const INITIAL_SETTINGS = {
  businessName: 'ABSM Holidays',
  tagline: 'Travel Beyond Expectations',
  ownerName: 'Sarfaraj Patel',
  ownerRole: 'Founder & Lead Travel Planner',
  phoneDisplay: '+91 99243 44033',
  phoneHref: '+919924344033',
  whatsappNumber: '919924344033',
  email: 'absmholidays@gmail.com',
  location: 'Gujarat, India · Serving Travellers Nationwide',
  officeHours: 'Monday to Saturday, 9:30 AM – 8:00 PM IST',
  heroOverline: 'ABSM HOLIDAYS · INDIA & BEYOND',
  heroLead:
    "A family break in Kashmir. A quiet week in the Maldives. Wherever you're going, we bring the route, stays and details together.",
  ownerStory:
    'ABSM Holidays is led directly by Sarfaraj Patel with a simple rule: listen carefully before suggesting a route. Rather than pushing pre-packaged templates or automated checkout carts, every holiday, hotel, flight, visa and passport request goes through personal conversation so dates, pacing, food preferences and logistics actually fit the people travelling.',
  responsePromise:
    'Share your destination and preferred month—Sarfaraj responds personally within a few hours on phone or WhatsApp.',
  imageDisclosure:
    'Destination photographs are illustrative editorial scenes highlighting the landscapes along each route; final hotel rooms, vehicles and seasonal scenery vary by travel dates and category chosen.',
};
