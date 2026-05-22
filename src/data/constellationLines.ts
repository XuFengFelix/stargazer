// Constellation stick-figure lines: [hipID1, hipID2][] per constellation.
// Uses Hipparcos IDs matching the real stars in our catalog.
// Only segments where BOTH stars are visible will render.

export interface Segment {
  a: number; // Hipparcos ID
  b: number;
}

export interface ConstellationDef {
  name: string;
  segments: Segment[];
}

export const CONSTELLATIONS: ConstellationDef[] = [
  {
    name: 'Ursa Major',
    segments: [
      { a: 54061, b: 53910 }, // Dubhe → Merak
      { a: 62956, b: 65378 }, // Alioth → Mizar
      { a: 65378, b: 67301 }, // Mizar → Alkaid
      { a: 67301, b: 62956 }, // Alkaid → Alioth
    ],
  },
  {
    name: 'Orion',
    segments: [
      { a: 27989, b: 25336 }, // Betelgeuse → Bellatrix
      { a: 25336, b: 24436 }, // Bellatrix → Rigel
      { a: 24436, b: 27366 }, // Rigel → Saiph
      { a: 27366, b: 27989 }, // Saiph → Betelgeuse
      { a: 26311, b: 26727 }, // Alnilam → Alnitak
      { a: 25930, b: 26311 }, // Mintaka → Alnilam
    ],
  },
  {
    name: 'Taurus',
    segments: [
      { a: 21421, b: 25428 }, // Aldebaran → Elnath
      { a: 25428, b: 24608 }, // Elnath → Capella (shared with Auriga)
      { a: 21421, b: 17702 }, // Aldebaran → Alcyone
      { a: 17702, b: 17847 }, // Alcyone → Atlas
      { a: 17702, b: 17499 }, // Alcyone → Electra
      { a: 17702, b: 17579 }, // Alcyone → Maia
      { a: 17702, b: 17608 }, // Alcyone → Merope
    ],
  },
  {
    name: 'Gemini',
    segments: [
      { a: 36850, b: 37826 }, // Castor → Pollux
      { a: 37826, b: 31681 }, // Pollux → Alhena
    ],
  },
  {
    name: 'Leo',
    segments: [
      { a: 49669, b: 50583 }, // Regulus → Algieba
      { a: 50583, b: 57632 }, // Algieba → Denebola
      { a: 57632, b: 49669 }, // Denebola → Regulus (sickle + triangle)
    ],
  },
  {
    name: 'Canis Major',
    segments: [
      { a: 32349, b: 34444 }, // Sirius → Wezen
      { a: 34444, b: 33579 }, // Wezen → Adhara
      { a: 33579, b: 30324 }, // Adhara → Mirzam
      { a: 30324, b: 32349 }, // Mirzam → Sirius
    ],
  },
  {
    name: 'Bootes',
    segments: [
      { a: 69673, b: 72105 }, // Arcturus → Izar
      { a: 72105, b: 67927 }, // Izar → Muphrid
      { a: 67927, b: 69673 }, // Muphrid → Arcturus
    ],
  },
  {
    name: 'Cygnus',
    segments: [
      { a: 102098, b: 102488 }, // Deneb → Aljanah
      { a: 102098, b: 97649 }, // Deneb → Altair (summer triangle cross)
    ],
  },
  {
    name: 'Lyra',
    segments: [
      { a: 91262, b: 92420 }, // Vega → Sheliak
      { a: 92420, b: 93194 }, // Sheliak → Sulafat
      { a: 93194, b: 91262 }, // Sulafat → Vega
    ],
  },
  {
    name: 'Aquila',
    segments: [
      { a: 97649, b: 97278 }, // Altair → Tarazed
      { a: 97278, b: 98036 }, // Tarazed → Alshain
      { a: 98036, b: 97649 }, // Alshain → Altair
    ],
  },
  {
    name: 'Scorpius',
    segments: [
      { a: 80763, b: 85927 }, // Antares → Shaula
      { a: 85927, b: 86228 }, // Shaula → Sargas
      { a: 86228, b: 80763 }, // Sargas → Antares
    ],
  },
  {
    name: 'Crux',
    segments: [
      { a: 60718, b: 62434 }, // Acrux → Mimosa
      { a: 62434, b: 61084 }, // Mimosa → Gacrux
      { a: 61084, b: 60718 }, // Gacrux → Acrux
    ],
  },
  {
    name: 'Centaurus',
    segments: [
      { a: 71683, b: 68702 }, // Rigil Kentaurus → Hadar
      { a: 68702, b: 68933 }, // Hadar → Menkent
    ],
  },
  {
    name: 'Cassiopeia',
    segments: [
      { a: 3179, b: 746 },   // Schedar → Caph
      { a: 746, b: 4427 },    // Caph → Cih
      { a: 4427, b: 6686 },   // Cih → Ruchbah
      { a: 6686, b: 3179 },   // Ruchbah → Schedar
    ],
  },
  {
    name: 'Pegasus',
    segments: [
      { a: 113963, b: 113881 }, // Markab → Scheat
      { a: 113881, b: 677 },    // Scheat → Alpheratz
      { a: 677, b: 113963 },    // Alpheratz → Markab
      { a: 113881, b: 107315 }, // Scheat → Enif
    ],
  },
  {
    name: 'Andromeda',
    segments: [
      { a: 677, b: 5447 },   // Alpheratz → Mirach
      { a: 5447, b: 15863 }, // Mirach → Mirfak (shared with Perseus)
    ],
  },
  {
    name: 'Perseus',
    segments: [
      { a: 15863, b: 14576 }, // Mirfak → Algol
    ],
  },
  {
    name: 'Auriga',
    segments: [
      { a: 24608, b: 28358 }, // Capella → Menkalinan
      { a: 28358, b: 25428 }, // Menkalinan → Elnath
      { a: 25428, b: 24608 }, // Elnath → Capella
    ],
  },
  {
    name: 'Sagittarius',
    segments: [
      { a: 90185, b: 89931 }, // Kaus Australis → Kaus Media
      { a: 89931, b: 90496 }, // Kaus Media → Kaus Borealis
      { a: 90185, b: 92855 }, // Kaus Australis → Nunki
    ],
  },
  {
    name: 'Canis Minor',
    segments: [
      { a: 37279, b: 32349 }, // Procyon → Sirius (winter triangle)
    ],
  },
  {
    name: 'Eridanus',
    segments: [
      { a: 7588, b: 24436 },  // Achernar → Rigel
      { a: 24436, b: 18543 }, // Rigel → Zaurak
      { a: 18543, b: 13847 }, // Zaurak → Acamar
    ],
  },
  {
    name: 'Carina',
    segments: [
      { a: 30438, b: 45238 }, // Canopus → Miaplacidus
      { a: 45238, b: 41037 }, // Miaplacidus → Avior
      { a: 41037, b: 30438 }, // Avior → Canopus
    ],
  },
  {
    name: 'Virgo',
    segments: [
      { a: 65474, b: 74785 }, // Spica → Zubeneschamali
    ],
  },
];
