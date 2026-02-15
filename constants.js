export const PHASES = {
  LOBBY: 'lobby',
  SEATING: 'seating',
  ROLE_SELECTION: 'roleSelection',
  NIGHT: 'night',
  DISCUSSION: 'discussion',
  VOTING: 'voting',
  RESULTS: 'results'
};

// All roles organized by expansion and team
export const ROLES = {
  werewolf_base: [
      { name: 'Doppelganger', team: 'special', expansion: 'Base' },
      { name: 'Werewolf', team: 'werewolf', expansion: 'Base' },
      { name: 'Minion', team: 'werewolf', expansion: 'Base' },
      { name: 'Mason', team: 'village', expansion: 'Base' },
      { name: 'Seer', team: 'village', expansion: 'Base' },
      { name: 'Robber', team: 'village', expansion: 'Base' },
      { name: 'Troublemaker', team: 'village', expansion: 'Base' },
      { name: 'Drunk', team: 'village', expansion: 'Base' },
      { name: 'Insomniac', team: 'village', expansion: 'Base' },
      { name: 'Hunter', team: 'village', expansion: 'Base' },
      { name: 'Tanner', team: 'independent', expansion: 'Base' },
      { name: 'Villager', team: 'village', expansion: 'Base' }
  ],
  
  daybreak: [
      { name: 'Sentinel', team: 'village', expansion: 'Daybreak' },
      { name: 'Apprentice Seer', team: 'village', expansion: 'Daybreak' },
      { name: 'Paranormal Investigator', team: 'special', expansion: 'Daybreak' },
      { name: 'Witch', team: 'village', expansion: 'Daybreak' },
      { name: 'Village Idiot', team: 'village', expansion: 'Daybreak' },
      { name: 'Revealer', team: 'village', expansion: 'Daybreak' },
      { name: 'Curator', team: 'village', expansion: 'Daybreak' },
      { name: 'Bodyguard', team: 'village', expansion: 'Daybreak' },
      { name: 'Alpha Wolf', team: 'werewolf', expansion: 'Daybreak' },
      { name: 'Mystic Wolf', team: 'werewolf', expansion: 'Daybreak' },
      { name: 'Dream Wolf', team: 'werewolf', expansion: 'Daybreak' }
  ],
  
  vampire: [
      { name: 'Copycat', team: 'special', expansion: 'Vampire' },
      { name: 'Vampire', team: 'vampire', expansion: 'Vampire' },
      { name: 'Master', team: 'vampire', expansion: 'Vampire' },
      { name: 'Count', team: 'vampire', expansion: 'Vampire' },
      { name: 'Renfield', team: 'vampire', expansion: 'Vampire' },
      { name: 'Cupid', team: 'village', expansion: 'Vampire' },
      { name: 'Diseased', team: 'village', expansion: 'Vampire' },
      { name: 'Instigator', team: 'village', expansion: 'Vampire' },
      { name: 'Priest', team: 'village', expansion: 'Vampire' },
      { name: 'Assassin', team: 'village', expansion: 'Vampire' },
      { name: 'Apprentice Assassin', team: 'village', expansion: 'Vampire' },
      { name: 'Marksman', team: 'village', expansion: 'Vampire' },
      { name: 'Pickpocket', team: 'village', expansion: 'Vampire' },
      { name: 'Gremlin', team: 'village', expansion: 'Vampire' }
  ],
  
  alien: [
      { name: 'Psychic', team: 'village', expansion: 'Alien' },
      { name: 'Exposer', team: 'village', expansion: 'Alien' },
      { name: 'Mortician', team: 'independent', expansion: 'Alien' }
  ],
  
  bonus: [
      { name: 'Aura Seer', team: 'village', expansion: 'Bonus' },
      { name: 'Prince', team: 'village', expansion: 'Bonus' },
      { name: 'Cursed', team: 'special', expansion: 'Bonus' },
      { name: 'Apprentice Tanner', team: 'independent', expansion: 'Bonus' },
      { name: 'Beholder', team: 'village', expansion: 'Bonus' },
      { name: 'Squire', team: 'werewolf', expansion: 'Bonus' },
      { name: 'Thing', team: 'village', expansion: 'Bonus' },
      { name: 'Nostradamus', team: 'special', expansion: 'Bonus' }
  ]
};

// Flatten all roles into single array
export const ALL_ROLES = [
  ...ROLES.werewolf_base,
  ...ROLES.daybreak,
  ...ROLES.vampire,
  ...ROLES.alien,
  ...ROLES.bonus
];

// Team colors
export const TEAM_COLORS = {
  village: '#10b981',      // Green
  werewolf: '#ef4444',     // Red
  vampire: '#a855f7',      // Purple
  independent: '#f59e0b',  // Orange
  special: '#3b82f6'       // Blue
};

