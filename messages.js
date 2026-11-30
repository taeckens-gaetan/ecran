/* Messages affichés sur l'écran du salon. Liste vide = rien d'affiché.
   Format : {"texte": "...", "du": "AAAA-MM-JJ", "au": "AAAA-MM-JJ"}  (du / au facultatifs)
   Exemples :
     {"texte": "Joyeuses fêtes de fin d'année !", "du": "2026-12-15", "au": "2027-01-02"},
     {"texte": "Bientôt : une prothésiste ongulaire", "du": "2026-12-01"}
   Plusieurs messages actifs : ils défilent toutes les 10 secondes. */
afficherMessages([
  {"texte": "Notre salon peut accueillir une prothésiste ongulaire : un poste est à louer, venez en parler avec Soizic !"},
  {"texte": "Joyeuses fêtes !", "du": "2026-12-15", "au": "2027-01-02"}
]);
