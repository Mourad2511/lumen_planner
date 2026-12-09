/* Lumen — starting data for a brand-new planner.
   No personal or fictional entries: only structure (categories, sections, bill templates
   at 0) plus a few generic rules and a guide page. Empty areas show one-click suggestions. */
(function () {
  const { U } = App;

  App.seed = function (forceLang) {
    const nav = (navigator.language || 'en').toLowerCase();
    const lang = forceLang || (nav.startsWith('fr') ? 'fr' : 'en');
    const fr = lang === 'fr';
    const L = (e, f) => (fr ? f : e);
    const id = U.uid;
    const week = (v) => { const o = {}; for (let i = 0; i < 7; i++) o[i] = typeof v === 'function' ? v(i) : v; return o; };

    const cats = [
      { id: 'groceries', name: L('Groceries', 'Courses'), color: '#6f9e6a' },
      { id: 'rent', name: L('Rent & housing', 'Loyer & logement'), color: '#4a76c9' },
      { id: 'transport', name: L('Transport', 'Transport'), color: '#e98b4b' },
      { id: 'bills', name: L('Bills & subscriptions', 'Factures & abonnements'), color: '#7b5cd6' },
      { id: 'loans', name: L('Loans & credit cards', 'Crédits & cartes'), color: '#3fa7a0' },
      { id: 'fun', name: L('Fun & going out', 'Loisirs & sorties'), color: '#e06d9a' },
      { id: 'clothes', name: L('Clothes', 'Vêtements'), color: '#d9b13b' },
      { id: 'other', name: L('Other', 'Autre'), color: '#9a948b' },
    ];
    // bill templates: amounts at 0, the person sets their own
    const bill = (name, day, cat) => ({ id: id(), name, amount: 0, day, cat });

    return {
      v: 2,
      profile: {
        name: '', emoji: '🌿', lang, theme: 'light', currency: fr ? 'EUR' : 'USD',
        waterGoal: 8, fitGoal: 150, timer: { focus: 25, short: 5, long: 15 }, onboarded: false,
      },
      dayLabels: week(''),
      schedule: week(() => []),
      trackers: [], habits: [], checks: {}, water: {}, mood: {}, energy: {},
      reminders: [], intentions: [], notes: {},
      events: [], tasks: [], workouts: [],
      care: {
        sections: [
          { id: 'morning', name: L('Morning', 'Matin'), color: '#e9833f' },
          { id: 'night', name: L('Evening', 'Soir'), color: '#e08ea0' },
        ],
        dayNames: week(''),
        routines: week(() => ({})),
      },
      products: [],
      productCats: fr ? ['Visage', 'Corps', 'Cheveux', 'Barbe & rasage', 'Hygiène'] : ['Face', 'Body', 'Hair', 'Beard & shaving', 'Hygiene'],
      groceryLists: [], meals: {},
      money: {
        cats,
        incomes: [{ id: id(), name: L('Salary', 'Salaire'), amount: 0 }],
        bills: [
          bill(L('Rent', 'Loyer'), 1, 'rent'),
          bill(L('Electricity', 'Électricité'), 5, 'bills'),
          bill('Internet', 10, 'bills'),
          bill(L('Phone', 'Téléphone'), 10, 'bills'),
          bill(L('Insurance', 'Assurance'), 15, 'other'),
        ],
        paid: {}, expenses: [],
      },
      pages: [{
        id: id(), title: L('Welcome to your notebook ✨', 'Bienvenue dans ton carnet ✨'), updated: Date.now(), ink: '', paper: 'lined',
        html: fr
          ? '<p>Écris, mets en forme, et <b>dessine</b> par-dessus avec le crayon, le surligneur et la gomme.</p><ol><li>Choisis <b>Crayon</b> en haut</li><li>Dessine directement sur la page</li><li>Reviens sur <b>Texte</b> pour écrire</li></ol><p>Tu peux supprimer cette page via le bouton ⋯</p>'
          : '<p>Write, format, and <b>draw</b> on top with the pencil, marker and eraser.</p><ol><li>Pick <b>Pencil</b> above</li><li>Draw right on the page</li><li>Switch back to <b>Type</b> to write</li></ol><p>You can delete this page with the ⋯ button.</p>',
      }],
      rules: [
        { id: id(), text: L('Never miss twice.', 'Ne jamais rater deux fois.'), why: L('One off day is life. Two is a new habit.', 'Un jour off, c’est la vie. Deux, c’est une nouvelle habitude.') },
        { id: id(), text: L('Phone stays out of the bedroom.', 'Le téléphone reste hors de la chambre.'), why: L('Better sleep, calmer mornings.', 'Meilleur sommeil, matins plus calmes.') },
        { id: id(), text: L('Water before coffee.', 'De l’eau avant le café.'), why: '' },
        { id: id(), text: L('Move every day, even 10 minutes.', 'Bouger chaque jour, même 10 minutes.'), why: L('Consistency beats intensity.', 'La régularité bat l’intensité.') },
        { id: id(), text: L('If it takes less than 2 minutes, do it now.', 'Si ça prend moins de 2 minutes, fais-le maintenant.'), why: '' },
        { id: id(), text: L('Done is better than perfect.', 'Fait vaut mieux que parfait.'), why: '' },
      ],
    };
  };
})();