// Complete role descriptions from PDF
export const ROLE_INFO = {
  // ONE NIGHT ULTIMATE WEREWOLF - BASE
  'Doppelganger': 'Wakes up first and views another player\'s card. Becomes that role and immediately performs their action. If the viewed role wakes up later, the Doppelgänger also wakes with them.',
  
  'Werewolf': 'Wakes up with other werewolves to see who else is a werewolf. If alone, may look at one center card. Wins if no werewolves die.',
  
  'Minion': 'Wakes up to see who the werewolves are, but werewolves don\'t see the Minion. Wins if no werewolves die, even if the Minion dies. If no werewolves, must ensure anyone other than themselves dies.',
  
  'Mason': 'There must be two Masons. Both wake up together and see each other. If you don\'t see another Mason, the other Mason card is in the center.',
  
  'Seer': 'May look at another player\'s card OR two cards in the center.',
  
  'Robber': 'May swap your card with another player\'s card, then look at your new card. You are now that new role.',
  
  'Troublemaker': 'May swap cards between two other players without looking at them. Those players are now their new roles.',
  
  'Drunk': 'Must exchange your card with a center card without looking at your new card. You don\'t know your new role.',
  
  'Insomniac': 'Wakes up at the end of the night and looks at your card to see if it changed.',
  
  'Hunter': 'If you die, the person you voted for also dies.',
  
  'Tanner': 'Only wins if you die. If the Tanner wins, no other team wins.',
  
  'Villager': 'No special abilities. Wins with the village team if a werewolf dies.',
  
  // ONE NIGHT ULTIMATE WEREWOLF DAYBREAK
  'Sentinel': 'Places a Shield Token on any player\'s card (not your own). That card cannot be moved or viewed during the night.',
  
  'Apprentice Seer': 'May look at one card in the center.',
  
  'Paranormal Investigator': 'May look at up to 2 players\' cards. If you view a non-village card, you stop looking and become that role (but don\'t wake when that role is called).',
  
  'Witch': 'May look at one center card. If you do, you MUST exchange it with any player\'s card (including your own).',
  
  'Village Idiot': 'May move all players\' cards (except your own and any with Shield Tokens) to the left or right.',
  
  'Revealer': 'Choose one player\'s card to flip face-up. If it\'s NOT a village card, turn it back face-down. The card and player are revealed to everyone after night.',
  
  'Curator': 'Places an Artifact Token on any player\'s card. Artifacts can change roles or add special effects. Selected tokens are shuffled and face-down when placed.',
  
  'Bodyguard': 'Whoever you vote for cannot die. If they had the most votes, the next highest dies instead.',
  
  'Alpha Wolf': 'Requires an extra center werewolf card. Exchange that center werewolf with any player\'s card.',
  
  'Mystic Wolf': 'Wakes with other werewolves, then may look at another player\'s card.',
  
  'Dream Wolf': 'Doesn\'t wake up at night. Other werewolves see the Dream Wolf as an ally.',
  
  // ONE NIGHT ULTIMATE VAMPIRE
  'Copycat': 'Views a center card during Dusk and becomes that role. Wakes up during that role\'s turn and performs its action.',
  
  'Vampire': 'Wakes with other vampires during Dusk. All vampires together choose one non-vampire player to give the Mark of the Vampire, converting them to the vampire team.',
  
  'Master': 'Wakes with other vampires. If at least one vampire votes for the Master, the Master is saved from death (next highest votes dies instead).',
  
  'Count': 'Wakes with vampires, then wakes alone to place the Mark of Fear on any non-vampire player. That player cannot perform their night action.',
  
  'Renfield': 'Sees who the vampires are and who received the Mark of the Vampire. Gives himself the Mark of the Bat. Wins if no vampires die, even if Renfield dies.',
  
  'Cupid': 'During Dusk, selects 2 other players to give the Mark of Love. If one dies, the other also dies.',
  
  'Diseased': 'Places the Mark of Disease on a player adjacent to you in seating. Anyone who votes for the diseased player cannot win, even if their team wins.',
  
  'Instigator': 'Gives the Mark of the Traitor to any player (including yourself). That player only wins if someone on their own team dies.',
  
  'Priest': 'Places Mark of Clarity on yourself and optionally on another player, cleansing them of any mark effects.',
  
  'Assassin': 'Places the Mark of the Assassin on any player (including yourself). You win only if the marked player dies.',
  
  'Apprentice Assassin': 'If the Assassin is in the game, you must get them killed to win. If the Assassin is in the center, you place the Mark of the Assassin on a player.',
  
  'Marksman': 'May view one player\'s card AND one other player\'s Mark (not the same player).',
  
  'Pickpocket': 'Steals a Mark from another player, swapping it with your own. Then view your new Mark.',
  
  'Gremlin': 'May exchange either cards OR marks (not both) between any two players, including yourself, without looking.',
  
  // ONE NIGHT ULTIMATE ALIEN
  'Psychic': 'Will know one neighbor\'s role at random, but doesn\'t know which neighbor that role belongs to.',
  
  'Exposer': 'Can reveal one center card publicly. Everyone will see that card after the night phase.',
  
  'Mortician': 'Looks at one of your neighbors\' cards OR your own card. You win if either of your neighbors are killed and you survive. Wins in addition to other winning teams.',
  
  // ONE NIGHT BONUS ROLES
  'Aura Seer': 'Can see who all moved or viewed any card in play during the night. Their names are displayed.',
  
  'Prince': 'Any votes against the Prince do not count. If the Prince gets the most votes, the next highest dies instead.',
  
  'Cursed': 'On village team unless at least one Werewolf or Vampire votes for you. Then you convert to their team. If killed after converting, your team loses.',
  
  'Apprentice Tanner': 'Knows who the Tanner is. You win if the Tanner dies. If there is no Tanner, you only win if you die.',
  
  'Beholder': 'Knows who the Seer and Apprentice Seer are. Can check if their roles were changed during the night.',
  
  'Squire': 'Sees who the werewolves/vampires are and checks their cards to ensure they haven\'t been switched. Wins with werewolves. If no werewolves, must have another villager die while you survive.',
  
  'Thing': 'Taps on the card of one player adjacent to you in seating. That player sees a flashing notification when tapped.',
  
  'Nostradamus': 'Can view 2-3 cards (based on player count). You become the team of the LAST card viewed. That team is publicly announced. Wins with that team only if you survive.'
};

