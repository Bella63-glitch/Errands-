/* ============================================================
   RUN ME AN ERRAND: SERVICE PRICING
   ------------------------------------------------------------
   Change rates here. post-errands.html does not need editing.
   All amounts are in KES.

   HOW A FEE IS WORKED OUT
     1. base        starting fee for the service
     2. + add       extra for the option the customer picks
     3. + each      extra per unit above "included"
     4. + waiting   time above "includedHours" x hourly rate
     5. x urgency   percentage on top (0.15 means +15%)
     6. rounded UP to the nearest "roundTo"
     7. never below "min"

   CUSTOM QUOTE (no price shown, office confirms it) when:
     - the customer picks an option marked  quote: true
     - a number goes above its  quoteOver
     - steps 1 to 4 add up to more than  quoteAbove
     - the service is marked  quoteOnly: true

   "saveAs" is the value written to errands.service_type. It uses the
   five values the page already saved, so runner matching sees nothing
   new. The exact service name is saved at the start of the description.

   After editing, open the page and check one fee. If there is a typing
   mistake in this file, the page says pricing could not load.
   ============================================================ */
(function () {

  /* ---------- Shared settings ---------- */
  var HOURLY = 250;                 // waiting / queuing / time-based rate per hour

  var URGENCY = [
    { label: 'Standard, within 24 hours', pct: 0 },
    { label: 'Today',                     pct: 0.15 },
    { label: 'Urgent, within 3 hours',    pct: 0.30 }
  ];

  var HOUSE_URGENCY = [
    { label: 'Within 2 weeks', pct: 0 },
    { label: 'Within 1 week',  pct: 0.15 },
    { label: 'Within 3 days',  pct: 0.30 }
  ];

  /* ---------- Reusable question builders ---------- */
  // Location questions: everyday words with kilometres in brackets.
  // Keep choices under about 30 characters so phones do not cut them off.
  // Each takes four extra charges, from the nearest choice to the furthest.
  function whereQuestion(label, choices, adds, extra) {
    var q = {
      id: 'distance', type: 'select', label: label, detail: 'DISTANCE',
      options: [
        { label: choices[0], add: adds[0] },
        { label: choices[1], add: adds[1] },
        { label: choices[2], add: adds[2] },
        { label: choices[3], add: adds[3] },
        { label: choices[4], quote: true }
      ]
    };
    for (var k in (extra || {})) q[k] = extra[k];
    return q;
  }

  // Errands done at one place: bank, office, shop
  function place(label, adds, extra) {
    return whereQuestion(label, [
      'CBD, short walk (under 1 km)',
      'Just outside town (1 to 4 km)',
      'Further estate (4 to 8 km)',
      'Outskirts (8 to 15 km)',
      'Over 15 km or another town'
    ], adds, extra);
  }

  // Errands where a rider picks up and drops off
  function trip(label, adds, extra) {
    return whereQuestion(label, [
      'Same area/CBD (under 1 km)',
      'Short ride (1 to 4 km)',
      'Longer ride (4 to 8 km)',
      'Across town (8 to 15 km)',
      'Over 15 km or another town'
    ], adds, extra);
  }

  function queue(label, includedHours, extra) {
    var q = {
      id: 'queue', type: 'select', label: label, detail: 'QUEUE TIME',
      includedHours: includedHours, perHour: HOURLY,
      options: [
        { label: 'Under 30 minutes', hours: 0.5 },
        { label: 'About 1 hour',     hours: 1 },
        { label: 'About 2 hours',    hours: 2 },
        { label: 'About 3 hours',    hours: 3 },
        { label: 'More than 3 hours', quote: true }
      ]
    };
    for (var k in (extra || {})) q[k] = extra[k];
    return q;
  }

  var CUSTOM = { id: 'custom', type: 'check', label: 'This job is unusual or complicated. Send me a custom quote instead.', detail: 'CUSTOM QUOTE REQUESTED', quote: true };

  var ITEMS_PAID = 'Items are paid for separately, directly to the shop or seller. Their cost is not part of the RME service fee.';

  window.RME_PRICING = {
    currency: 'KES',
    roundTo: 10,
    urgency: URGENCY,

    // false = quote requests are saved but no runner is alerted until the office prices them
    dispatchQuoteRequests: false,

    services: {

      'Shop verification': {
        saveAs: 'General', base: 150, min: 150, quoteAbove: 700,
        questions: [
          { id: 'shop', type: 'text', label: 'Shop name and location', placeholder: 'e.g. Shop name, building, street', detail: 'SHOP', required: true },
          { id: 'shops', type: 'count', label: 'Number of shops to check', min: 1, value: 1, included: 1, each: 100, quoteOver: 5, detail: 'SHOPS' },
          { id: 'check', type: 'select', label: 'What should the runner check?', detail: 'CHECK', options: [
            { label: 'That the shop exists and is open', add: 0 },
            { label: 'Stock and prices, with photos',    add: 50 },
            { label: 'Detailed check with a video call', add: 100 }
          ] },
          place('Where is the shop?', [0, 50, 100, 150])
        ]
      },

      'Banking errands': {
        saveAs: 'General', base: 350, min: 350, quoteAbove: 1200,
        notice: 'Bank charges and any money being paid in are not part of the service fee.',
        questions: [
          { id: 'task', type: 'text', label: 'Bank, branch and task', placeholder: 'e.g. KCB Moi Avenue, collect statement', detail: 'TASK', required: true },
          { id: 'tasks', type: 'count', label: 'Number of banking tasks', min: 1, value: 1, included: 1, each: 80, quoteOver: 5, detail: 'TASKS' },
          { id: 'branches', type: 'count', label: 'Extra banks or branches', min: 0, value: 0, included: 0, each: 100, quoteOver: 4, detail: 'EXTRA STOPS' },
          place('Where is the bank?', [0, 50, 100, 200]),
          queue('Expected queuing time', 0.5)
        ]
      },

      'Government office errands': {
        saveAs: 'General', base: 400, min: 400, quoteAbove: 1500,
        notice: 'Official government fees are not part of the service fee. Pay them separately to the relevant office.',
        questions: [
          { id: 'task', type: 'text', label: 'Office and what needs doing', placeholder: 'e.g. Huduma Centre, collect a certificate', detail: 'TASK', required: true },
          { id: 'kind', type: 'select', label: 'Type of errand', detail: 'TYPE', options: [
            { label: 'Drop off or collect',           add: 0 },
            { label: 'Follow up or make an enquiry',  add: 50 },
            { label: 'Application with forms',        add: 150 }
          ] },
          { id: 'offices', type: 'count', label: 'Extra offices to visit', min: 0, value: 0, included: 0, each: 120, quoteOver: 3, detail: 'EXTRA OFFICES' },
          place('Where is the office?', [0, 50, 100, 200]),
          queue('Expected queuing time', 0.5)
        ]
      },

      'Pharmacy runs': {
        saveAs: 'Shopping', base: 250, min: 250, quoteAbove: 800,
        notice: 'Medicine is paid for separately, directly to the pharmacy. Its cost is not part of the RME service fee.',
        questions: [
          { id: 'list', type: 'textarea', label: 'Medicine or items needed', placeholder: 'Names, quantities and preferred pharmacy', detail: 'LIST', required: true },
          { id: 'items', type: 'select', label: 'Number of items', detail: 'ITEMS', options: [
            { label: '1 to 3',      add: 0 },
            { label: '4 to 8',      add: 50 },
            { label: 'More than 8', add: 120 }
          ] },
          { id: 'rx', type: 'select', label: 'Prescription needed?', detail: 'PRESCRIPTION', options: [
            { label: 'No',  add: 0 },
            { label: 'Yes', add: 50 }
          ] },
          { id: 'stops', type: 'count', label: 'Extra pharmacies', min: 0, value: 0, included: 0, each: 80, quoteOver: 3, detail: 'EXTRA STOPS' },
          trip('How far is the delivery from the pharmacy?', [0, 50, 150, 250])
        ]
      },

      'Bill payments': {
        saveAs: 'General', base: 350, min: 350, quoteAbove: 900,
        notice: 'The bill amount and any transaction charges are not part of the service fee.',
        questions: [
          { id: 'bill', type: 'text', label: 'Which bills?', placeholder: 'e.g. Water, electricity, school fees', detail: 'BILLS', required: true },
          { id: 'bills', type: 'count', label: 'Number of bills', min: 1, value: 1, included: 1, each: 50, quoteOver: 10, detail: 'COUNT' },
          { id: 'method', type: 'select', label: 'How must they be paid?', detail: 'METHOD', options: [
            { label: 'M-Pesa or online',   add: 0 },
            { label: 'In person at an office', add: 50 }
          ] },
          place('Where is the payment office?', [0, 30, 80, 150], { showIf: { id: 'method', is: 'In person at an office' } }),
          queue('Expected queuing time', 0.5, { showIf: { id: 'method', is: 'In person at an office' } })
        ]
      },

      'Document collection and delivery': {
        saveAs: 'Pick-up & Drop-off', base: 300, min: 300, quoteAbove: 900,
        questions: [
          { id: 'from', type: 'text', label: 'Pick-up point', placeholder: 'Building, office or room number', detail: 'FROM', required: true },
          { id: 'to', type: 'text', label: 'Drop-off point', placeholder: "Receiver's building and area", detail: 'TO', required: true },
          { id: 'docs', type: 'count', label: 'Number of documents or envelopes', min: 1, value: 1, included: 3, each: 20, quoteOver: 20, detail: 'DOCUMENTS' },
          { id: 'stops', type: 'count', label: 'Additional stops', min: 0, value: 0, included: 0, each: 80, quoteOver: 4, detail: 'EXTRA STOPS' },
          { id: 'handling', type: 'select', label: 'Handling', detail: 'HANDLING', options: [
            { label: 'Collect and deliver only',          add: 0 },
            { label: 'Needs signing, stamping or waiting', add: 100 }
          ] },
          trip('How far is the drop-off from the pick-up?', [0, 50, 150, 250])
        ]
      },

      'Parcel pickup and delivery': {
        saveAs: 'Pick-up & Drop-off', base: 100, min: 100, quoteAbove: 600,
        questions: [
          { id: 'from', type: 'text', label: 'Pick-up point', placeholder: 'Building, shop or room number', detail: 'FROM', required: true },
          { id: 'to', type: 'text', label: 'Drop-off point', placeholder: "Receiver's apartment and area", detail: 'TO', required: true },
          { id: 'parcels', type: 'count', label: 'Number of parcels', min: 1, value: 1, included: 1, each: 30, quoteOver: 10, detail: 'PARCELS' },
          { id: 'size', type: 'select', label: 'Parcel size', detail: 'SIZE', options: [
            { label: 'Small, fits in a backpack',  add: 0 },
            { label: 'Medium, a box or large bag', add: 50 },
            { label: 'Bulky or very heavy',        quote: true }
          ] },
          { id: 'stops', type: 'count', label: 'Additional stops', min: 0, value: 0, included: 0, each: 60, quoteOver: 4, detail: 'EXTRA STOPS' },
          trip('How far is the drop-off from the pick-up?', [0, 50, 120, 200])
        ]
      },

      'Supermarket shopping': {
        saveAs: 'Shopping', base: 350, min: 350, quoteAbove: 1200,
        notice: ITEMS_PAID,
        questions: [
          { id: 'list', type: 'textarea', label: 'Shopping list', placeholder: 'Items, brands, sizes and preferred supermarket', detail: 'LIST', required: true },
          { id: 'items', type: 'select', label: 'Number of items', detail: 'ITEMS', options: [
            { label: 'Up to 10', add: 0 },
            { label: '11 to 25', add: 50 },
            { label: '26 to 50', add: 150 },
            { label: 'Over 50',  add: 250 }
          ] },
          { id: 'stops', type: 'count', label: 'Extra supermarkets', min: 0, value: 0, included: 0, each: 100, quoteOver: 3, detail: 'EXTRA STOPS' },
          trip('How far is the delivery from the supermarket?', [0, 30, 80, 150]),
          { id: 'bulky', type: 'check', label: 'Includes heavy or bulky items (e.g. water, flour bales)', detail: 'HEAVY ITEMS', add: 100 }
        ]
      },

      'Grocery shopping': {
        saveAs: 'Shopping', base: 450, min: 450, quoteAbove: 1800,
        notice: ITEMS_PAID,
        questions: [
          { id: 'list', type: 'textarea', label: 'Grocery list', placeholder: 'Items, quantities and preferred market or shop', detail: 'LIST', required: true },
          { id: 'items', type: 'select', label: 'Number of items', detail: 'ITEMS', options: [
            { label: 'Up to 10', add: 0 },
            { label: '11 to 25', add: 100 },
            { label: '26 to 50', add: 200 },
            { label: 'Over 50',  add: 350 }
          ] },
          { id: 'stops', type: 'count', label: 'Extra markets or shops', min: 0, value: 0, included: 0, each: 100, quoteOver: 4, detail: 'EXTRA STOPS' },
          trip('How far is the delivery from the market?', [0, 50, 150, 250]),
          { id: 'bulky', type: 'check', label: 'Includes heavy or bulky items', detail: 'HEAVY ITEMS', add: 150 }
        ]
      },

      'Gift shopping': {
        saveAs: 'Shopping', base: 350, min: 350, quoteAbove: 1500,
        notice: ITEMS_PAID,
        questions: [
          { id: 'list', type: 'textarea', label: 'Gift details', placeholder: 'Who it is for, ideas, colours, sizes, item budget', detail: 'LIST', required: true },
          { id: 'items', type: 'select', label: 'Number of gifts', detail: 'GIFTS', options: [
            { label: '1 to 2',      add: 0 },
            { label: '3 to 5',      add: 100 },
            { label: '6 or more',   add: 200 }
          ] },
          { id: 'choose', type: 'select', label: 'Choosing the gift', detail: 'CHOICE', options: [
            { label: 'I know what I want and where', add: 0 },
            { label: 'Runner finds and suggests options', add: 150 }
          ] },
          { id: 'stops', type: 'count', label: 'Extra shops', min: 0, value: 0, included: 0, each: 100, quoteOver: 4, detail: 'EXTRA STOPS' },
          trip('How far is the delivery from the shop?', [0, 50, 100, 200]),
          { id: 'wrap', type: 'check', label: 'Arrange gift wrapping (wrapping cost paid separately)', detail: 'WRAPPING', add: 100 }
        ]
      },

      'Personal and market shopping': {
        saveAs: 'Shopping', base: 500, min: 500, quoteAbove: 2000,
        notice: ITEMS_PAID,
        questions: [
          { id: 'list', type: 'textarea', label: 'Item specifications', placeholder: 'List items: brands, wig styles, lengths, colours...', detail: 'LIST', required: true },
          { id: 'items', type: 'select', label: 'Number of items', detail: 'ITEMS', options: [
            { label: 'Up to 5',  add: 0 },
            { label: '6 to 15',  add: 150 },
            { label: '16 to 30', add: 350 },
            { label: 'Over 30',  add: 700 }
          ] },
          { id: 'effort', type: 'select', label: 'Type of shopping', detail: 'TYPE', options: [
            { label: 'Straightforward list',                 add: 0 },
            { label: 'Comparing, choosing or negotiating',   add: 250 },
            { label: 'Bulk or wholesale sourcing',           add: 500 }
          ] },
          { id: 'stops', type: 'count', label: 'Extra markets or areas', min: 0, value: 0, included: 0, each: 200, quoteOver: 4, detail: 'EXTRA STOPS' },
          trip('How far is the delivery from the market?', [0, 50, 150, 300]),
          CUSTOM
        ]
      },

      'Finding specific items': {
        saveAs: 'Shopping', base: 150, min: 150, quoteAbove: 1500,
        notice: ITEMS_PAID,
        questions: [
          { id: 'list', type: 'textarea', label: 'What should we find?', placeholder: 'Describe the item: brand, model, size, colour', detail: 'LIST', required: true },
          { id: 'items', type: 'count', label: 'Number of different items', min: 1, value: 1, included: 1, each: 80, quoteOver: 8, detail: 'ITEMS' },
          { id: 'search', type: 'select', label: 'How hard is it to find?', detail: 'SEARCH', options: [
            { label: 'I know the shop, confirm it is there', add: 0 },
            { label: 'Check several shops',                  add: 200 },
            { label: 'Rare or specialised item',             add: 500 }
          ] },
          { id: 'stops', type: 'count', label: 'Extra areas to search', min: 0, value: 0, included: 0, each: 100, quoteOver: 4, detail: 'EXTRA AREAS' },
          { id: 'next', type: 'select', label: 'When it is found', detail: 'THEN', options: [
            { label: 'Send me photos and the price', add: 0 },
            { label: 'Buy it and deliver it',        add: 100 }
          ] },
          trip('How far is the delivery from the shop?', [0, 50, 120, 220], { showIf: { id: 'next', is: 'Buy it and deliver it' } }),
          CUSTOM
        ]
      },

      'Parcel consolidation': {
        saveAs: 'Pick-up & Drop-off', base: 200, min: 200, quoteAbove: 900,
        questions: [
          { id: 'from', type: 'textarea', label: 'Where are the parcels?', placeholder: 'List each pick-up point', detail: 'FROM', required: true },
          { id: 'to', type: 'text', label: 'Final drop-off or dispatch point', placeholder: 'Address, courier office or sacco stage', detail: 'TO', required: true },
          { id: 'parcels', type: 'count', label: 'Number of parcels', min: 2, value: 2, included: 2, each: 40, quoteOver: 15, detail: 'PARCELS' },
          { id: 'points', type: 'count', label: 'Number of pick-up points', min: 1, value: 1, included: 1, each: 60, quoteOver: 6, detail: 'PICK-UP POINTS' },
          trip('How far is the final drop-off?', [0, 50, 100, 200]),
          { id: 'repack', type: 'check', label: 'Repack into one package (packaging cost paid separately)', detail: 'REPACKING', add: 100 }
        ],
        notice: 'Courier or sacco shipping charges are not part of the service fee.'
      },

      'House hunting': {
        saveAs: 'House Hunting', base: 2000, min: 2000, quoteAbove: 5000,
        urgency: HOUSE_URGENCY,
        mobilisation: 1000,         // deducted from the service fee, non-refundable
        houseHunting: true,         // shows terms, budget warning and policy tick box
        questions: [
          { id: 'area', type: 'text', label: 'Target neighborhoods', placeholder: 'e.g. Kilimani, Lavington, Westlands', detail: 'AREAS', required: true },
          { id: 'areas', type: 'count', label: 'Number of neighborhoods', min: 1, value: 1, included: 1, each: 500, quoteOver: 4, detail: 'AREA COUNT' },
          { id: 'bedrooms', type: 'select', label: 'Bedrooms', detail: 'BEDS', preselect: true, options: [
            { label: 'Bedsitter',   add: 0 },
            { label: '1 Bedroom',   add: 300 },
            { label: '2 Bedrooms',  add: 700 },
            { label: '3+ Bedrooms', add: 1200 }
          ] },
          { id: 'rent', type: 'number', label: 'Max rent budget (KES)', placeholder: 'e.g. 45000', detail: 'RENT' },
          CUSTOM
        ]
      },

      'Property management': {
        saveAs: 'Property Management', quoteOnly: true,
        questions: [
          { id: 'mgmt', type: 'select', label: 'Management request', detail: 'MGMT', preselect: true, options: [
            { label: 'Utility Bill Payment' },
            { label: 'Property Inspection' },
            { label: 'Tenant/Landlord Support' },
            { label: 'Repairs Oversight' }
          ] },
          { id: 'address', type: 'text', label: 'Property address', placeholder: 'Building name, apartment number', detail: 'ADDRESS', required: true }
        ]
      },

      'General errands': {
        saveAs: 'General', base: 0, min: 250, quoteAbove: 1500,
        questions: [
          { id: 'task', type: 'textarea', label: 'What needs doing?', placeholder: 'Describe the errand and where it happens', detail: 'TASK', required: true },
                  { id: 'hours', type: 'count', label: 'Estimated hours', min: 1, step: 0.5, value: 1, included: 0, each: HOURLY, quoteOver: 6, detail: 'HOURS' },
          { id: 'stops', type: 'count', label: 'Additional stops', min: 0, value: 0, included: 0, each: 80, quoteOver: 4, detail: 'EXTRA STOPS' },
          place('Where is the errand?', [0, 50, 150, 250]),
          CUSTOM
        ]
      },

      'Waiting and queuing': {
        saveAs: 'General', base: 0, min: 250,
        questions: [
          { id: 'where', type: 'text', label: 'Where and what for?', placeholder: 'e.g. Queue at Huduma Centre, Eldoret', detail: 'WHERE', required: true },
          { id: 'hours', type: 'count', label: 'Hours of waiting', min: 1, step: 0.5, value: 1, included: 0, each: HOURLY, quoteOver: 8, detail: 'HOURS' }
        ]
      }
    },

    /* Order of the services in the drop-down */
    order: [
      'Shop verification', 'Banking errands', 'Government office errands', 'Pharmacy runs',
      'Bill payments', 'Document collection and delivery', 'Parcel pickup and delivery',
      'Supermarket shopping', 'Grocery shopping', 'Gift shopping', 'Personal and market shopping',
      'Finding specific items', 'Parcel consolidation', 'House hunting', 'Property management',
      'General errands', 'Waiting and queuing'
    ]
  };
})();
