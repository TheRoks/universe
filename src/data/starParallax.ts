export interface ParallaxStar {
  id: string;
  name: string;
  ra: number;
  dec: number;
  parallax: number;
  error: number;
  color: string;
}

// ICRS coordinates at the respective catalog epochs, with angles in degrees and parallax in milliarcseconds.
export const hipparcosSource = 'https://cdsarc.cds.unistra.fr/viz-bin/cat/I/311';
export const gaiaSource = 'https://www.cosmos.esa.int/web/gaia/data-release-3';

export const bigDipper: readonly ParallaxStar[] = [
  { id: 'HIP 54061', name: 'Dubhe', ra: 165.93265337, dec: 61.75111903, parallax: 26.54, error: 0.48, color: '#f4d0a6' },
  { id: 'HIP 53910', name: 'Merak', ra: 165.45996142, dec: 56.38234469, parallax: 40.9, error: 0.16, color: '#9ed3ff' },
  { id: 'HIP 58001', name: 'Phecda', ra: 178.45725512, dec: 53.69473297, parallax: 39.21, error: 0.4, color: '#9ed3ff' },
  { id: 'HIP 59774', name: 'Megrez', ra: 183.85603762, dec: 57.0325977, parallax: 40.51, error: 0.15, color: '#9ed3ff' },
  { id: 'HIP 62956', name: 'Alioth', ra: 193.50680405, dec: 55.95984299, parallax: 39.51, error: 0.2, color: '#9ed3ff' },
  { id: 'HIP 65378', name: 'Mizar', ra: 200.98091528, dec: 54.92541509, parallax: 38.01, error: 1.71, color: '#9ed3ff' },
  { id: 'HIP 67301', name: 'Alkaid', ra: 206.8856091, dec: 49.31330297, parallax: 31.38, error: 0.24, color: '#9ed3ff' },
];