// Wake order from PDF (-8 to 13)
export const WAKE_ORDER = [
  { order: -8, roles: ['Copycat'] },
  { order: -7, roles: ['Doppelganger'], condition: 'vampire' },
  { order: -6, roles: ['Vampire', 'Master'] },
  { order: -6.1, roles: ['Count'] },
  { order: -6.2, roles: ['Renfield'] },
  { order: -5, roles: ['Diseased'] },
  { order: -4, roles: ['Cupid'] },
  { order: -3, roles: ['Instigator'] },
  { order: -2, roles: ['Priest'] },
  { order: -1, roles: ['Assassin'] },
  { order: -0.9, roles: ['Apprentice Assassin'] },
  { order: 0, roles: ['Sentinel'] },
  { order: 1, roles: ['Doppelganger'], condition: 'noVampire' },
  { order: 2, roles: ['Werewolf', 'Dream Wolf'] },
  { order: 2.1, roles: ['Alpha Wolf'] },
  { order: 2.2, roles: ['Mystic Wolf'] },
  { order: 3, roles: ['Minion'] },
  { order: 3.1, roles: ['Apprentice Tanner'] },
  { order: 4, roles: ['Mason'] },
  { order: 4.1, roles: ['Thing'] },
  { order: 5, roles: ['Seer'] },
  { order: 5.1, roles: ['Apprentice Seer'] },
  { order: 5.2, roles: ['Paranormal Investigator'] },
  { order: 5.3, roles: ['Marksman'] },
  { order: 5.4, roles: ['Nostradamus'] },
  { order: 5.5, roles: ['Psychic'] },
  { order: 6, roles: ['Robber'] },
  { order: 6.1, roles: ['Witch'] },
  { order: 6.2, roles: ['Pickpocket'] },
  { order: 7, roles: ['Troublemaker'] },
  { order: 7.1, roles: ['Village Idiot'] },
  { order: 7.2, roles: ['Aura Seer'] },
  { order: 7.3, roles: ['Gremlin'] },
  { order: 8, roles: ['Drunk'] },
  { order: 9, roles: ['Insomniac'] },
  { order: 9.1, roles: ['Squire'] },
  { order: 9.2, roles: ['Beholder'] },
  { order: 10, roles: ['Revealer'] },
  { order: 10.1, roles: ['Exposer'] },
  { order: 11, roles: ['Curator'] },
  { order: 13, roles: ['Mortician'] }
];

// Mark types
export const MARKS = {
  CLARITY: 'clarity',
  VAMPIRE: 'vampire',
  FEAR: 'fear',
  BAT: 'bat',
  LOVE: 'love',
  TRAITOR: 'traitor',
  DISEASE: 'disease',
  ASSASSIN: 'assassin'
};

// Curator Artifacts
export const ARTIFACTS = [
  { name: 'Claw of the Werewolf', effect: 'Turns player into a Werewolf' },
  { name: 'Cudgel of the Tanner', effect: 'Turns player into a Tanner' },
  { name: 'Brand of the Villager', effect: 'Turns player into a Villager' },
  { name: 'Mask of Muting', effect: 'Player cannot talk during discussion' },
  { name: 'Void of Nothingness', effect: 'Does nothing' },
  { name: 'Bow of the Hunter', effect: 'Turns player into a Hunter' },
  { name: 'Sword of the Bodyguard', effect: 'Turns player into a Bodyguard' },
  { name: 'Cloak of the Prince', effect: 'Turns player into a Prince' },
  { name: 'Mist of the Vampire', effect: 'Turns player into a Vampire' },
  { name: 'Dagger of the Traitor', effect: 'Player must kill someone on their team' }
];
