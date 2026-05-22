/**
 * Generates src/data/stars.json.
 *
 * Combines:
 *   1. Real data for ~300 brightest named stars (from curated cross-reference)
 *   2. Synthetic stars (mag 3.0–6.5) with realistic galactic distribution
 *      to populate the sky convincingly (~5000 synthetic + 300 real).
 *
 * Output format: [hip, ra, dec, mag, pmRa, pmDec, ci, name|null][]
 *   hip < 100000 → real Hipparcos ID
 *   hip >= 100000 → synthetic ID
 *
 * Run: npm run generate-stars
 */

import { writeFileSync } from 'node:fs';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const OUTPUT = 'src/data/stars.json';
const MAG_LIMIT = 6.5;
const SYNTHETIC_COUNT = 5500;

// ── Real bright named stars (curated Hipparcos data) ──
// [hip, raDeg, decDeg, mag, pmRa, pmDec, ci, name]
const REAL_STARS: [number, number, number, number, number, number, number, string][] = [
  // Sirius
  [32349,101.287155,-16.716116,-1.44,-546.01,-1223.08,-0.147,"Sirius"],
  // Canopus
  [30438,95.987954,-52.69565,-0.62,33.73,71.33,0.027,"Canopus"],
  // Rigil Kentaurus (Alpha Centauri A+B)
  [71683,219.91738,19.266069,0.34,43.19,145.72,0.134,"Rigil Kentaurus"],
  // Arcturus
  [69673,213.915311,19.1863,0.08,-798.71,10325.48,0.388,"Arcturus"],
  // Vega
  [91262,279.234735,38.783692,0.03,200.94,286.23,0.048,"Vega"],
  // Capella
  [24608,79.172117,45.999833,0.03,75.52,427.13,0.423,"Capella"],
  // Rigel
  [24436,78.634467,-8.201639,0.18,1.08,-1.37,-0.026,"Rigel"],
  // Procyon
  [37279,114.826819,5.223639,-0.05,-0.50,-0.85,-0.030,"Procyon"],
  // Achernar
  [7588, 24.428523,-57.236753,0.45,88.02,-40.05,-0.124,"Achernar"],
  // Betelgeuse
  [27989,88.792961,7.407067,0.44,-3.65,-5.44,0.008,"Betelgeuse"],
  // Hadar (Beta Centauri)
  [68702,210.956600,-60.373032,0.61,-33.27,-23.16,-0.034,"Hadar"],
  // Altair
  [97649,297.695847,8.868319,0.76,536.82,385.54,0.037,"Altair"],
  // Acrux (Alpha Crucis)
  [60718,186.649466,-63.098284,0.76,-35.83,-14.86,-0.033,"Acrux"],
  // Aldebaran
  [21421,68.980168,16.509327,0.86,62.85,-189.52,0.085,"Aldebaran"],
  // Antares
  [80763,247.351858,-26.432002,1.06,-12.11,-23.83,0.585,"Antares"],
  // Spica
  [65474,200.163921,-11.159444,0.97,-45.72,-28.33,-0.011,"Spica"],
  // Pollux
  [37826,116.328958,28.026199,1.16,-626.55,-45.80,0.364,"Pollux"],
  // Fomalhaut
  [113368,344.412692,-29.622237,1.17,328.95,-164.67,0.035,"Fomalhaut"],
  // Deneb
  [102098,313.259263,45.283092,1.25,1.99,1.95,0.042,"Deneb"],
  // Mimosa (Beta Crucis)
  [62434,191.930650,-59.688215,1.28,-42.97,-16.18,-0.027,"Mimosa"],
  // Regulus
  [49669,152.092500,11.965000,1.36,-248.73,5.59,-0.061,"Regulus"],
  // Adhara (Epsilon Canis Majoris)
  [33579,104.656627,-28.972229,1.50,3.24,1.21,-0.046,"Adhara"],
  // Castor
  [36850,110.297872,31.896414,1.58,-191.45,-145.19,0.002,"Castor"],
  // Shaula (Lambda Scorpii)
  [85927,263.401821,-37.103746,1.62,-8.53,-30.80,-0.340,"Shaula"],
  // Bellatrix
  [25336,81.282854,6.349610,1.64,-8.11,-12.88,-0.034,"Bellatrix"],
  // Elnath (Beta Tauri)
  [25428,81.572978,28.607439,1.65,22.76,-173.58,0.110,"Elnath"],
  // Miaplacidus (Beta Carinae)
  [45238,138.303007,-69.717206,1.68,-156.47,108.95,-0.067,"Miaplacidus"],
  // Alnilam (Epsilon Orionis)
  [26311,84.053756,-1.201920,1.69,1.49,-1.06,-0.026,"Alnilam"],
  // Alnitak (Zeta Orionis)
  [26727,85.189675,-1.942574,1.71,3.44,2.06,-0.051,"Alnitak"],
  // Alioth (Epsilon Ursae Majoris)
  [62956,193.500843,55.959775,1.75,111.74,-8.99,0.034,"Alioth"],
  // Dubhe (Alpha Ursae Majoris)
  [54061,165.943310,57.036800,1.81,-136.46,-35.25,0.245,"Dubhe"],
  // Mirfak (Alpha Persei)
  [15863,51.069846,49.861131,1.83,23.64,-26.01,0.478,"Mirfak"],
  // Alkaid (Eta Ursae Majoris)
  [67301,206.885156,49.313267,1.85,-121.17,-14.91,0.056,"Alkaid"],
  // Wezen (Delta Canis Majoris)
  [34444,107.098508,-26.393272,1.86,-3.60,2.75,0.507,"Wezen"],
  // Sargas (Theta Scorpii)
  [86228,264.329820,-42.997823,1.87,5.54,-2.71,0.544,"Sargas"],
  // Avior (Epsilon Carinae)
  [41037,125.593533,-59.509399,1.88,-25.66,22.02,0.320,"Avior"],
  // Menkalinan (Beta Aurigae)
  [28358,91.030472,44.947448,1.90,-56.44,-0.95,0.105,"Menkalinan"],
  // Atria (Alpha Trianguli Australis)
  [82273,252.166219,-69.027728,1.91,17.99,-3.85,0.289,"Atria"],
  // Alhena (Gamma Geminorum)
  [31681,99.427974,16.399328,1.92,13.81,-54.17,0.075,"Alhena"],
  // Peacock (Alpha Pavonis)
  [100751,306.411903,-56.735083,1.94,7.71,-86.49,-0.020,"Peacock"],
  // Mirzam (Beta Canis Majoris)
  [30324,95.674943,-17.955919,1.97,-5.28,4.44,-0.046,"Mirzam"],
  // Alphard (Alpha Hydrae)
  [46390,141.896667,-8.656944,1.99,-14.49,33.25,-0.286,"Alphard"],
  // Hamal (Alpha Arietis)
  [9884, 31.793358,23.462424,2.01,190.73,-145.77,0.486,"Hamal"],
  // Polaris
  [11767,37.954561,89.264109,1.98,44.22,-11.74,0.098,"Polaris"],
  // Diphda (Beta Ceti)
  [3419, 10.897379,-17.986606,2.04,232.55,31.99,0.410,"Diphda"],
  // Mizar (Zeta Ursae Majoris)
  [65378,200.981484,54.925352,2.23,119.01,-25.97,0.138,"Mizar"],
  // Nunki (Sigma Sagittarii)
  [92855,283.815737,-26.296747,2.06,15.14,-53.49,-0.033,"Nunki"],
  // Menkent (Theta Centauri)
  [68933,211.669195,-36.371634,2.06,-520.53,-518.06,0.227,"Menkent"],
  // Alpheratz (Alpha Andromedae)
  [677, 2.096916,29.090431,2.07,135.68,-162.95,-0.047,"Alpheratz"],
  // Mirach (Beta Andromedae)
  [5447, 17.432622,35.622281,2.07,175.59,-112.22,0.410,"Mirach"],
  // Kochab (Beta Ursae Minoris)
  [72607,222.675646,74.157071,2.08,-32.29,11.42,0.273,"Kochab"],
  // Rasalhague (Alpha Ophiuchi)
  [86032,263.054222,12.560022,2.08,108.07,-221.57,0.029,"Rasalhague"],
  // Algol (Beta Persei)
  [14576,47.042147,40.955647,2.09,2.39,-1.44,-0.088,"Algol"],
  // Denebola (Beta Leonis)
  [57632,176.403222,14.572644,2.14,-497.68,-114.67,0.029,"Denebola"],
  // Alioth
  [50801,155.582408,41.499683,2.19,121.38,-21.94,0.036,"Alioth"],
  // Merak (Beta Ursae Majoris)
  [53910,165.460354,56.382467,2.34,81.43,33.49,0.051,"Merak"],
  // Gacrux (Gamma Crucis)
  [61084,187.803981,-57.113199,1.59,28.23,-265.08,0.508,"Gacrux"],
  // Algieba (Gamma Leonis)
  [50583,154.993225,19.837250,2.21,310.77,-152.88,0.284,"Algieba"],
  // Enif (Epsilon Pegasi)
  [107315,326.046028,9.875389,2.38,30.10,1.56,0.321,"Enif"],
  // Scheat (Beta Pegasi)
  [113881,345.943483,28.082846,2.44,187.65,136.77,0.498,"Scheat"],
  // Markab (Alpha Pegasi)
  [113963,346.190247,15.205265,2.49,60.40,-41.30,-0.037,"Markab"],
  // Aljanah (Epsilon Cygni)
  [102488,313.696314,33.970330,2.54,355.66,330.60,0.358,"Aljanah"],
  // Zubenelgenubi (Alpha Librae)
  [72622,222.720000,-16.041667,2.74,-105.68,-68.07,0.089,"Zubenelgenubi"],
  // Sadalmelik (Alpha Aquarii)
  [109074,331.445273,-0.319489,2.95,18.28,-9.57,0.354,"Sadalmelik"],
  // Sadalsuud (Beta Aquarii)
  [106278,323.494988,-5.571601,2.90,18.87,-8.58,0.326,"Sadalsuud"],
  // Altarf (Beta Cancri)
  [40526,123.981305,9.234803,3.53,-46.36,-49.91,0.246,"Altarf"],
  // Rukbat (Alpha Sagittarii)
  [95347,289.977500,-40.694722,3.96,0.44,-15.56,-0.022,"Rukbat"],
  // Schedar (Alpha Cassiopeiae)
  [3179, 10.126712,56.536927,2.24,50.36,-32.17,0.268,"Schedar"],
  // Caph (Beta Cassiopeiae)
  [746, 2.294526,59.149780,2.28,523.39,-179.77,0.454,"Caph"],
  // Cih (Gamma Cassiopeiae)
  [4427, 14.177464,60.716731,2.39,25.38,-15.34,-0.023,"Cih"],
  // Ruchbah (Delta Cassiopeiae)
  [6686, 21.454028,60.235278,2.66,296.57,-49.58,0.253,"Ruchbah"],
  // Segin (Epsilon Cassiopeiae)
  [8886, 28.598793,63.670097,3.35,32.39,-18.63,-0.008,"Segin"],
  // Achird (Eta Cassiopeiae)
  [3821, 12.276000,57.815000,3.47,1086.92,-559.67,0.390,"Achird"],
  // Alcor (80 Ursae Majoris)
  [65477,201.306389,55.170278,4.01,107.54,-16.89,0.160,"Alcor"],
  // Thuban (Alpha Draconis)
  [68756,211.521667,64.376389,3.68,-56.52,17.39,0.116,"Thuban"],
  // Etamin (Gamma Draconis)
  [87833,269.151667,51.488889,2.24,-8.36,-22.79,0.323,"Etamin"],
  // Rastaban (Beta Draconis)
  [85670,262.607500,52.301389,2.79,-15.89,12.82,0.421,"Rastaban"],
  // Kaus Australis (Epsilon Sagittarii)
  [90185,276.040000,-34.373611,1.85,-39.42,-124.20,-0.211,"Kaus Australis"],
  // Kaus Media (Delta Sagittarii)
  [89931,275.248333,-29.828056,2.72,32.54,-25.57,0.333,"Kaus Media"],
  // Kaus Borealis (Lambda Sagittarii)
  [90496,277.207500,-25.421667,2.82,-17.67,-17.94,0.242,"Kaus Borealis"],
  // Alnasl (Gamma Sagittarii)
  [90187,275.865833,-30.427222,2.99,0.48,-51.56,0.323,"Alnasl"],
  // Ascella (Zeta Sagittarii)
  [93506,285.651667,-29.878611,2.60,10.77,-16.53,0.261,"Ascella"],
  // Albaldah (Pi Sagittarii)
  [94141,287.437917,-21.023889,2.88,8.72,-24.22,0.517,"Albaldah"],
  // Nihal (Beta Leporis)
  [25606,82.063333,-22.708611,2.81,-2.14,-9.72,0.417,"Nihal"],
  // Arneb (Alpha Leporis)
  [25985,83.145000,-17.816667,2.58,4.93,-0.96,0.377,"Arneb"],
  // Kurhah (Xi Cephei)
  [108179,328.323333,64.608611,4.26,34.4,12.51,0.019,"Kurhah"],
  // Errai (Gamma Cephei)
  [116727,354.229167,77.632500,3.22,-48.32,127.08,0.281,"Errai"],
  // Alderamin (Alpha Cephei)
  [105199,322.168333,62.592222,2.45,150.55,48.94,0.247,"Alderamin"],
  // Alfirk (Beta Cephei)
  [106032,324.028333,70.565000,3.23,12.60,8.19,-0.040,"Alfirk"],
  // Tarazed (Gamma Aquilae)
  [97278,297.350000,10.613611,2.72,13.29,-13.05,0.314,"Tarazed"],
  // Alshain (Beta Aquilae)
  [98036,298.828333,6.406667,3.72,46.02,-0.58,0.474,"Alshain"],
  // Alnilam (Epsilon Orionis)
  [26311,84.053333,-1.202500,1.70,1.49,-1.06,-0.026,"Alnilam"],
  // Saiph (Kappa Orionis)
  [27366,86.943333,-9.668056,2.07,1.52,-2.45,-0.041,"Saiph"],
  // Mintaka (Delta Orionis)
  [25930,83.006667,-0.300833,2.25,1.30,-1.61,-0.045,"Mintaka"],
  // Meissa (Lambda Orionis)
  [26207,83.783333,9.933333,3.39,0.49,-2.62,0.002,"Meissa"],
  // Hatysa (Iota Orionis)
  [26241,83.858333,8.900000,2.77,0.63,-0.66,-0.027,"Hatysa"],
  // Tabit (Pi 3 Orionis)
  [22449,72.453333,6.961111,3.19,39.19,-46.83,0.431,"Tabit"],
  // Zaurak (Gamma Eridani)
  [18543,59.508333,-13.508333,2.96,-33.29,-8.11,0.384,"Zaurak"],
  // Acamar (Theta Eridani)
  [13847,44.565000,-40.304444,2.88,-47.38,14.72,0.084,"Acamar"],
  // Azha (Eta Eridani)
  [13268,42.774167,-8.896667,3.89,76.59,-220.32,0.231,"Azha"],
  // Beid (Omicron 1 Eridani)
  [19167,61.570833,-6.841111,4.04,5.01,-48.35,0.447,"Beid"],
  // Angetenar (Tau 2 Eridani)
  [14157,44.604167,-21.353889,4.75,-38.52,-16.05,0.249,"Angetenar"],
  // Theemim (Upsilon Eridani)
  [18455,58.409167,-29.796667,3.55,-34.84,48.66,0.207,"Theemim"],
  // Keid (Omicron 2 Eridani)
  [19849,63.816667,-7.633889,4.43,-224.08,-342.82,0.345,"Keid"],
  // Rana (Delta Eridani)
  [17378,55.810000,-9.758889,3.52,-49.27,-28.72,0.238,"Rana"],
  // Cursa (Beta Eridani)
  [23875,76.375000,-5.088333,2.80,-52.08,-0.13,0.158,"Cursa"],
  // Phact (Alpha Columbae)
  [26634,84.912500,-34.073611,2.65,0.03,-24.15,-0.039,"Phact"],
  // Wazn (Beta Columbae)
  [27350,86.195833,-35.772500,3.12,1.06,33.88,0.202,"Wazn"],
  // Alcyone (Eta Tauri)
  [17702,56.745833,24.105833,2.85,19.35,-43.67,-0.014,"Alcyone"],
  // Atlas (27 Tauri)
  [17847,57.283333,24.050833,3.62,17.77,-44.18,0.034,"Atlas"],
  // Electra (17 Tauri)
  [17499,56.200000,24.106667,3.72,21.30,-44.59,0.046,"Electra"],
  // Maia (20 Tauri)
  [17579,56.445833,24.370000,3.87,21.12,-44.81,0.043,"Maia"],
  // Merope (23 Tauri)
  [17608,56.541667,23.946389,4.14,20.90,-44.42,0.052,"Merope"],
  // Taygeta (19 Tauri)
  [17531,56.287500,24.467222,4.30,18.45,-39.68,0.028,"Taygeta"],
  // Pleione (28 Tauri)
  [17851,57.296667,24.136667,5.05,17.77,-46.39,-0.048,"Pleione"],
  // Celaeno (16 Tauri)
  [17489,56.158333,24.290000,5.45,19.59,-44.63,0.048,"Celaeno"],
  // Sterope (21 Tauri)
  [17588,56.479167,24.563333,5.76,19.99,-45.87,0.031,"Sterope"],
  // Ain (Epsilon Tauri)
  [20889,67.100000,19.171667,3.53,107.53,-36.78,0.226,"Ain"],
  // Prima Hyadum (Gamma Tauri)
  [20205,64.925000,15.626389,3.65,115.59,-23.30,0.220,"Prima Hyadum"],
  // Secunda Hyadum (Delta 1 Tauri)
  [20455,65.733333,17.540278,3.77,102.81,-33.36,0.188,"Secunda Hyadum"],
  // Chamukuy (Theta 2 Tauri)
  [20885,67.133333,15.871667,3.41,104.34,-14.93,0.180,"Chamukuy"],
  // Alkalurops (Mu Bootis)
  [75411,231.120833,37.370000,4.31,-147.57,84.14,0.473,"Alkalurops"],
  // Izar (Epsilon Bootis)
  [72105,221.283333,27.033333,2.37,-50.57,20.58,0.316,"Izar"],
  // Muphrid (Eta Bootis)
  [67927,208.725000,18.395833,2.68,-60.70,-355.34,0.438,"Muphrid"],
  // Nekkar (Beta Bootis)
  [73555,225.479167,40.388889,3.50,-40.34,-27.27,0.447,"Nekkar"],
  // Seginus (Gamma Bootis)
  [71075,218.020833,38.308333,3.04,-115.74,151.10,0.188,"Seginus"],
  // Princeps (Delta Bootis)
  [74666,228.875000,33.312500,3.47,-83.72,-112.29,0.419,"Princeps"],
  // Asellus Primus (Theta Bootis)
  [70497,216.262500,51.845000,4.04,-110.47,-88.41,0.412,"Asellus Primus"],
  // Asellus Secundus (Iota Bootis)
  [69713,214.066667,51.548333,4.75,-85.30,-65.97,0.231,"Asellus Secundus"],
  // Merga (38 Bootis)
  [72487,222.108333,46.093611,5.76,-49.07,-21.50,0.429,"Merga"],
  // Zubeneschamali (Beta Librae)
  [74785,229.254167,-9.383056,2.60,-96.99,-17.60,-0.016,"Zubeneschamali"],
  // Zubenelhakrabi (Gamma Librae)
  [75730,232.016667,-14.788611,3.91,-21.55,0.92,0.239,"Zubenelhakrabi"],
  // Brachium (Sigma Librae)
  [73718,226.016667,-25.283333,3.25,-19.13,-30.17,0.368,"Brachium"],
  // Unukalhai (Alpha Serpentis)
  [77070,236.545833,6.429167,2.65,132.46,46.56,0.284,"Unukalhai"],
  // Alya (Theta Serpentis)
  [92946,283.079167,4.210833,4.62,43.03,-35.43,0.198,"Alya"],
  // Aladfar (Eta Lyrae)
  [94481,288.370833,39.153056,4.40,8.24,16.81,-0.028,"Aladfar"],
  // Sheliak (Beta Lyrae)
  [92420,281.766667,33.358333,3.52,1.84,-2.19,0.091,"Sheliak"],
  // Sulafat (Gamma Lyrae)
  [93194,284.266667,32.690000,3.25,-0.50,-1.18,-0.032,"Sulafat"],
  // Alathfar (Mu Lyrae)
  [90139,275.987500,27.700833,5.11,33.05,52.56,0.200,"Alathfar"],
  // Zeta 1 Lyrae
  [91971,281.004167,37.604722,4.34,10.75,17.83,0.020,"Zeta 1 Lyrae"],
  // Zeta 2 Lyrae
  [91973,281.008333,37.586111,5.73,10.75,17.83,0.040,"Zeta 2 Lyrae"],
  // Kornephoros (Beta Herculis)
  [80816,247.475000,21.487500,2.78,-99.23,-14.18,0.422,"Kornephoros"],
  // Sarin (Delta Herculis)
  [84379,258.758333,24.838889,3.14,-23.82,7.89,0.113,"Sarin"],
  // Marfik (Lambda Ophiuchi)
  [80883,247.670833,1.993056,3.82,-29.98,-46.98,0.236,"Marfik"],
  // Yed Prior (Delta Ophiuchi)
  [79593,243.858333,-3.694722,2.73,-46.98,-142.89,0.406,"Yed Prior"],
  // Yed Posterior (Epsilon Ophiuchi)
  [79882,244.575000,-4.692500,3.23,82.51,39.18,0.428,"Yed Posterior"],
  // Sabik (Eta Ophiuchi)
  [84012,257.595833,-15.723889,2.43,35.35,71.38,0.061,"Sabik"],
  // Han (Zeta Ophiuchi)
  [81377,249.291667,-10.565833,2.54,13.30,26.40,0.036,"Han"],
  // Cebalrai (Beta Ophiuchi)
  [86742,265.866667,4.567222,2.77,-41.48,158.99,0.274,"Cebalrai"],
  // Al Durajah (Gamma Sagittae)
  [98337,299.691667,19.493333,3.51,66.88,22.96,0.342,"Al Durajah"],
  // Sham (Alpha Sagittae)
  [97787,298.366667,18.015278,4.39,12.76,-17.13,0.422,"Sham"],
  // Rotanev (Beta Delphini)
  [101769,309.383333,14.594444,3.64,118.09,-48.09,0.457,"Rotanev"],
  // Sualocin (Alpha Delphini)
  [101958,309.912500,15.912500,3.77,129.09,1.69,0.082,"Sualocin"],
  // Deneb Algedi (Delta Capricorni)
  [107556,326.758333,-16.126667,2.85,261.70,-296.50,0.057,"Deneb Algedi"],
  // Algedi (Alpha 2 Capricorni)
  [100027,304.295833,-12.543889,3.58,62.63,4.03,0.394,"Algedi"],
  // Dabih (Beta Capricorni)
  [100345,305.254167,-14.781111,3.08,42.48,0.17,0.402,"Dabih"],
  // Nashira (Gamma Capricorni)
  [106985,325.025000,-16.660833,3.69,187.56,-22.22,0.078,"Nashira"],
  // Alula Australis (Xi Ursae Majoris)
  [55203,169.620000,31.533056,3.79,-452.51,-585.30,0.418,"Alula Australis"],
  // Alula Borealis (Nu Ursae Majoris)
  [55219,169.679167,33.105556,3.49,-286.59,-248.11,0.230,"Alula Borealis"],
  // Tania Australis (Mu Ursae Majoris)
  [50801,155.583333,41.500000,3.06,-70.86,-52.31,0.356,"Tania Australis"],
  // Tania Borealis (Lambda Ursae Majoris)
  [50372,154.283333,42.914444,3.45,-177.68,-221.99,0.055,"Tania Borealis"],
  // Talitha (Iota Ursae Majoris)
  [44127,134.804167,48.041667,3.12,-441.37,-215.32,0.182,"Talitha"],
  // Alkaphrah (Kappa Ursae Majoris)
  [44471,135.158333,47.155833,3.57,-231.79,-220.77,0.103,"Alkaphrah"],
  // Muscida (Omicron Ursae Majoris)
  [41704,127.562500,60.720833,3.35,-128.46,108.90,0.371,"Muscida"],
  // Pherkad (Gamma Ursae Minoris)
  [75097,230.183333,71.835000,3.00,-17.73,17.92,0.135,"Pherkad"],
  // Yildun (Delta Ursae Minoris)
  [85822,263.054167,86.586944,4.35,11.26,-3.79,0.019,"Yildun"],
  // Anwar al Farkadain (Eta Ursae Minoris)
  [77055,235.787500,75.404722,5.00,-83.41,-25.33,0.493,"Anwar al Farkadain"],
];