// ESA/Gaia/DPAC, Gaia DR3. See README for the selection query.
export const nearbyStars: readonly ParallaxStar[] = [
  { id: 'Gaia DR3 5853498713190525696', name: 'Proxima Centauri', ra: 217.39232147, dec: -62.67607512, parallax: 768.066539, error: 0.049873, color: '#ee906f' },
  { id: 'Gaia DR3 4472832130942575872', name: 'Barnard’s Star', ra: 269.44850253, dec: 4.73942005, parallax: 546.97594, error: 0.040116, color: '#ee906f' },
  { id: 'Gaia DR3 3864972938605115520', name: 'Wolf 359', ra: 164.10319031, dec: 7.00272694, parallax: 415.179416, error: 0.068371, color: '#ee906f' },
  { id: 'Gaia DR3 762815470562110464', name: 'Gaia 762815470562110464', ra: 165.83095968, dec: 35.94865303, parallax: 392.752945, error: 0.032067, color: '#f7dba6' },
  { id: 'Gaia DR3 2947050466531873024', name: 'Gaia 2947050466531873024', ra: 101.28662552, dec: -16.72093253, parallax: 374.489589, error: 0.231335, color: '#b3d9fd' },
  { id: 'Gaia DR3 5140693571158946048', name: 'Gaia 5140693571158946048', ra: 24.77167421, dec: -17.94768286, parallax: 373.844312, error: 0.500871, color: '#ee906f' },
  { id: 'Gaia DR3 5140693571158739840', name: 'Gaia 5140693571158739840', ra: 24.77155429, dec: -17.94829989, parallax: 367.711896, error: 0.741801, color: '#ee906f' },
  { id: 'Gaia DR3 4075141768785646848', name: 'Gaia 4075141768785646848', ra: 282.45878902, dec: -23.83709745, parallax: 336.026602, error: 0.031666, color: '#ee906f' },
  { id: 'Gaia DR3 1926461164913660160', name: 'Gaia 1926461164913660160', ra: 355.48001526, dec: 44.1703757, parallax: 316.481187, error: 0.044449, color: '#ee906f' },
  { id: 'Gaia DR3 5164707970261890560', name: 'Gaia 5164707970261890560', ra: 53.22829342, dec: -9.45816822, parallax: 310.577293, error: 0.135499, color: '#b3d9fd' },
  { id: 'Gaia DR3 6553614253923452800', name: 'Gaia 6553614253923452800', ra: 346.50391668, dec: -35.84716421, parallax: 304.135369, error: 0.019996, color: '#f7dba6' },
  { id: 'Gaia DR3 3796072592206250624', name: 'Gaia 3796072592206250624', ra: 176.93768799, dec: 0.79911997, parallax: 296.305308, error: 0.030186, color: '#ee906f' },
  { id: 'Gaia DR3 1872046574983497216', name: 'Gaia 1872046574983497216', ra: 316.75366275, dec: 38.75607277, parallax: 286.005352, error: 0.02894, color: '#f7dba6' },
  { id: 'Gaia DR3 1872046609345556480', name: 'Gaia 1872046609345556480', ra: 316.74847929, dec: 38.76386245, parallax: 285.994948, error: 0.059897, color: '#f7dba6' },
  { id: 'Gaia DR3 2154880616774131840', name: 'Gaia 2154880616774131840', ra: 280.68307084, dec: 59.63835791, parallax: 283.840118, error: 0.021993, color: '#f7dba6' },
  { id: 'Gaia DR3 2154880616774131712', name: 'Gaia 2154880616774131712', ra: 280.68308625, dec: 59.63514545, parallax: 283.837768, error: 0.028685, color: '#f7dba6' },
  { id: 'Gaia DR3 385334230892516480', name: 'Gaia 385334230892516480', ra: 4.61322626, dec: 44.02478674, parallax: 280.706822, error: 0.020285, color: '#f7dba6' },
  { id: 'Gaia DR3 385334196532776576', name: 'Gaia 385334196532776576', ra: 4.62530068, dec: 44.02874452, parallax: 280.694731, error: 0.027839, color: '#ee906f' },
  { id: 'Gaia DR3 703790044252850688', name: 'Gaia 703790044252850688', ra: 127.4500924, dec: 26.77328597, parallax: 279.249639, error: 0.063726, color: '#ee906f' },
  { id: 'Gaia DR3 6412595290592307840', name: 'Gaia 6412595290592307840', ra: 330.87240788, dec: -56.79725466, parallax: 274.843142, error: 0.095615, color: '#f7dba6' },
  { id: 'Gaia DR3 2452378776434477184', name: 'Gaia 2452378776434477184', ra: 26.00905506, dec: -15.9336802, parallax: 273.809745, error: 0.17013, color: '#b3d9fd' },
  { id: 'Gaia DR3 4848140361962951552', name: 'Gaia 4848140361962951552', ra: 54.00339388, dec: -44.51436232, parallax: 272.161541, error: 0.031646, color: '#ee906f' },
  { id: 'Gaia DR3 6412596012146801152', name: 'Gaia 6412596012146801152', ra: 331.0764526, dec: -56.79381207, parallax: 270.658032, error: 0.689557, color: '#ee906f' },
  { id: 'Gaia DR3 2358524597030794112', name: 'Gaia 2358524597030794112', ra: 18.13325425, dec: -16.99615487, parallax: 269.057305, error: 0.033666, color: '#ee906f' },
  { id: 'Gaia DR3 3139847906307949696', name: 'Gaia 3139847906307949696', ra: 111.85462844, dec: 5.2093827, parallax: 264.126898, error: 0.04128, color: '#f7dba6' },
  { id: 'Gaia DR3 35227046884571776', name: 'Gaia 35227046884571776', ra: 43.26964248, dec: 16.86437382, parallax: 260.988441, error: 0.093427, color: '#ee906f' },
  { id: 'Gaia DR3 4810594479418041856', name: 'Gaia 4810594479418041856', ra: 77.95993735, dec: -45.0438127, parallax: 254.198593, error: 0.016843, color: '#f7dba6' },
  { id: 'Gaia DR3 6583272171336048640', name: 'Gaia 6583272171336048640', ra: 319.29501814, dec: -38.8724564, parallax: 251.912422, error: 0.035161, color: '#f7dba6' },
  { id: 'Gaia DR3 6439125097427143808', name: 'Gaia 6439125097427143808', ra: 281.29804386, dec: -63.96056737, parallax: 249.665146, error: 0.13303, color: '#ee906f' },
  { id: 'Gaia DR3 5393446658454453632', name: 'Gaia 5393446658454453632', ra: 162.05388772, dec: -39.93962595, parallax: 247.215587, error: 0.051198, color: '#ee906f' },
  { id: 'Gaia DR3 4330690742322011520', name: 'Gaia 4330690742322011520', ra: 247.57481416, dec: -12.66785108, parallax: 232.138981, error: 0.026824, color: '#f7dba6' },
  { id: 'Gaia DR3 2552928187080872832', name: 'Gaia 2552928187080872832', ra: 12.29674025, dec: 5.37655661, parallax: 231.78, error: 0.018273, color: '#b3d9fd' },
  { id: 'Gaia DR3 3902874650602495232', name: 'Gaia 3902874650602495232', ra: 188.3144928, dec: 9.02209162, parallax: 231.118498, error: 0.511861, color: '#ee906f' },
  { id: 'Gaia DR3 2306965202564744064', name: 'Gaia 2306965202564744064', ra: 1.38328415, dec: -37.36774403, parallax: 230.097034, error: 0.036183, color: '#f7dba6' },
  { id: 'Gaia DR3 76868614540049408', name: 'Gaia 76868614540049408', ra: 30.05898705, dec: 13.0440712, parallax: 223.732087, error: 0.069856, color: '#ee906f' },
  { id: 'Gaia DR3 3902874650601954816', name: 'Gaia 3902874650601954816', ra: 188.31467678, dec: 9.02182921, parallax: 223.477474, error: 0.466459, color: '#ee906f' },
  { id: 'Gaia DR3 1637645127018395776', name: 'Gaia 1637645127018395776', ra: 264.10405257, dec: 68.33349764, parallax: 219.789772, error: 0.02102, color: '#f7dba6' },
  { id: 'Gaia DR3 5951824121022278144', name: 'Gaia 5951824121022278144', ra: 262.17016392, dec: -46.8991049, parallax: 219.646251, error: 0.026229, color: '#f7dba6' },
  { id: 'Gaia DR3 3757613049856225792', name: 'Gaia 3757613049856225792', ra: 162.055184, dec: -11.34280332, parallax: 219.330213, error: 0.06023, color: '#ee906f' },
  { id: 'Gaia DR3 5332606522595645952', name: 'Gaia 5332606522595645952', ra: 176.45664662, dec: -64.84305285, parallax: 215.675273, error: 0.018144, color: '#b3d9fd' },
  { id: 'Gaia DR3 2079073928612821760', name: 'Gaia 2079073928612821760', ra: 298.4819259, dec: 44.41290616, parallax: 214.574503, error: 0.047593, color: '#ee906f' },
  { id: 'Gaia DR3 2603090003484152064', name: 'Gaia 2603090003484152064', ra: 343.324111, dec: -14.26668939, parallax: 214.037989, error: 0.03562, color: '#ee906f' },
  { id: 'Gaia DR3 5254061535106490112', name: 'Gaia 5254061535106490112', ra: 161.08527551, dec: -61.2026383, parallax: 206.969775, error: 0.0448, color: '#ee906f' },
  { id: 'Gaia DR3 2441630500517079808', name: 'Gaia 2441630500517079808', ra: 1.67635043, dec: -7.54647533, parallax: 206.350039, error: 0.047446, color: '#ee906f' },
  { id: 'Gaia DR3 4752399493622045696', name: 'Gaia 4752399493622045696', ra: 43.77198593, dec: -47.01672836, parallax: 205.425085, error: 0.18572, color: '#ee906f' },
  { id: 'Gaia DR3 823773494718931968', name: 'Gaia 823773494718931968', ra: 152.83292896, dec: 49.4519889, parallax: 205.314782, error: 0.022372, color: '#f7dba6' },
  { id: 'Gaia DR3 778947814402602752', name: 'Gaia 778947814402602752', ra: 166.34205974, dec: 43.53094856, parallax: 203.887593, error: 0.03324, color: '#f7dba6' },
  { id: 'Gaia DR3 778947608243864320', name: 'Gaia 778947608243864320', ra: 166.35208968, dec: 43.52590762, parallax: 203.832344, error: 0.050037, color: '#ee906f' },
];
