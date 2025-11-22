export interface StarCoordinate {
  ra: number; // Right Ascension in degrees (0-360)
  dec: number; // Declination in degrees (-90 to +90)
}

export interface Constellation {
  name: string;
  lines: StarCoordinate[][]; // Array of connected star pairs/paths
}

// Helper to convert RA (h m s) and Dec (d m s) to degrees
const toDeg = (h: number, m: number, d: number, dm: number) => {
  const ra = (h + m / 60) * 15;
  const dec = (d < 0 ? -1 : 1) * (Math.abs(d) + dm / 60);
  return { ra, dec };
};

export const constellations: Constellation[] = [
  {
    name: 'Orion',
    lines: [
      // Belt
      [toDeg(5, 32, 0, -17), toDeg(5, 36, 0, -12)], // Mintaka -> Alnilam
      [toDeg(5, 36, 0, -12), toDeg(5, 40, 0, -56)], // Alnilam -> Alnitak
      // Body
      [toDeg(5, 55, 7, 24), toDeg(5, 25, 6, 20)],   // Betelgeuse -> Bellatrix
      [toDeg(5, 25, 6, 20), toDeg(5, 32, 0, -17)],  // Bellatrix -> Mintaka
      [toDeg(5, 32, 0, -17), toDeg(5, 14, -8, 12)], // Mintaka -> Rigel
      [toDeg(5, 40, 0, -56), toDeg(5, 47, -9, 40)], // Alnitak -> Saiph
      [toDeg(5, 47, -9, 40), toDeg(5, 14, -8, 12)], // Saiph -> Rigel
      [toDeg(5, 55, 7, 24), toDeg(5, 40, 0, -56)],  // Betelgeuse -> Alnitak
    ]
  },
  {
    name: 'Ursa Major (Big Dipper)',
    lines: [
      [toDeg(11, 3, 61, 45), toDeg(11, 1, 56, 22)],   // Dubhe -> Merak
      [toDeg(11, 1, 56, 22), toDeg(11, 53, 53, 41)],  // Merak -> Phecda
      [toDeg(11, 53, 53, 41), toDeg(12, 15, 57, 1)],  // Phecda -> Megrez
      [toDeg(12, 15, 57, 1), toDeg(11, 3, 61, 45)],   // Megrez -> Dubhe (Bowl closed)
      [toDeg(12, 15, 57, 1), toDeg(12, 54, 55, 57)],  // Megrez -> Alioth
      [toDeg(12, 54, 55, 57), toDeg(13, 23, 54, 55)], // Alioth -> Mizar
      [toDeg(13, 23, 54, 55), toDeg(13, 47, 49, 18)], // Mizar -> Alkaid
    ]
  },
  {
    name: 'Cassiopeia',
    lines: [
      [toDeg(0, 9, 59, 8), toDeg(0, 40, 56, 32)],   // Caph -> Schedar
      [toDeg(0, 40, 56, 32), toDeg(0, 56, 60, 43)], // Schedar -> Navi
      [toDeg(0, 56, 60, 43), toDeg(1, 25, 60, 14)], // Navi -> Ruchbah
      [toDeg(1, 25, 60, 14), toDeg(1, 54, 63, 40)], // Ruchbah -> Segin
    ]
  },
  {
    name: 'Aries',
    lines: [
      [toDeg(1, 53, 31, 19), toDeg(1, 54, 38, 20)], // Mesarthim -> Sheratan
      [toDeg(1, 54, 38, 20), toDeg(2, 7, 10, 23)],  // Sheratan -> Hamal
    ]
  },
  {
    name: 'Taurus',
    lines: [
      [toDeg(4, 35, 55, 16), toDeg(5, 37, 38, 21)], // Aldebaran -> Tianguan
      [toDeg(4, 35, 55, 16), toDeg(5, 26, 17, 28)], // Aldebaran -> Elnath
    ]
  },
  {
    name: 'Gemini',
    lines: [
      [toDeg(7, 34, 36, 31), toDeg(7, 45, 18, 28)], // Castor -> Pollux
      [toDeg(7, 45, 18, 28), toDeg(6, 37, 42, 16)], // Pollux -> Alhena
    ]
  },
  {
    name: 'Cancer',
    lines: [
      [toDeg(8, 58, 29, 11), toDeg(8, 16, 30, 9)],  // Acubens -> Altarf
      [toDeg(8, 16, 30, 9), toDeg(8, 44, 41, 18)],  // Altarf -> Asellus Australis
    ]
  },
  {
    name: 'Leo',
    lines: [
      [toDeg(10, 8, 22, 11), toDeg(10, 19, 58, 19)], // Regulus -> Algieba
      [toDeg(10, 19, 58, 19), toDeg(11, 14, 6, 20)], // Algieba -> Zosma
      [toDeg(11, 14, 6, 20), toDeg(11, 49, 3, 14)],  // Zosma -> Denebola
    ]
  },
  {
    name: 'Virgo',
    lines: [
      [toDeg(13, 25, 11, -11), toDeg(12, 41, 39, -1)], // Spica -> Porrima
      [toDeg(12, 41, 39, -1), toDeg(13, 2, 10, 10)],   // Porrima -> Vindemiatrix
    ]
  },
  {
    name: 'Libra',
    lines: [
      [toDeg(14, 50, 52, -16), toDeg(15, 17, 0, -9)], // Zubenelgenubi -> Zubeneschamali
    ]
  },
  {
    name: 'Scorpius',
    lines: [
      [toDeg(16, 29, 24, -26), toDeg(16, 0, 20, -22)], // Antares -> Dschubba
      [toDeg(16, 29, 24, -26), toDeg(17, 37, 19, -42)], // Antares -> Sargas
      [toDeg(17, 37, 19, -42), toDeg(17, 33, 36, -37)], // Sargas -> Shaula
    ]
  },
  {
    name: 'Sagittarius',
    lines: [
      [toDeg(18, 24, 10, -34), toDeg(18, 55, 15, -26)], // Kaus Australis -> Nunki
      [toDeg(18, 55, 15, -26), toDeg(19, 2, 36, -29)],  // Nunki -> Ascella
      [toDeg(19, 2, 36, -29), toDeg(18, 24, 10, -34)],  // Ascella -> Kaus Australis
    ]
  },
  {
    name: 'Capricornus',
    lines: [
      [toDeg(20, 18, 3, -12), toDeg(21, 47, 2, -16)], // Giedi -> Deneb Algedi
      [toDeg(21, 47, 2, -16), toDeg(21, 40, 5, -16)], // Deneb Algedi -> Nashira
    ]
  },
  {
    name: 'Aquarius',
    lines: [
      [toDeg(22, 5, 47, 0), toDeg(21, 31, 33, -5)], // Sadalmelik -> Sadalsuud
    ]
  },
  {
    name: 'Pisces',
    lines: [
      [toDeg(2, 2, 2, 2), toDeg(1, 31, 28, 15)], // Alrescha -> Alpherg
    ]
  }
];