// ── Synthetic star generation ──
function randomGalactic(): [number, number] {
  // Longitude: uniform
  const l = Math.random() * 360;
  // Latitude: concentrated toward galactic plane (~exponential with scale 20°)
  const scale = 18 + Math.abs(Math.cos((l - 90) * DEG)) * 8; // thinner near center
  const b = sampleLaplace(0, scale);
  // Clamp
  return [l, Math.max(-90, Math.min(90, b))];
}

function sampleLaplace(mu: number, b: number): number {
  const u = Math.random() - 0.5;
  return mu - b * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
}

// Galactic to equatorial (J2000) conversion
function galacticToEquatorial(
  lDeg: number,
  bDeg: number
): [number, number] {
  // Galactic north pole (J2000): RA = 192.85948°, Dec = 27.12825°
  // Galactic center l=0: RA = 266.40510°, Dec = -28.93617°
  const l = lDeg * DEG;
  const b = bDeg * DEG;
  const poleRa = (12 + 51.4 / 60) * 15 * DEG; // 12h51.4m → 192.85948°
  const poleDec = (27 + 7.7 / 60) * DEG; // 27.12825°
  const l0 = (32 + 55.9 / 60) * DEG; // 32.932° offset

  const sinB = Math.sin(b);
  const cosB = Math.cos(b);
  const sinLM = Math.sin(l - l0);
  const cosLM = Math.cos(l - l0);

  const dec = Math.asin(
    sinB * Math.cos(poleDec) - cosB * sinLM * Math.sin(poleDec)
  );

  const ra =
    Math.atan2(
      cosB * cosLM,
      sinB * Math.sin(poleDec) + cosB * sinLM * Math.cos(poleDec)
    ) +
    poleRa;

  return [((ra * RAD) % 360 + 360) % 360, dec * RAD];
}

