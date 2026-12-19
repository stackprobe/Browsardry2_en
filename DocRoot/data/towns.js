'use strict';
// IDs are permanent save identifiers. Do not reuse a retired ID.
const BrowsardryTowns = [
  {
    "id": 0,
    "name": "Lynd",
    "region": "LYND · THE BORDER TOWN",
    "image": "./assets/scenery/jpg/lynd.jpg",
    "travelImage": "./assets/scenery/jpg/travel.jpg",
    "innCost": 12,
    "potionCost": 18,
    "routes": [
      {
        "town": 1,
        "cost": 20
      },
      {
        "town": 2,
        "cost": 45
      }
    ],
    "facilities": {
      "tavern": {
        "image": "./assets/scenery/jpg/tavern.jpg",
        "name": "The Ashlight Tavern",
        "endingGuest": {
          "id": "lynd-roan", "name": "Roan", "role": "Veteran Adventurer",
          "image": "./assets/characters/lynd-roan.png",
          "dialoguePageSize": 2,
          "dialogue": [
            "I heard Noel's song. You're the one who laid the Grave Knight to rest and conquered the dungeons of Mirea and Vald, aren't you?",
            "When I was young, I crossed mountains to see lands I'd only dreamed of. The blank spaces on a map still make my heart race.",
            "Beyond the northern pass lies a world you've never seen. Who might you meet, and what adventures await? You'll only know if you go.",
            "Why not see it with your own eyes? Are you ready to set out on a new adventure?"
          ],
          "ending": {
            "title": "An Endless Adventure",
            "image": "./assets/scenery/jpg/ending-lynd.jpg",
            "decline": "I see. Only you can decide when it's time to go. Rest by the fire tonight.",
            "pages": [
              ["Before dawn the next morning, a lone adventurer set out from Lynd.","There was no longer any doubt in your eyes."],
              ["You looked back. A light still burned in the window of the Ashlight Tavern."],
              ["Beyond the northern pass, unfamiliar mountains and vast lands stretched before you.","You set off down the road in the morning light."],
              ["And so you set out on an endless adventure.","In time, your name would be known the world over. That is a story for another day."]
            ]
          }
        },
        "guests": [
          {
            "id": "lynd-garrick", "name": "Garrick", "role": "Old Frontier Hunter",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["So you slew the Grave Knight. The rattling armor we heard from the graveyard every night has gone quiet.", "Looks like I can check on the woods again. Stay and hear an old hunting tale tonight. Your drink's on me."],
            "image": "./assets/characters/lynd-garrick.png",
            "dialogue": ["I've walked these woods since I was a lad. Ever since the ash mist rolled in, even the beasts have fled to the road.", "The mist comes from the Ashen Catacombs. Slay the Grave Knight on B7F, and this town may know quiet nights again.", "Look for magic ore when you go down there. Travelers say there's a piece on every floor of every dungeon.", "Bring it back to the smith with his fee, and he'll make your weapon stronger.", "One more thing. Monsters are like beasts. They hide from anything that frightens them. Kill enough on the same floor and fewer will dare show themselves. Keep your guard up, though. Once you leave the dungeon, the ones in hiding will come out and start roaming again."]
          },
          {
            "id": "lynd-lina", "name": "Lina", "role": "Woodland Herbalist",
            "afterBossDialogue": ["Welcome back! The whole town is talking about how you beat the Grave Knight. I'm so glad to see you safe.", "I picked herbs at the edge of the woods today. I'll still be careful venturing deeper, but little by little we're getting our lives back. Get some rest at the inn, won't you?"],
            "image": "./assets/characters/lynd-lina.png",
            "dialogue": ["It makes me happy to have another face to welcome home. If you're heading into the dungeon, remember to bring potions.", "You can recover up to 3 MP by guarding, even in battle. If you're tired, get some rest at the inn."]
          },
          {
            "id": "lynd-noel", "name": "Noel", "role": "Traveling Bard",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["I've written a song about the traveler who laid the Grave Knight to rest. When I sing it here, everyone cheers as if they'd done it themselves.", "I'll carry the story of what you did for this town in my songs. Whether you're setting off again or stopping here for a rest, there'll be a song to welcome you."],
            "image": "./assets/characters/lynd-noel.png",
            "dialogue": ["My traveling song tells of three towns and three dungeon lords. I'm looking for someone to rewrite its ending.", "There's Mirea, with its red royal banner, and beyond it Vald, the sacred city where pilgrims gather. Your journey will take you to each dungeon to defeat its lord and restore peace.", "The Ashen Priest-King in Vald must come last. They say the seal on Vald's altar only breaks when Lynd's Grave Knight and Mirea's Oathbound Regent both fall. Once you've visited both lands, we may see how the song ends."]
          }
        ],
        "info": [
          "A fire flickers in the hearth. Speak to one of the patrons."
        ]
      },
      "smith": {
        "image": "./assets/scenery/jpg/smith.jpg",
        "name": "The Iron Bough Smithy",
        "owner": {
          "id": "lynd-smith",
          "name": "Bart",
          "role": "Blacksmith",
          "image": "./assets/characters/lynd-smith.png",
          "offers": {
            "weapon": [
              "I can upgrade your weapon by one rank. It costs {cost}.",
              "You'll gain {effect}. Shall I get started?"
            ],
            "armor": [
              "I can upgrade your armor by one rank. It costs {cost}.",
              "You'll gain {effect}. Shall I get started?"
            ]
          }
        },
        "info": [
          "Bring back one piece of magic ore to upgrade your weapon or armor by one rank. The fee rises with the equipment's rank."
        ]
      },
      "pharmacy": {
        "image": "./assets/scenery/jpg/pharmacy.jpg",
        "name": "Whiteleaf Apothecary",
        "owner": {
          "id": "lynd-pharmacist",
          "name": "Emma",
          "role": "Apothecary",
          "image": "./assets/characters/lynd-pharmacist.png",
          "offers": {
            "buy": [
              "A healing potion costs {cost} and restores 28 HP.",
              "You have {count} in your pack. Would you like to buy one?"
            ]
          }
        },
        "info": [
          "Healing potions restore 28 HP and can be used in battle or while exploring."
        ]
      },
      "inn": {
        "image": "./assets/scenery/jpg/inn.jpg",
        "work": {
          "goldBelow": 12,
          "reward": 20,
          "offer": ["Short on coin for a room, are you? Help out around the inn and I'll give you 20G.", "Will you take the job?"],
          "result": "Good work. You were a great help. Here, this is yours."
        },
        "name": "The Wayfarer's Feather Inn",
        "owner": {
          "id": "lynd-innkeeper",
          "name": "Hans",
          "role": "Innkeeper",
          "image": "./assets/characters/lynd-innkeeper.png",
          "offers": {
            "rest": [
              "A room costs {cost} for the night. A good rest will fully restore your HP and MP.",
              "Will you stay the night?"
            ]
          }
        },
        "info": [
          "A night's rest fully restores HP and MP."
        ]
      }
    }
  },
  {
    "id": 1,
    "name": "Mirea",
    "region": "MIREA · THE ROYAL CAPITAL",
    "image": "./assets/scenery/jpg/mirea-square.jpg",
    "travelImage": "./assets/scenery/jpg/mirea-travel.jpg",
    "innCost": 16,
    "potionCost": 18,
    "routes": [
      {
        "town": 0,
        "cost": 20
      },
      {
        "town": 2,
        "cost": 30
      }
    ],
    "facilities": {
      "tavern": {
        "image": "./assets/scenery/jpg/mirea-tavern.jpg",
        "name": "The Crimson Lion Tavern",
        "endingGuest": {
          "id": "mirea-adel", "name": "Adel", "role": "Captain of the Royal Guard",
          "image": "./assets/characters/mirea-adel.png",
          "dialoguePageSize": 2,
          "dialogue": [
            "Reinhard told me what happened. You're the one who defeated the Oathbound Regent. Thanks to you, peace has returned to the capital.",
            "I hear you defeated the Ashen Priest-King in Vald as well. That feat is beyond the reach of most knights. Well done.",
            "Someone of your skill would do well in my order. Will you help me defend this kingdom?",
            "Would you join the Royal Guard?"
          ],
          "ending": {
            "title": "Captain of the Royal Guard",
            "image": "./assets/scenery/jpg/ending-mirea.jpg",
            "decline": "I see. A pity, but the choice is yours. If you change your mind, you know where to find me.",
            "pages": [
              ["Beneath the royal banner bearing a wyvern, you received the insignia of the Royal Guard and took your place in its ranks."],
              ["Mission after mission, you earned the trust of your fellow knights.","Years later, Adel passed command of the order to you."],
              ["You came to Mirea as an adventurer. Now you led the Royal Guard.","Under the same banner you'd sworn to serve, you kept watch over the kingdom."]
            ]
          }
        },
        "guests": [
          {
            "id": "mirea-reinhard", "name": "Reinhard", "role": "Off-Duty Royal Guard",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["You put an end to the Oathbound Regent. The orders barking out from below have gone quiet. The sentries can finally breathe easy.", "I'll remember what you did every time I look up at that red banner. Enough talk of duty tonight. Let me raise a glass with you."],
            "image": "./assets/characters/mirea-reinhard.png",
            "dialogue": [
              "Serving under the red royal banner was our pride. I never thought I'd see empty suits of armor marching beneath the palace.",
              "The Sealed Royal Vault has five floors. Get past the Royal Hounds and Hollow Sentinels above, and you'll find Court Shades below. Stop the Oathbound Regent on the deepest floor.",
              "Take it from me. If you don't have what it takes to clear at least one dungeon, even the Royal Hounds on the first floor will make short work of you."
            ]
          },
          {
            "id": "mirea-serena", "name": "Serena", "role": "Royal Archivist",
            "afterBossDialogue": ["I've entered the defeat of the Oathbound Regent in the royal records. You have broken the corrupted oath that bound Mirea.", "I must examine the records of the vault again. I hope what the dungeon lord left behind can teach us how to keep people safe."],
            "image": "./assets/characters/mirea-serena.png",
            "dialogue": ["The old records say the dungeon lords of Mirea and Lynd upheld the seal in Vald. The ash mist has warped their oath.", "The final seal in Vald will open once Lynd's Grave Knight and our Oathbound Regent have both fallen. It may seem a detour, but you must visit both dungeons."]
          },
          {
            "id": "mirea-bruno", "name": "Bruno", "role": "Road Merchant",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["If it isn't the hero who beat the Oathbound Regent! The palace folk look a good deal happier. They've been ordering more food and wine, too.", "Nothing makes a merchant happier than hauling supplies for a celebration. Come find me if you need provisions for the road. I reckon we'll have better news to trade next time."],
            "image": "./assets/characters/mirea-bruno.png",
            "dialogue": ["Mirea is the seat of the kingdom that rules these lands, Lynd included. Even if I had a dozen more wagons, the palace and the War Office would keep them busy.", "Check your purse before you take to the road. It's 20G to Lynd and 30G to Vald from here.", "Folk coming back from the dungeons tell me the deeper you go, the more gold the monsters carry.", "The chests on the lower floors are said to hold more gold, too. If you find one, open it and bring the gold home.", "Mind you, don't let greed get you killed. I've heard of adventurers falling in a dungeon and waking up at a temple with half their gold gone. Turn back before things get dire, or you'll be short on coin for the smith and inn. The gold's only worth what you bring home."]
          }
        ],
        "info": [
          "Soldiers and travelers gather here. Speak to one of the patrons."
        ]
      },
      "smith": {
        "image": "./assets/scenery/jpg/mirea-smith.jpg",
        "name": "The Red Lion Armory",
        "owner": {
          "id": "mirea-smith",
          "name": "Alberto",
          "role": "Royal Armorer",
          "image": "./assets/characters/mirea-smith.png",
          "offers": {
            "weapon": [
              "I can upgrade your weapon by one rank. It costs {cost}.",
              "You'll gain {effect}. Shall I get started?"
            ],
            "armor": [
              "I can upgrade your armor by one rank. It costs {cost}.",
              "You'll gain {effect}. Shall I get started?"
            ]
          }
        },
        "info": [
          "This forge arms the Royal Guard and the fortress garrison. One piece of magic ore upgrades a weapon or armor by one rank. The fee rises with the equipment's rank."
        ]
      },
      "pharmacy": {
        "image": "./assets/scenery/jpg/mirea-pharmacy.jpg",
        "name": "The Amber Scales Apothecary",
        "owner": {
          "id": "mirea-pharmacist",
          "name": "Clarice",
          "role": "Royal Apothecary",
          "image": "./assets/characters/mirea-pharmacist.png",
          "offers": {
            "buy": [
              "A healing potion costs {cost} and restores 28 HP.",
              "You have {count} in your pack. Would you like to buy one?"
            ]
          }
        },
        "info": [
          "Hollow Sentinels and Court Shades haunt the vault beneath the palace. Healing potions restore 28 HP. Save some MP for Recall."
        ]
      },
      "inn": {
        "image": "./assets/scenery/jpg/mirea-inn.jpg",
        "work": {
          "goldBelow": 20,
          "reward": 40,
          "offer": ["What's this? Short on travel money? I could use a hand around the inn. I'll pay you 40G for the work.", "Will you take the job?"],
          "result": "You did a fine job. That helped me a great deal. Here, take this."
        },
        "name": "The Crown's Window Inn",
        "owner": {
          "id": "mirea-innkeeper",
          "name": "Elena",
          "role": "Royal Capital Innkeeper",
          "image": "./assets/characters/mirea-innkeeper.png",
          "offers": {
            "rest": [
              "A room costs {cost} for the night. A good rest will fully restore your HP and MP.",
              "Will you stay the night?"
            ]
          }
        },
        "info": [
          "Royal messengers rest here on their rounds. A night's stay fully restores HP and MP."
        ]
      }
    }
  },
  {
    "id": 2,
    "name": "Vald",
    "region": "VALD · THE SACRED CITY",
    "image": "./assets/scenery/jpg/vald-square.jpg",
    "travelImage": "./assets/scenery/jpg/vald-travel.jpg",
    "innCost": 20,
    "potionCost": 20,
    "routes": [
      {
        "town": 0,
        "cost": 45
      },
      {
        "town": 1,
        "cost": 30
      }
    ],
    "facilities": {
      "tavern": {
        "image": "./assets/scenery/jpg/vald-tavern.jpg",
        "name": "The Seven Lights Tavern",
        "endingGuest": {
          "id": "vald-priest", "name": "Matthias", "role": "Cathedral Priest",
          "image": "./assets/characters/vald-priest.png",
          "dialoguePageSize": 2,
          "dialogue": [
            "Ah, are you the one who defeated the Ashen Priest-King? My name is Matthias. I serve as a priest at the cathedral.",
            "Thanks to you, pilgrims are flocking to Vald again. You have my deepest gratitude.",
            "Many people in this world still suffer. Would you lend your strength to those in need?",
            "Would you take holy orders and walk the path of faith?"
          ],
          "ending": {
            "title": "A Journey of Prayer",
            "image": "./assets/scenery/jpg/ending-vald.jpg",
            "decline": "I understand. May God watch over you, whatever path you choose.",
            "pages": [
              ["As the morning bells rang, you received the cathedral's blessing and became a wandering cleric.","With sword and scripture in hand, you set out once more."],
              ["You traveled far and wide, tending the sick, comforting the grieving, and shielding the weak.","In time, more and more people looked forward to your visits."],
              ["With God's teachings in your heart, you went wherever people called for aid.","Your journey of prayer goes on.","May God bless you on your way."]
            ]
          }
        },
        "guests": [
          {
            "id": "vald-elise", "name": "Elise", "role": "Pilgrim from Afar",
            "afterBossDialogue": ["You defeated the Ashen Priest-King. When I heard the bells this morning, I wept. At last I had good news to send my family.", "People walking the white cloisters are laughing together again. Thank you for keeping the light of this city alive. May your journey bring you peaceful mornings, too."],
            "image": "./assets/characters/vald-elise.png",
            "dialogue": ["I crossed several countries to reach this cathedral. When the morning bells ring through the white cloisters, I can forget all my worries from the road.", "Vald is smaller than the royal capital, but it grew by welcoming travelers who came to pray. Please keep its light alive."]
          },
          {
            "id": "vald-oswald", "name": "Oswald", "role": "Retired Sealkeeper",
            "afterBossDialogue": [
              "The Ashen Priest-King has fallen, and the source of the mist is gone. I watched over that seal for years and never thought I'd live to see this day. You have my thanks.",
              "It's up to us to pass on our history, lest prayer turn to a curse again. Lay down your sword awhile and enjoy the mornings here."
            ],
            "dialoguePageSize": 2,
            "image": "./assets/characters/vald-oswald.png",
            "dialogue": [
              "The ash mist comes from the Sealed Sanctum beneath the cathedral. On B9F, the Ashen Priest-King twists ancient prayers into curses.",
              "Before you venture into the sanctum, defeat Lynd's Grave Knight and Mirea's Oathbound Regent. Even with those victories behind you, the first floor will test your mettle. Once both have fallen, the final seal will break. When you reach the deepest floor, examine the altar and face the source of the mist.",
              "Tell me, have you heard of the sanctum's three guardians of gold?",
              "My predecessor told me about them when I was an apprentice sealkeeper. They say the guardians were made long ago, in the city's early days, to protect the wealth offered with prayers.",
              "They are called the Bronze Golem, the Silver Golem, and the Gold Golem. One cast in bronze, one silver as moonlight, and one bright enough to put a lantern to shame...",
              "They say all three bear the same star on their chests and the face from an old coin on their shoulders. I kept watch down there for years and never laid eyes on one."
            ]
          },
          {
            "id": "vald-marta", "name": "Marta", "role": "Pilgrim Road Healer",
            "afterBossDialogue": ["Welcome home. You've beaten the Ashen Priest-King, and I'm happier than anything to see you back safe.", "Even at the hospice, people are starting to talk about their plans again. Take today to rest. Those hands have saved lives. Take good care of them for your own sake, too."],
            "image": "./assets/characters/vald-marta.png",
            "dialogue": ["Some people who come to the hospice speak only the language of their faraway home. Even asking where it hurts can be a struggle.", "But when I bring them warm soup, they all make the same face. My soup pot might do more good than the cathedral interpreter."]
          }
        ],
        "info": [
          "Pilgrims stop here to rest. Speak to one of the patrons."
        ]
      },
      "smith": {
        "image": "./assets/scenery/jpg/vald-smith.jpg",
        "name": "Silverstar Forge",
        "owner": {
          "id": "vald-smith",
          "name": "Dario",
          "role": "Sacred City Blacksmith",
          "image": "./assets/characters/vald-smith.png",
          "offers": {
            "weapon": [
              "I can upgrade your weapon by one rank. It costs {cost}.",
              "You'll gain {effect}. Shall I get started?"
            ],
            "armor": [
              "I can upgrade your armor by one rank. It costs {cost}.",
              "You'll gain {effect}. Shall I get started?"
            ]
          }
        },
        "info": [
          "We forge blades to protect pilgrims. One piece of magic ore upgrades a weapon or armor by one rank. The fee rises with the equipment's rank. Prepare well for the final battle."
        ]
      },
      "pharmacy": {
        "image": "./assets/scenery/jpg/vald-pharmacy.jpg",
        "name": "Whitegarden Apothecary",
        "owner": {
          "id": "vald-pharmacist",
          "name": "Beatrice",
          "role": "Monastery Apothecary",
          "image": "./assets/characters/vald-pharmacist.png",
          "offers": {
            "buy": [
              "A healing potion costs {cost} and restores 28 HP.",
              "You have {count} in your pack. Would you like to buy one?"
            ]
          }
        },
        "info": [
          "These healing potions come from the monastery herb garden. Each restores 28 HP. Keep an eye on your HP and MP deep in the sanctum."
        ]
      },
      "inn": {
        "image": "./assets/scenery/jpg/vald-inn.jpg",
        "work": {
          "goldBelow": 45,
          "reward": 50,
          "offer": ["Out of coin, eh? Well, I could use a hand around the inn. Give me a hand and I'll pay you 50G.", "Will you take the job?"],
          "result": "You put in a good day's work. Helped me out of a bind, you did. Here, keep this."
        },
        "name": "The Quiet Bell Pilgrims' Inn",
        "owner": {
          "id": "vald-innkeeper",
          "name": "Cedric",
          "role": "Pilgrims' Innkeeper",
          "image": "./assets/characters/vald-innkeeper.png",
          "offers": {
            "rest": [
              "A room costs {cost} for the night. A good rest will fully restore your HP and MP.",
              "Will you stay the night?"
            ]
          }
        },
        "info": [
          "Morning bells echo through the white cloisters. Stay the night to fully restore HP and MP before heading to the sanctum."
        ]
      }
    }
  }
];
if(typeof module!=='undefined')module.exports=BrowsardryTowns;
