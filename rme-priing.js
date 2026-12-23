/* ============================================================
   RUN ME AN ERRAND: EXTRA SERVICES FOR BUSINESS ACCOUNTS
   ------------------------------------------------------------
   Upload this file next to rme-pricing.js. It ADDS services to the
   business pages only. Nothing in rme-pricing.js is changed, so the
   individual pages are not affected.

   Every service here is a CUSTOM QUOTE: no price is shown, the request
   is saved, and the office prices it in the admin page (Business
   payments, Quotes to price). When you want a fixed price for one of
   them, copy a priced service from rme-pricing.js and replace it here.

   "saveAs" must stay one of: General, Shopping, Pick-up & Drop-off.
   To remove a service, delete its block and its name in CATS inside
   business-dashboard.html and business-post-errands.html.
   ============================================================ */
(function () {
  var P = window.RME_PRICING;
  if (!P || !P.services) return;

  function T(id, label, ph, detail, req) { return { id: id, type: 'text', label: label, placeholder: ph, detail: detail, required: req !== false }; }
  function A(id, label, ph, detail, req) { return { id: id, type: 'textarea', label: label, placeholder: ph, detail: detail, required: req !== false }; }
  function S(id, label, detail, opts) {
    return { id: id, type: 'select', label: label, detail: detail, preselect: true,
      options: opts.map(function (o) { return { label: o }; }) };
  }
  var FEES = 'Our office reviews the request and confirms your fee before you pay. Government, court and third-party fees are paid separately.';
  var ITEMS = 'Our office confirms your fee before you pay. The cost of items is paid separately, directly to the seller.';

  var add = {

    'Custom errand': { saveAs: 'General', notice: 'Tell us what you need. Our office reviews the request and confirms your fee before you pay.',
      questions: [
        A('task', 'What do you need done?', 'Describe the errand, step by step if you can', 'TASK'),
        T('where', 'Where does it happen?', 'Building, street and town', 'PLACE'),
        S('involves', 'Does it involve documents or money?', 'INVOLVES', ['Neither', 'Documents', 'Money or payments', 'Both'])
      ] },

    'Staff errands': { saveAs: 'General', notice: 'Errands for your team members, such as collecting or delivering personal items. ' + FEES,
      questions: [
        A('task', 'What does your staff member need?', 'Who it is for and what is needed', 'TASK'),
        T('where', 'Where does it happen?', 'Building, street and town', 'PLACE'),
        S('kind', 'Type of errand', 'TYPE', ['Pick-up or delivery', 'Shopping', 'Queue or payment', 'Other'])
      ] },

    'Recurring routes': { saveAs: 'Pick-up & Drop-off', notice: 'For daily or weekly runs. We agree a fixed arrangement for the route. ' + FEES,
      questions: [
        A('route', 'Describe the route', 'Where from, where to, what is carried', 'ROUTE'),
        S('often', 'How often?', 'OFTEN', ['Daily', 'A few times a week', 'Weekly', 'Monthly']),
        T('start', 'When should it start?', 'e.g. Monday 5 January', 'START', false)
      ] },

    'Court and legal filing runs': { saveAs: 'General', notice: FEES,
      questions: [
        T('office', 'Court, registry or office', 'e.g. Milimani Law Courts, Registry', 'OFFICE'),
        A('task', 'What needs to be filed, served or collected?', 'Document type and case reference', 'TASK'),
        S('kind', 'Type', 'TYPE', ['File documents', 'Serve documents', 'Collect documents', 'Follow up on a matter'])
      ] },

    'Stamping and notarisation': { saveAs: 'General', notice: FEES,
      questions: [
        A('task', 'What needs stamping, certifying or witnessing?', 'Document type and number of copies', 'TASK'),
        S('kind', 'Service', 'SERVICE', ['Commissioner for Oaths', 'Notary public', 'Stamp duty', 'Certified copies'])
      ] },

    'Business permits and licences': { saveAs: 'General', notice: FEES,
      questions: [
        T('office', 'County or agency', 'e.g. Nairobi County, KEBS, NEMA', 'OFFICE'),
        A('task', 'Which permit or licence?', 'New, renewal or follow-up, and the business name', 'TASK'),
        S('kind', 'Type', 'TYPE', ['New application', 'Renewal', 'Follow up', 'Collection'])
      ] },

    'Tax and KRA errands': { saveAs: 'General', notice: FEES,
      questions: [
        A('task', 'What needs doing?', 'e.g. collect a certificate, submit forms, follow up a PIN', 'TASK'),
        T('office', 'Office or branch', 'e.g. KRA Times Tower', 'OFFICE', false)
      ] },

    'Office supplies': { saveAs: 'Shopping', notice: ITEMS,
      questions: [
        A('list', 'Supplies needed', 'Items, brands, quantities and preferred shop', 'LIST'),
        T('where', 'Deliver to', 'Office address', 'DELIVER TO'),
        S('size', 'Roughly how big is the order?', 'SIZE', ['A few items', 'A full restock', 'Bulky or heavy'])
      ] },

    'Printing and binding': { saveAs: 'General', notice: 'Printing, copying, binding and lamination, collected and delivered. ' + FEES,
      questions: [
        A('task', 'What needs printing or binding?', 'Pages, copies, colour or black and white, binding type', 'TASK'),
        T('shop', 'Preferred print shop', 'Or leave blank and we will choose', 'SHOP', false),
        T('where', 'Deliver to', 'Office address', 'DELIVER TO')
      ] },

    'Supplier pick-ups': { saveAs: 'Pick-up & Drop-off', notice: 'Collecting stock, samples or materials from a supplier. ' + FEES,
      questions: [
        T('from', 'Supplier and pick-up point', 'Name, building and area', 'FROM'),
        T('to', 'Deliver to', 'Your shop, office or warehouse', 'TO'),
        A('goods', 'What is being collected?', 'Items, number of packages, size and weight', 'GOODS'),
        S('size', 'Size', 'SIZE', ['Fits in a bag', 'A few boxes', 'Bulky or heavy'])
      ] },

    'Event and catering runs': { saveAs: 'Shopping', notice: ITEMS,
      questions: [
        A('task', 'What is needed for the event?', 'Items, quantities, date and time', 'TASK'),
        T('where', 'Event venue', 'Venue and area', 'VENUE'),
        T('when', 'Needed by', 'Date and time', 'NEEDED BY')
      ] },

    'Site visits with photos': { saveAs: 'General', notice: FEES,
      questions: [
        T('where', 'Site or premises address', 'Building, street and town', 'SITE'),
        A('task', 'What should the runner check?', 'e.g. is a site open, progress on works, condition of a unit', 'CHECK'),
        S('report', 'How do you want the report?', 'REPORT', ['Photos by WhatsApp', 'Photos and a short written report', 'Live video call'])
      ] },

    'Market price surveys': { saveAs: 'General', notice: FEES,
      questions: [
        A('task', 'What should we find out?', 'Products, brands and sizes to price', 'TASK'),
        T('where', 'Markets or shops', 'Areas or shops to visit', 'WHERE'),
        S('report', 'Report format', 'REPORT', ['Photos and prices by WhatsApp', 'Prices in a spreadsheet'])
      ] },

    'Vehicle licensing and insurance': { saveAs: 'General', notice: FEES,
      questions: [
        A('task', 'What does the vehicle need?', 'e.g. NTSA inspection, insurance renewal, logbook, service booking', 'TASK'),
        T('plates', 'Number of vehicles', 'e.g. 3 vehicles', 'VEHICLES', false)
      ] },

    'Cleaning services': { saveAs: 'General', notice: 'Cleaning for offices, shops and homes. Our office confirms the fee before you pay.',
      questions: [
        T('where', 'Where is the cleaning?', 'Building, street and town', 'PLACE'),
        S('kind', 'Type of cleaning', 'TYPE', ['Office', 'Shop or retail space', 'Home or apartment', 'Deep clean or after construction']),
        A('task', 'Size and what needs cleaning', 'Number of rooms or floor area, and any special needs', 'DETAILS')
      ] },

    'Repairs and handyman': { saveAs: 'General', notice: 'Our office confirms the fee before you pay. Materials are paid separately.',
      questions: [
        T('where', 'Where is the job?', 'Building, street and town', 'PLACE'),
        S('kind', 'Type of work', 'TYPE', ['Plumbing', 'Electrical', 'Carpentry', 'Painting', 'Other repairs']),
        A('task', 'What needs fixing?', 'Describe the problem', 'DETAILS')
      ] }
  };

  for (var name in add) {
    add[name].quoteOnly = true;
    P.services[name] = add[name];
    if (P.order.indexOf(name) < 0) P.order.push(name);
  }
})();