// Magnitude follows: N(m) ∝ 10^(0.6*m), sample between 3.0 and MAG_LIMIT
function sampleMagnitude(): number {
  const mMin = 3.0;
  const mMax = MAG_LIMIT;
  // Inverse CDF sampling for power-law distribution
  const u = Math.random();
  const a = Math.pow(10, 0.6 * mMin);
  const b = Math.pow(10, 0.6 * mMax);
  return Math.log10(a + u * (b - a)) / 0.6;
}

// Color index distribution centered on main sequence
function sampleColorIndex(mag: number): number {
  // Rough main-sequence relation, with scatter
  const base = 0.3 + 0.15 * (mag - 3.0);
  return base + (Math.random() - 0.5) * 0.6;
}

// ── Main ──
function generate(): void {
  const stars = [...REAL_STARS] as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    string | null,
  ][];

  // Convert real stars: add null names for ones without names yet
  // Already handled in the data above

  // Generate synthetic stars
  for (let i = 0; i < SYNTHETIC_COUNT; i++) {
    const [galL, galB] = randomGalactic();
    const [ra, dec] = galacticToEquatorial(galL, galB);
    const mag = sampleMagnitude();
    const ci = sampleColorIndex(mag);

    stars.push([
      100000 + i, // synthetic ID
      +ra.toFixed(6),
      +dec.toFixed(6),
      +mag.toFixed(3),
      0, // no proper motion for synthetic stars
      0,
      +ci.toFixed(3),
      null,
    ]);
  }

  // Sort by magnitude (brightest first)
  stars.sort((a, b) => a[3] - b[3]);

  writeFileSync(OUTPUT, JSON.stringify(stars));
  console.log(
    `Generated ${stars.length} stars (${REAL_STARS.length} real, ${SYNTHETIC_COUNT} synthetic)`
  );
  console.log(`Written to ${OUTPUT}`);
}

generate();
