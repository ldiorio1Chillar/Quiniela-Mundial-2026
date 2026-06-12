import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getDatabase,
  ref,
  onValue,
  set,
} from 'firebase/database';

// ─── FIREBASE CONFIG ──────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: 'AIzaSyDqXSeaNMmc64Obm_Pq3JGh8sKVw3tDgyc',
  authDomain: 'quiniela-mundialista-202-e629c.firebaseapp.com',
  databaseURL:
    'https://quiniela-mundialista-202-e629c-default-rtdb.firebaseio.com',
  projectId: 'quiniela-mundialista-202-e629c',
  storageBucket: 'quiniela-mundialista-202-e629c.firebasestorage.app',
  messagingSenderId: '299169428059',
  appId: '1:299169428059:web:e3d1de8edcab7a7ba7057e',
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

// ─── DATA ────────────────────────────────────────────────────────────────────
const GROUPS = {
  A: { teams: ['México', 'Corea del Sur', 'Sudáfrica', 'Chequia'] },
  B: { teams: ['Canadá', 'Suiza', 'Qatar', 'Bosnia-Herz.'] },
  C: { teams: ['Brasil', 'Marruecos', 'Escocia', 'Haití'] },
  D: { teams: ['Estados Unidos', 'Paraguay', 'Australia', 'Turquía'] },
  E: { teams: ['Alemania', 'Ecuador', 'Costa de Marfil', 'Curazao'] },
  F: { teams: ['Países Bajos', 'Japón', 'Túnez', 'Suecia'] },
  G: { teams: ['Bélgica', 'Irán', 'Egipto', 'Nueva Zelanda'] },
  H: { teams: ['España', 'Uruguay', 'Arabia Saudita', 'Cabo Verde'] },
  I: { teams: ['Francia', 'Senegal', 'Noruega', 'Irak'] },
  J: { teams: ['Argentina', 'Austria', 'Argelia', 'Jordania'] },
  K: { teams: ['Portugal', 'Colombia', 'Uzbekistán', 'Congo DR'] },
  L: { teams: ['Inglaterra', 'Croacia', 'Ghana', 'Panamá'] },
};

const CLAUDE_PICKS = {
  'México vs Sudáfrica': [2, 0],
  'Corea del Sur vs Chequia': [1, 1],
  'Chequia vs Sudáfrica': [2, 1],
  'México vs Corea del Sur': [2, 1],
  'Chequia vs México': [0, 2],
  'Sudáfrica vs Corea del Sur': [1, 2],
  'Canadá vs Bosnia-Herz.': [2, 1],
  'Qatar vs Suiza': [0, 2],
  'Suiza vs Bosnia-Herz.': [2, 0],
  'Canadá vs Qatar': [3, 0],
  'Suiza vs Canadá': [1, 1],
  'Bosnia-Herz. vs Qatar': [2, 1],
  'Brasil vs Marruecos': [2, 1],
  'Haití vs Escocia': [0, 2],
  'Escocia vs Marruecos': [0, 2],
  'Brasil vs Haití': [4, 0],
  'Escocia vs Brasil': [0, 2],
  'Marruecos vs Haití': [3, 0],
  'Estados Unidos vs Paraguay': [2, 1],
  'Australia vs Turquía': [1, 2],
  'Turquía vs Paraguay': [1, 1],
  'Estados Unidos vs Australia': [2, 0],
  'Turquía vs Estados Unidos': [1, 2],
  'Paraguay vs Australia': [1, 1],
  'Alemania vs Ecuador': [3, 1],
  'Costa de Marfil vs Curazao': [2, 0],
  'Curazao vs Ecuador': [0, 2],
  'Alemania vs Costa de Marfil': [2, 0],
  'Curazao vs Alemania': [0, 4],
  'Ecuador vs Costa de Marfil': [1, 1],
  'Países Bajos vs Japón': [2, 1],
  'Túnez vs Suecia': [1, 2],
  'Suecia vs Japón': [1, 2],
  'Países Bajos vs Túnez': [3, 0],
  'Suecia vs Países Bajos': [0, 2],
  'Japón vs Túnez': [2, 0],
  'Bélgica vs Irán': [2, 0],
  'Egipto vs Nueva Zelanda': [2, 1],
  'Nueva Zelanda vs Irán': [0, 2],
  'Bélgica vs Egipto': [2, 1],
  'Nueva Zelanda vs Bélgica': [0, 3],
  'Irán vs Egipto': [1, 1],
  'España vs Uruguay': [2, 1],
  'Arabia Saudita vs Cabo Verde': [2, 0],
  'Cabo Verde vs Uruguay': [0, 2],
  'España vs Arabia Saudita': [3, 0],
  'Cabo Verde vs España': [0, 3],
  'Uruguay vs Arabia Saudita': [2, 1],
  'Francia vs Senegal': [2, 0],
  'Noruega vs Irak': [3, 0],
  'Irak vs Senegal': [0, 2],
  'Francia vs Noruega': [2, 1],
  'Irak vs Francia': [0, 3],
  'Senegal vs Noruega': [1, 2],
  'Argentina vs Austria': [3, 0],
  'Argelia vs Jordania': [2, 0],
  'Jordania vs Austria': [0, 2],
  'Argentina vs Argelia': [2, 0],
  'Jordania vs Argentina': [0, 3],
  'Austria vs Argelia': [1, 1],
  'Portugal vs Colombia': [2, 1],
  'Uzbekistán vs Congo DR': [1, 1],
  'Congo DR vs Colombia': [0, 2],
  'Portugal vs Uzbekistán': [3, 0],
  'Congo DR vs Portugal': [0, 3],
  'Colombia vs Uzbekistán': [2, 0],
  'Inglaterra vs Croacia': [2, 0],
  'Ghana vs Panamá': [2, 1],
  'Panamá vs Croacia': [0, 2],
  'Inglaterra vs Ghana': [3, 0],
  'Panamá vs Inglaterra': [0, 3],
  'Croacia vs Ghana': [2, 1],
};

const REASONING = {
  'México vs Sudáfrica':
    'México local en Azteca. FIFA ranking gap grande (+40 posiciones). Sudáfrica sin experiencia mundialista reciente. Ventaja de altitud en CDMX.',
  'Corea del Sur vs Chequia':
    'Equipos muy parejos en ranking FIFA. Corea con mejor forma reciente. Chequia sólida defensivamente. Empate técnicamente justificado.',
  'Brasil vs Marruecos':
    'Brasil favorito claro pero Marruecos demostró en Qatar 2022 que puede competir. Brasil se impone con clase en 2do tiempo.',
  'Haití vs Escocia':
    'Escocia claramente superior en ranking y experiencia. Haití es el equipo más débil del grupo.',
  'Estados Unidos vs Paraguay':
    'EEUU local, gran motivación de anfitrión. Paraguay competitivo pero sin estrellas. Presión local inclina la balanza.',
  'Alemania vs Ecuador':
    'Alemania recuperada post-Qatar. Kimmich-Wirtz en zona premium. Ecuador limitado. Resultado cómodo alemán.',
  'España vs Uruguay':
    'España favorita pero Uruguay tiene a Núñez/Valverde en nivel élite. 2-1 refleja que no será fácil.',
  'Francia vs Senegal':
    'Francia post-Mbappé sigue siendo potencia. Senegal sin Mané en declive. Diferencia de clase se nota.',
  'Argentina vs Austria':
    'Argentina campeona defensora, Austria no tiene nivel para competir. 3-0 suave podría ser más.',
  'Portugal vs Colombia':
    'Portugal con Leao/Felix en nivel. Colombia con Díaz/Arias. Partido interesante, Portugal más experimentado.',
  'Inglaterra vs Croacia':
    'Revancha de Euro 2020. Inglaterra más joven y hambrienta. Croacia en declive generacional post-Modric.',
};

const MATCHES_BY_GROUP = {
  A: [
    { home: 'México', away: 'Sudáfrica', date: '11 Jun', j: 1 },
    { home: 'Corea del Sur', away: 'Chequia', date: '11 Jun', j: 1 },
    { home: 'Chequia', away: 'Sudáfrica', date: '18 Jun', j: 2 },
    { home: 'México', away: 'Corea del Sur', date: '18 Jun', j: 2 },
    { home: 'Chequia', away: 'México', date: '24 Jun', j: 3 },
    { home: 'Sudáfrica', away: 'Corea del Sur', date: '24 Jun', j: 3 },
  ],
  B: [
    { home: 'Canadá', away: 'Bosnia-Herz.', date: '12 Jun', j: 1 },
    { home: 'Qatar', away: 'Suiza', date: '13 Jun', j: 1 },
    { home: 'Suiza', away: 'Bosnia-Herz.', date: '18 Jun', j: 2 },
    { home: 'Canadá', away: 'Qatar', date: '18 Jun', j: 2 },
    { home: 'Suiza', away: 'Canadá', date: '24 Jun', j: 3 },
    { home: 'Bosnia-Herz.', away: 'Qatar', date: '24 Jun', j: 3 },
  ],
  C: [
    { home: 'Brasil', away: 'Marruecos', date: '13 Jun', j: 1 },
    { home: 'Haití', away: 'Escocia', date: '13 Jun', j: 1 },
    { home: 'Escocia', away: 'Marruecos', date: '19 Jun', j: 2 },
    { home: 'Brasil', away: 'Haití', date: '19 Jun', j: 2 },
    { home: 'Escocia', away: 'Brasil', date: '24 Jun', j: 3 },
    { home: 'Marruecos', away: 'Haití', date: '24 Jun', j: 3 },
  ],
  D: [
    { home: 'Estados Unidos', away: 'Paraguay', date: '12 Jun', j: 1 },
    { home: 'Australia', away: 'Turquía', date: '13 Jun', j: 1 },
    { home: 'Turquía', away: 'Paraguay', date: '19 Jun', j: 2 },
    { home: 'Estados Unidos', away: 'Australia', date: '19 Jun', j: 2 },
    { home: 'Turquía', away: 'Estados Unidos', date: '25 Jun', j: 3 },
    { home: 'Paraguay', away: 'Australia', date: '25 Jun', j: 3 },
  ],
  E: [
    { home: 'Alemania', away: 'Ecuador', date: '13 Jun', j: 1 },
    { home: 'Costa de Marfil', away: 'Curazao', date: '13 Jun', j: 1 },
    { home: 'Curazao', away: 'Ecuador', date: '20 Jun', j: 2 },
    { home: 'Alemania', away: 'Costa de Marfil', date: '20 Jun', j: 2 },
    { home: 'Curazao', away: 'Alemania', date: '25 Jun', j: 3 },
    { home: 'Ecuador', away: 'Costa de Marfil', date: '25 Jun', j: 3 },
  ],
  F: [
    { home: 'Países Bajos', away: 'Japón', date: '14 Jun', j: 1 },
    { home: 'Túnez', away: 'Suecia', date: '14 Jun', j: 1 },
    { home: 'Suecia', away: 'Japón', date: '20 Jun', j: 2 },
    { home: 'Países Bajos', away: 'Túnez', date: '20 Jun', j: 2 },
    { home: 'Suecia', away: 'Países Bajos', date: '25 Jun', j: 3 },
    { home: 'Japón', away: 'Túnez', date: '25 Jun', j: 3 },
  ],
  G: [
    { home: 'Bélgica', away: 'Irán', date: '14 Jun', j: 1 },
    { home: 'Egipto', away: 'Nueva Zelanda', date: '14 Jun', j: 1 },
    { home: 'Nueva Zelanda', away: 'Irán', date: '21 Jun', j: 2 },
    { home: 'Bélgica', away: 'Egipto', date: '21 Jun', j: 2 },
    { home: 'Nueva Zelanda', away: 'Bélgica', date: '26 Jun', j: 3 },
    { home: 'Irán', away: 'Egipto', date: '26 Jun', j: 3 },
  ],
  H: [
    { home: 'España', away: 'Uruguay', date: '15 Jun', j: 1 },
    { home: 'Arabia Saudita', away: 'Cabo Verde', date: '15 Jun', j: 1 },
    { home: 'Cabo Verde', away: 'Uruguay', date: '21 Jun', j: 2 },
    { home: 'España', away: 'Arabia Saudita', date: '21 Jun', j: 2 },
    { home: 'Cabo Verde', away: 'España', date: '26 Jun', j: 3 },
    { home: 'Uruguay', away: 'Arabia Saudita', date: '26 Jun', j: 3 },
  ],
  I: [
    { home: 'Francia', away: 'Senegal', date: '15 Jun', j: 1 },
    { home: 'Noruega', away: 'Irak', date: '15 Jun', j: 1 },
    { home: 'Irak', away: 'Senegal', date: '21 Jun', j: 2 },
    { home: 'Francia', away: 'Noruega', date: '21 Jun', j: 2 },
    { home: 'Irak', away: 'Francia', date: '26 Jun', j: 3 },
    { home: 'Senegal', away: 'Noruega', date: '26 Jun', j: 3 },
  ],
  J: [
    { home: 'Argentina', away: 'Austria', date: '16 Jun', j: 1 },
    { home: 'Argelia', away: 'Jordania', date: '16 Jun', j: 1 },
    { home: 'Jordania', away: 'Austria', date: '22 Jun', j: 2 },
    { home: 'Argentina', away: 'Argelia', date: '22 Jun', j: 2 },
    { home: 'Jordania', away: 'Argentina', date: '27 Jun', j: 3 },
    { home: 'Austria', away: 'Argelia', date: '27 Jun', j: 3 },
  ],
  K: [
    { home: 'Portugal', away: 'Colombia', date: '16 Jun', j: 1 },
    { home: 'Uzbekistán', away: 'Congo DR', date: '16 Jun', j: 1 },
    { home: 'Congo DR', away: 'Colombia', date: '22 Jun', j: 2 },
    { home: 'Portugal', away: 'Uzbekistán', date: '22 Jun', j: 2 },
    { home: 'Congo DR', away: 'Portugal', date: '27 Jun', j: 3 },
    { home: 'Colombia', away: 'Uzbekistán', date: '27 Jun', j: 3 },
  ],
  L: [
    { home: 'Inglaterra', away: 'Croacia', date: '17 Jun', j: 1 },
    { home: 'Ghana', away: 'Panamá', date: '17 Jun', j: 1 },
    { home: 'Panamá', away: 'Croacia', date: '22 Jun', j: 2 },
    { home: 'Inglaterra', away: 'Ghana', date: '22 Jun', j: 2 },
    { home: 'Panamá', away: 'Inglaterra', date: '27 Jun', j: 3 },
    { home: 'Croacia', away: 'Ghana', date: '27 Jun', j: 3 },
  ],
};

const KO_ROUNDS = [
  {
    id: 'r32',
    label: 'Ronda de 32',
    shortLabel: 'R32',
    date: '1-5 Jul',
    matches: [
      { id: 'r32_1', home: 'México', away: 'Japón', date: '1 Jul' },
      { id: 'r32_2', home: 'Canadá', away: 'Ecuador', date: '1 Jul' },
      { id: 'r32_3', home: 'Brasil', away: 'Uruguay', date: '2 Jul' },
      { id: 'r32_4', home: 'Estados Unidos', away: 'Egipto', date: '2 Jul' },
      { id: 'r32_5', home: 'Alemania', away: 'Suiza', date: '2 Jul' },
      {
        id: 'r32_6',
        home: 'Países Bajos',
        away: 'Corea del Sur',
        date: '2 Jul',
      },
      { id: 'r32_7', home: 'Bélgica', away: 'Turquía', date: '3 Jul' },
      { id: 'r32_8', home: 'España', away: 'Marruecos', date: '3 Jul' },
      { id: 'r32_9', home: 'Francia', away: 'Croacia', date: '3 Jul' },
      { id: 'r32_10', home: 'Argentina', away: 'Colombia', date: '3 Jul' },
      { id: 'r32_11', home: 'Portugal', away: 'Austria', date: '4 Jul' },
      { id: 'r32_12', home: 'Inglaterra', away: 'Noruega', date: '4 Jul' },
      { id: 'r32_13', home: 'Paraguay', away: 'Argelia', date: '4 Jul' },
      { id: 'r32_14', home: 'Suecia', away: 'Irán', date: '4 Jul' },
      { id: 'r32_15', home: 'Costa de Marfil', away: 'Senegal', date: '5 Jul' },
      { id: 'r32_16', home: 'Ghana', away: 'Australia', date: '5 Jul' },
    ],
  },
  {
    id: 'qf',
    label: 'Cuartos de Final',
    shortLabel: 'QF',
    date: '9-12 Jul',
    matches: [
      { id: 'qf_1', home: 'W_r32_1', away: 'W_r32_2', date: '9 Jul' },
      { id: 'qf_2', home: 'W_r32_3', away: 'W_r32_4', date: '9 Jul' },
      { id: 'qf_3', home: 'W_r32_5', away: 'W_r32_6', date: '10 Jul' },
      { id: 'qf_4', home: 'W_r32_7', away: 'W_r32_8', date: '10 Jul' },
      { id: 'qf_5', home: 'W_r32_9', away: 'W_r32_10', date: '11 Jul' },
      { id: 'qf_6', home: 'W_r32_11', away: 'W_r32_12', date: '11 Jul' },
      { id: 'qf_7', home: 'W_r32_13', away: 'W_r32_14', date: '12 Jul' },
      { id: 'qf_8', home: 'W_r32_15', away: 'W_r32_16', date: '12 Jul' },
    ],
  },
  {
    id: 'sf',
    label: 'Semifinales',
    shortLabel: 'SF',
    date: '15-16 Jul',
    matches: [
      { id: 'sf_1', home: 'W_qf_1', away: 'W_qf_2', date: '15 Jul' },
      { id: 'sf_2', home: 'W_qf_3', away: 'W_qf_4', date: '15 Jul' },
      { id: 'sf_3', home: 'W_qf_5', away: 'W_qf_6', date: '16 Jul' },
      { id: 'sf_4', home: 'W_qf_7', away: 'W_qf_8', date: '16 Jul' },
    ],
  },
  {
    id: 'final',
    label: 'Final',
    shortLabel: '🏆',
    date: '18-19 Jul',
    matches: [
      {
        id: '3rd_1',
        home: 'L_sf_1',
        away: 'L_sf_2',
        date: '18 Jul',
        label: '3er Lugar',
      },
      {
        id: '3rd_2',
        home: 'L_sf_3',
        away: 'L_sf_4',
        date: '18 Jul',
        label: '3er Lugar',
      },
      {
        id: 'final_1',
        home: 'W_sf_1',
        away: 'W_sf_2',
        date: '19 Jul',
        label: '🏆 Gran Final',
      },
      {
        id: 'final_2',
        home: 'W_sf_3',
        away: 'W_sf_4',
        date: '19 Jul',
        label: '🏆 Gran Final',
      },
    ],
  },
];

const KO_CLAUDE_PICKS = {
  r32_1: {
    score: [2, 1],
    winner: 'México',
    reason:
      'México local en Norteamérica. Japón sólido defensivamente pero México con energía de anfitrión es difícil de parar.',
  },
  r32_2: {
    score: [2, 1],
    winner: 'Canadá',
    reason:
      'Canadá en casa con Davies en nivel élite. Ecuador sin profundidad suficiente para 90 minutos de KO.',
  },
  r32_3: {
    score: [2, 0],
    winner: 'Brasil',
    reason:
      'Clásico sudamericano. Brasil superior en calidad individual. Vinicius imparable en espacio abierto.',
  },
  r32_4: {
    score: [2, 1],
    winner: 'Estados Unidos',
    reason:
      'EEUU local ante 80,000 aficionados. Egipto compacto pero sin ritmo para la intensidad americana.',
  },
  r32_5: {
    score: [2, 0],
    winner: 'Alemania',
    reason:
      'Clásico germano-suizo. Alemania más profunda en plantel. Suiza sin la ventaja táctica histórica vs rivales grandes.',
  },
  r32_6: {
    score: [3, 1],
    winner: 'Países Bajos',
    reason:
      'Países Bajos con Gakpo/Dumfries en nivel élite. Corea del Sur compite pero la diferencia técnica es real.',
  },
  r32_7: {
    score: [2, 1],
    winner: 'Bélgica',
    reason:
      'Bélgica con generación de relevo. Turquía competitiva (SF Euro 2024) pero Bélgica más equilibrada en KO.',
  },
  r32_8: {
    score: [2, 1],
    winner: 'España',
    reason:
      'Marruecos siempre incómodo para España. Partido físico, España con Yamal/Pedri impone técnica. Gol tardío.',
  },
  r32_9: {
    score: [2, 0],
    winner: 'Francia',
    reason:
      'Croacia envejecida post-Modric. Francia con dos líneas de presión recupera y finaliza con autoridad.',
  },
  r32_10: {
    score: [2, 1],
    winner: 'Argentina',
    reason:
      'Sudamérica vs Sudamérica. Argentina más experimentada en presión de KO. Colombia intensa pero Argentina cierra.',
  },
  r32_11: {
    score: [3, 1],
    winner: 'Portugal',
    reason:
      'Portugal con Leao/Felix en buen estado. Austria meritoria pero sin herramientas para frenar a Portugal.',
  },
  r32_12: {
    score: [2, 1],
    winner: 'Inglaterra',
    reason:
      "Haaland vs Walker en duelo épico. Inglaterra gana con gol de cabeza en el 87'. Dramático pero justo.",
  },
  r32_13: {
    score: [1, 2],
    winner: 'Argelia',
    reason:
      'Argelia con Bennacer en gran forma. Paraguay más físico pero Argelia más técnica en espacios.',
  },
  r32_14: {
    score: [1, 2],
    winner: 'Irán',
    reason:
      'Irán más organizado defensivamente. Suecia dependiente de Isak, bien neutralizado por Irán.',
  },
  r32_15: {
    score: [2, 1],
    winner: 'Costa de Marfil',
    reason:
      'Costa de Marfil con Kessié. Senegal sin Mané en declive. CI con hambre histórica de avanzar.',
  },
  r32_16: {
    score: [2, 0],
    winner: 'Ghana',
    reason:
      'Ghana más técnica y dinámica. Australia sin argumentos suficientes para un KO de Mundial.',
  },
  qf_1: {
    score: [1, 2],
    winner: 'Países Bajos',
    reason:
      'Países Bajos vs México. Clásico doloroso (2014). Países Bajos con más experiencia en KO elimina a México.',
  },
  qf_2: {
    score: [2, 1],
    winner: 'Brasil',
    reason:
      "Brasil vs Estados Unidos. EEUU compite 75 min pero Brasil cierra con Rodrygo en el 82'.",
  },
  qf_3: {
    score: [2, 1],
    winner: 'Alemania',
    reason:
      "Alemania vs Bélgica. Partido europeo de calidad. Alemania más profunda, Bélgica se cansa en el 70'.",
  },
  qf_4: {
    score: [2, 1],
    winner: 'España',
    reason:
      'España vs Canadá. Canadá sorprendió pero España con posesión destruye planes. Yamal decide.',
  },
  qf_5: {
    score: [2, 1],
    winner: 'Francia',
    reason:
      'Francia vs Argentina. DUELO ÉPICO. Camavinga vs Mac Allister en el centro. Francia con gol en prórroga.',
  },
  qf_6: {
    score: [2, 1],
    winner: 'Portugal',
    reason:
      "Portugal vs Inglaterra. Ronaldo último mundial. Portugal gana con Leao 1v1 en el 78'. Historia.",
  },
  qf_7: {
    score: [1, 0],
    winner: 'Argelia',
    reason:
      "SORPRESA. Argelia organizada elimina a Costa de Marfil con gol de penal en el 93'. Historia del torneo.",
  },
  qf_8: {
    score: [0, 1],
    winner: 'Irán',
    reason:
      "Irán otra sorpresa. Táctica ultra-defensiva, contraataque mortal en el 88'. Historia del Mundial.",
  },
  sf_1: {
    score: [2, 1],
    winner: 'Países Bajos',
    reason:
      'Países Bajos vs Brasil. 2-1 dramático. Brasil paga precio de desgaste. Países Bajos sorprende al mundo.',
  },
  sf_2: {
    score: [2, 0],
    winner: 'España',
    reason:
      'España vs Alemania. España más fresca tácticamente. Yamal magistral. Alemania no puede con la presión alta.',
  },
  sf_3: {
    score: [2, 1],
    winner: 'Francia',
    reason:
      "Francia vs Portugal. Duelo europeo de nivel. Francia con profundidad de plantel supera a Portugal en el 110'.",
  },
  sf_4: {
    score: [3, 0],
    winner: 'Argelia',
    reason:
      'ARGELIA EN SEMIFINALES. Historia. Irán agotado. Argelia sólida y motivada gana con autoridad. Maravilla del torneo.',
  },
  '3rd_1': {
    score: [3, 1],
    winner: 'Brasil',
    reason:
      'Brasil recupera orgullo vs Alemania. Vinicius brillante. Alemania sin motivación real para el bronce.',
  },
  '3rd_2': {
    score: [1, 2],
    winner: 'Argelia',
    reason:
      'ARGELIA se lleva el bronce histórico. Portugal motivado pero Argelia escribe la historia del fútbol africano.',
  },
  final_1: {
    score: [2, 1],
    winner: 'España',
    reason:
      "ESPAÑA CAMPEONA. España vs Países Bajos. Yamal/Pedri dominan el centro. 2-1, gol de Yamal en el 89'. España bicampeona tras 16 años.",
  },
  final_2: {
    score: [2, 1],
    winner: 'Francia',
    reason:
      'Francia vs Argelia. Historia de emigración y fútbol. Francia gana pero partido político-emocional del siglo. Argelia orgullosa.',
  },
};

const FLAGS = {
  México: '🇲🇽',
  'Corea del Sur': '🇰🇷',
  Sudáfrica: '🇿🇦',
  Chequia: '🇨🇿',
  Canadá: '🇨🇦',
  Suiza: '🇨🇭',
  Qatar: '🇶🇦',
  'Bosnia-Herz.': '🇧🇦',
  Brasil: '🇧🇷',
  Marruecos: '🇲🇦',
  Escocia: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  Haití: '🇭🇹',
  'Estados Unidos': '🇺🇸',
  Paraguay: '🇵🇾',
  Australia: '🇦🇺',
  Turquía: '🇹🇷',
  Alemania: '🇩🇪',
  Ecuador: '🇪🇨',
  'Costa de Marfil': '🇨🇮',
  Curazao: '🇨🇼',
  'Países Bajos': '🇳🇱',
  Japón: '🇯🇵',
  Túnez: '🇹🇳',
  Suecia: '🇸🇪',
  Bélgica: '🇧🇪',
  Irán: '🇮🇷',
  Egipto: '🇪🇬',
  'Nueva Zelanda': '🇳🇿',
  España: '🇪🇸',
  Uruguay: '🇺🇾',
  'Arabia Saudita': '🇸🇦',
  'Cabo Verde': '🇨🇻',
  Francia: '🇫🇷',
  Senegal: '🇸🇳',
  Noruega: '🇳🇴',
  Irak: '🇮🇶',
  Argentina: '🇦🇷',
  Austria: '🇦🇹',
  Argelia: '🇩🇿',
  Jordania: '🇯🇴',
  Portugal: '🇵🇹',
  Colombia: '🇨🇴',
  Uzbekistán: '🇺🇿',
  'Congo DR': '🇨🇩',
  Inglaterra: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  Croacia: '🇭🇷',
  Ghana: '🇬🇭',
  Panamá: '🇵🇦',
};

function flag(team) {
  return FLAGS[team] || '🏳️';
}
function getMatchKey(home, away) {
  return `${home} vs ${away}`;
}

function calcPoints(pick, actual) {
  if (!actual || !pick || pick[0] === '' || pick[1] === '') return null;
  const ap = parseInt(pick[0]),
    bp = parseInt(pick[1]);
  const aa = parseInt(actual[0]),
    ba = parseInt(actual[1]);
  if (isNaN(ap) || isNaN(bp) || isNaN(aa) || isNaN(ba)) return null;
  if (ap === aa && bp === ba) return 3;
  const rp = ap > bp ? 'H' : bp > ap ? 'A' : 'D';
  const ra = aa > ba ? 'H' : ba > aa ? 'A' : 'D';
  return rp === ra ? 1 : 0;
}

function computeStandings(groupKey, actualResults) {
  const teams = GROUPS[groupKey].teams;
  const matches = MATCHES_BY_GROUP[groupKey];
  const table: Record<string, { pts: number; gf: number; ga: number; gd: number; w: number; d: number; l: number; mp: number }> = {};
  teams.forEach(
    (t) => (table[t] = { pts: 0, gf: 0, ga: 0, gd: 0, w: 0, d: 0, l: 0, mp: 0 })
  );
  matches.forEach((m) => {
    const key = getMatchKey(m.home, m.away);
    const res = actualResults[key] || ['', ''];
    if (res[0] === '' || res[1] === '') return;
    const hg = parseInt(res[0]),
      ag = parseInt(res[1]);
    if (isNaN(hg) || isNaN(ag)) return;
    table[m.home].mp++;
    table[m.away].mp++;
    table[m.home].gf += hg;
    table[m.home].ga += ag;
    table[m.away].gf += ag;
    table[m.away].ga += hg;
    table[m.home].gd += hg - ag;
    table[m.away].gd += ag - hg;
    if (hg > ag) {
      table[m.home].pts += 3;
      table[m.home].w++;
      table[m.away].l++;
    } else if (hg === ag) {
      table[m.home].pts++;
      table[m.away].pts++;
      table[m.home].d++;
      table[m.away].d++;
    } else {
      table[m.away].pts += 3;
      table[m.away].w++;
      table[m.home].l++;
    }
  });
  return Object.entries(table)
    .sort(
      (a, b) => b[1].pts - a[1].pts || b[1].gd - a[1].gd || b[1].gf - a[1].gf
    )
    .map(([team, stats]) => ({ team, ...stats }));
}

function isGroupComplete(groupKey, actualResults) {
  return MATCHES_BY_GROUP[groupKey].every((m) => {
    const r = actualResults[getMatchKey(m.home, m.away)];
    return r && r[0] !== '';
  });
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Quiniela2026() {
  const [activeTab, setActiveTab] = useState('grupos');
  const [activeGroup, setActiveGroup] = useState('A');
  const [activeKORound, setActiveKORound] = useState('r32');
  const [players, setPlayers] = useState(['Claude 🤖', 'Lucho']);
  const [picks, setPicks] = useState({});
  const [koPicks, setKoPicks] = useState({});
  const [actualResults, setActualResults] = useState({});
  const [koResults, setKoResults] = useState<Record<string, { score: [string, string]; winner?: string; loser?: string }>>({});
  const [activePlayer, setActivePlayer] = useState(1);
  const [editingMatch, setEditingMatch] = useState<string | null>(null);
  const [editResultMatch, setEditResultMatch] = useState<string | null>(null);
  const [editResultVal, setEditResultVal] = useState(['', '']);
  const [editingKOMatch, setEditingKOMatch] = useState(null);
  const [editingKOResult, setEditingKOResult] = useState(null);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [connected, setConnected] = useState(false);

  // Init Claude's hardcoded picks
  useEffect(() => {
    const claudePicks = {};
    Object.entries(CLAUDE_PICKS).forEach(([key, score]) => {
      claudePicks[key] = [String(score[0]), String(score[1])];
    });
    const claudeKO = {};
    Object.entries(KO_CLAUDE_PICKS).forEach(([matchId, data]) => {
      claudeKO[matchId] = {
        score: [String(data.score[0]), String(data.score[1])],
        winner: data.winner,
      };
    });
    setPicks((prev) => ({ ...prev, 0: claudePicks }));
    setKoPicks((prev) => ({ ...prev, 0: claudeKO }));
  }, []);

  // Firebase listeners — sync everything in real time
  useEffect(() => {
    const refs = [
      { path: 'actualResults', setter: setActualResults },
      { path: 'koResults', setter: setKoResults },
      {
        path: 'players',
        setter: (val) => {
          if (val && Array.isArray(val)) setPlayers(val);
        },
      },
    ];

    const unsubs = refs.map(({ path, setter }) => {
      const r = ref(db, path);
      return onValue(
        r,
        (snap) => {
          const val = snap.val();
          if (val !== null) setter(val);
          setConnected(true);
          setLastSync(new Date());
        },
        () => setConnected(false)
      );
    });

    // picks (per player)
    const picksRef = ref(db, 'picks');
    const unsub4 = onValue(picksRef, (snap) => {
      const val = snap.val();
      if (val) {
        setPicks((prev) => {
          const claudePick = prev[0] || {};
          return { ...val, 0: claudePick };
        });
      }
    });

    const koPicksRef = ref(db, 'koPicks');
    const unsub5 = onValue(koPicksRef, (snap) => {
      const val = snap.val();
      if (val) {
        setKoPicks((prev) => {
          const claudeKO = prev[0] || {};
          return { ...val, 0: claudeKO };
        });
      }
    });

    return () => {
      unsubs.forEach((u) => u());
      unsub4();
      unsub5();
    };
  }, []);

  // Write to Firebase
  const writeToFirebase = async (path, value) => {
    setSyncing(true);
    try {
      await set(ref(db, path), value);
      setLastSync(new Date());
    } catch (e) {
      console.error('Firebase write error:', e);
    }
    setSyncing(false);
  };

  const setPick = (playerIdx, matchKey, hg, ag) => {
    const updated = {
      ...picks,
      [playerIdx]: { ...(picks[playerIdx] || {}), [matchKey]: [hg, ag] },
    };
    setPicks(updated);
    const toWrite = { ...updated };
    delete toWrite[0]; // don't overwrite Claude's picks in Firebase
    writeToFirebase('picks', toWrite);
  };

  const setActual = (matchKey, hg, ag) => {
    const updated = { ...actualResults, [matchKey]: [hg, ag] };
    setActualResults(updated);
    writeToFirebase('actualResults', updated);
  };

  const setKOPick = (playerIdx, matchId, score, winner) => {
    const updated = {
      ...koPicks,
      [playerIdx]: {
        ...(koPicks[playerIdx] || {}),
        [matchId]: { score, winner },
      },
    };
    setKoPicks(updated);
    const toWrite = { ...updated };
    delete toWrite[0];
    writeToFirebase('koPicks', toWrite);
  };

  const setKOActual = (matchId, score, winner) => {
    const updated = { ...koResults, [matchId]: { score, winner } };
    setKoResults(updated);
    writeToFirebase('koResults', updated);
  };

  const addPlayer = () => {
    if (!newPlayerName.trim()) return;
    const updated = [...players, newPlayerName.trim()];
    setPlayers(updated);
    setNewPlayerName('');
    setShowAddPlayer(false);
    writeToFirebase('players', updated);
  };

  const getTotalPoints = (playerIdx) => {
    let pts = 0;
    Object.entries(actualResults).forEach(([key, actual]) => {
      const pick = (picks[playerIdx] || {})[key];
      if (pick) {
        const p = calcPoints(pick, actual);
        if (p !== null) pts += p;
      }
    });
    Object.entries(koResults).forEach(([matchId, actual]) => {
      const pick = (koPicks[playerIdx] || {})[matchId];
      if (pick && actual) {
        const p = calcPoints(pick.score, actual.score);
        if (p !== null) pts += p;
      }
    });
    return pts;
  };

  const getGroupPoints = (playerIdx, groupKey) => {
    let pts = 0;
    MATCHES_BY_GROUP[groupKey].forEach((m) => {
      const key = getMatchKey(m.home, m.away);
      const actual = actualResults[key];
      const pick = (picks[playerIdx] || {})[key];
      if (pick && actual) {
        const p = calcPoints(pick, actual);
        if (p !== null) pts += p;
      }
    });
    return pts;
  };

  const resolveTeam = (slot) => {
    if (!slot.includes('_')) return slot;
    if (slot.startsWith('W_')) {
      const matchId = slot.slice(2);
      const res = koResults[matchId];
      if (res?.winner) return res.winner;
      const cp = (koPicks[0] || {})[matchId];
      if (cp?.winner) return cp.winner;
      return slot;
    }
    if (slot.startsWith('L_')) {
      const matchId = slot.slice(2);
      const res = koResults[matchId];
      if (res?.loser) return res.loser;
      return slot;
    }
    return slot;
  };

  const groupsProgress = Object.keys(GROUPS).filter((g) =>
    isGroupComplete(g, actualResults)
  ).length;

  // ─── TOOLTIP MODAL ───────────────────────────────────────────────────────────
  const TooltipModal = ({ text, onClose }) => (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.75)',
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#1e293b',
          borderRadius: 12,
          padding: 20,
          border: '1px solid #334155',
          maxWidth: 380,
          width: '100%',
        }}
      >
        <div
          style={{
            color: '#60a5fa',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 1,
            marginBottom: 8,
          }}
        >
          🤖 RAZONAMIENTO CLAUDE
        </div>
        <div style={{ color: '#e2e8f0', fontSize: 14, lineHeight: 1.6 }}>
          {text}
        </div>
        <button
          onClick={onClose}
          style={{
            marginTop: 14,
            background: '#334155',
            color: '#94a3b8',
            border: 'none',
            borderRadius: 6,
            padding: '8px 20px',
            cursor: 'pointer',
            fontSize: 13,
            width: '100%',
          }}
        >
          Cerrar
        </button>
      </div>
    </div>
  );

  // ─── SCOREBOARD ──────────────────────────────────────────────────────────────
  const Scoreboard = () => (
    <div
      style={{
        background: '#0f172a',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <div
          style={{
            color: '#64748b',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          TABLA GENERAL
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: connected ? '#22c55e' : '#ef4444',
              boxShadow: connected ? '0 0 6px #22c55e' : 'none',
            }}
          />
          <span style={{ color: '#475569', fontSize: 10 }}>
            {syncing
              ? 'Sincronizando...'
              : connected
              ? 'En vivo'
              : 'Sin conexión'}
          </span>
        </div>
      </div>
      {players.map((p, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            marginBottom: 6,
            background: i === activePlayer ? '#1e3a5f' : '#1e293b',
            borderRadius: 8,
            border:
              i === activePlayer
                ? '1px solid #3b82f6'
                : '1px solid transparent',
            cursor: 'pointer',
          }}
          onClick={() => setActivePlayer(i)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background:
                  i === 0
                    ? '#7c3aed'
                    : [
                        '#1d4ed8',
                        '#059669',
                        '#dc2626',
                        '#d97706',
                        '#7c3aed',
                        '#0891b2',
                        '#be185d',
                        '#374151',
                        '#065f46',
                        '#92400e',
                        '#1e3a8a',
                        '#064e3b',
                      ][i] || '#1d4ed8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
                color: '#fff',
              }}
            >
              {i === 0 ? '🤖' : p[0].toUpperCase()}
            </div>
            <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>
              {p}
            </span>
            {i === 0 && (
              <span
                style={{
                  background: '#7c3aed22',
                  color: '#a78bfa',
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 4,
                }}
              >
                AI
              </span>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                color: '#f8fafc',
                fontWeight: 800,
                fontSize: 22,
                fontFamily: 'monospace',
              }}
            >
              {getTotalPoints(i)}
            </div>
            <div style={{ color: '#64748b', fontSize: 10 }}>PTS</div>
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        {showAddPlayer ? (
          <>
            <input
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
              placeholder="Nombre del jugador..."
              style={{
                flex: 1,
                background: '#1e293b',
                border: '1px solid #334155',
                borderRadius: 6,
                padding: '8px 12px',
                color: '#e2e8f0',
                fontSize: 13,
              }}
            />
            <button
              onClick={addPlayer}
              style={{
                background: '#1d4ed8',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px 14px',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              + Agregar
            </button>
            <button
              onClick={() => setShowAddPlayer(false)}
              style={{
                background: '#334155',
                color: '#94a3b8',
                border: 'none',
                borderRadius: 6,
                padding: '8px 14px',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              ✕
            </button>
          </>
        ) : (
          <button
            onClick={() => setShowAddPlayer(true)}
            style={{
              background: 'transparent',
              border: '1px dashed #334155',
              color: '#64748b',
              borderRadius: 6,
              padding: '8px 14px',
              cursor: 'pointer',
              fontSize: 12,
              width: '100%',
            }}
          >
            + Agregar participante
          </button>
        )}
      </div>
    </div>
  );

  // ─── MATCH CARD ──────────────────────────────────────────────────────────────
  const MatchCard = ({ match }) => {
    const key = getMatchKey(match.home, match.away);
    const claudePick = (picks[0] || {})[key] || ['', ''];
    const myPick = (picks[activePlayer] || {})[key] || ['', ''];
    const actual = actualResults[key] || ['', ''];
    const hasActual = actual[0] !== '' && actual[1] !== '';
    const myPts = hasActual ? calcPoints(myPick, actual) : null;
    const aiPts = hasActual ? calcPoints(claudePick, actual) : null;
    const isEditing = editingMatch === key;
    const isEditingResult = editResultMatch === key;
    const reasoning = REASONING[key];
    const [localEdit, setLocalEdit] = useState(myPick);
    const [localResult, setLocalResult] = useState(
      actual[0] !== '' ? actual : ['', '']
    );

    const ScorePill = ({ h, a, pts, label }) => (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          minWidth: 80,
        }}
      >
        <div style={{ color: '#64748b', fontSize: 10, fontWeight: 600 }}>
          {label}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            background:
              pts === 3
                ? '#14532d'
                : pts === 1
                ? '#78350f'
                : pts === 0
                ? '#450a0a'
                : '#1e293b',
            border: `1px solid ${
              pts === 3
                ? '#22c55e'
                : pts === 1
                ? '#f59e0b'
                : pts === 0
                ? '#ef4444'
                : '#334155'
            }`,
            borderRadius: 8,
            padding: '6px 12px',
          }}
        >
          <span
            style={{
              color: '#e2e8f0',
              fontWeight: 800,
              fontSize: 18,
              fontFamily: 'monospace',
            }}
          >
            {h !== '' ? h : '–'}
          </span>
          <span style={{ color: '#475569' }}>:</span>
          <span
            style={{
              color: '#e2e8f0',
              fontWeight: 800,
              fontSize: 18,
              fontFamily: 'monospace',
            }}
          >
            {a !== '' ? a : '–'}
          </span>
        </div>
        {pts !== null && (
          <div
            style={{
              color: pts === 3 ? '#22c55e' : pts === 1 ? '#f59e0b' : '#ef4444',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {pts === 3 ? '+3 🎯' : pts === 1 ? '+1 resultado' : '0 pts'}
          </div>
        )}
      </div>
    );

    return (
      <div
        style={{
          background: '#1e293b',
          borderRadius: 10,
          padding: 14,
          marginBottom: 10,
          border: '1px solid #334155',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <span style={{ color: '#475569', fontSize: 10, fontWeight: 700 }}>
            {match.date} · J{match.j}
          </span>
          {reasoning && (
            <button
              onClick={() => setTooltip(reasoning)}
              style={{
                background: '#1e3a5f',
                color: '#60a5fa',
                border: 'none',
                borderRadius: 4,
                padding: '2px 8px',
                cursor: 'pointer',
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              🤖 ¿Por qué?
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div style={{ textAlign: 'right', flex: 1 }}>
            <div style={{ fontSize: 20 }}>{flag(match.home)}</div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 13 }}>
              {match.home}
            </div>
          </div>
          <div style={{ color: '#475569', fontWeight: 800 }}>VS</div>
          <div style={{ textAlign: 'left', flex: 1 }}>
            <div style={{ fontSize: 20 }}>{flag(match.away)}</div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 13 }}>
              {match.away}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: 10,
          }}
        >
          <ScorePill
            h={claudePick[0]}
            a={claudePick[1]}
            pts={aiPts}
            label="Claude 🤖"
          />
          {players.slice(1).map((p, i) => {
            const pIdx = i + 1;
            const pp = (picks[pIdx] || {})[key] || ['', ''];
            const pPts = hasActual ? calcPoints(pp, actual) : null;
            return (
              <ScorePill key={pIdx} h={pp[0]} a={pp[1]} pts={pPts} label={p} />
            );
          })}
        </div>

        {hasActual && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
              background: '#0f172a',
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 10,
            }}
          >
            <span style={{ color: '#64748b', fontSize: 11, fontWeight: 700 }}>
              RESULTADO:
            </span>
            <span
              style={{
                color: '#f8fafc',
                fontWeight: 900,
                fontFamily: 'monospace',
                fontSize: 18,
              }}
            >
              {actual[0]} – {actual[1]}
            </span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 6 }}>
          {activePlayer > 0 && (
            <button
              onClick={() => {
                setEditingMatch(isEditing ? null : key);
                setLocalEdit(myPick);
              }}
              style={{
                flex: 1,
                background: isEditing ? '#1d4ed8' : '#1e3a5f',
                color: '#93c5fd',
                border: 'none',
                borderRadius: 6,
                padding: '7px 10px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {isEditing ? '✓ Cerrar' : '✏️ Mi quiniela'}
            </button>
          )}
          <button
            onClick={() => {
              setEditResultMatch(isEditingResult ? null : key);
              setLocalResult(actual[0] !== '' ? actual : ['', '']);
            }}
            style={{
              flex: 1,
              background: isEditingResult ? '#065f46' : '#0f2d1a',
              color: '#6ee7b7',
              border: 'none',
              borderRadius: 6,
              padding: '7px 10px',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {isEditingResult ? '✓ Guardar' : '⚽ Resultado'}
          </button>
        </div>

        {isEditing && activePlayer > 0 && (
          <div
            style={{
              marginTop: 10,
              background: '#0f172a',
              borderRadius: 8,
              padding: 12,
              border: '1px solid #1d4ed8',
            }}
          >
            <div
              style={{
                color: '#93c5fd',
                fontSize: 11,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              TU QUINIELA
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{ color: '#94a3b8', fontSize: 10, marginBottom: 4 }}
                >
                  {flag(match.home)} {match.home}
                </div>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={localEdit[0]}
                  onChange={(e) => setLocalEdit([e.target.value, localEdit[1]])}
                  style={{
                    width: 56,
                    textAlign: 'center',
                    background: '#1e293b',
                    border: '1px solid #3b82f6',
                    borderRadius: 6,
                    padding: '8px 4px',
                    color: '#e2e8f0',
                    fontWeight: 800,
                    fontSize: 20,
                    fontFamily: 'monospace',
                  }}
                />
              </div>
              <span style={{ color: '#475569', fontWeight: 800, fontSize: 20 }}>
                –
              </span>
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{ color: '#94a3b8', fontSize: 10, marginBottom: 4 }}
                >
                  {flag(match.away)} {match.away}
                </div>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={localEdit[1]}
                  onChange={(e) => setLocalEdit([localEdit[0], e.target.value])}
                  style={{
                    width: 56,
                    textAlign: 'center',
                    background: '#1e293b',
                    border: '1px solid #3b82f6',
                    borderRadius: 6,
                    padding: '8px 4px',
                    color: '#e2e8f0',
                    fontWeight: 800,
                    fontSize: 20,
                    fontFamily: 'monospace',
                  }}
                />
              </div>
            </div>
            <button
              onClick={() => {
                setPick(activePlayer, key, localEdit[0], localEdit[1]);
                setEditingMatch(null);
              }}
              style={{
                marginTop: 10,
                width: '100%',
                background: '#1d4ed8',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              ✓ Guardar
            </button>
          </div>
        )}

        {isEditingResult && (
          <div
            style={{
              marginTop: 10,
              background: '#0f172a',
              borderRadius: 8,
              padding: 12,
              border: '1px solid #059669',
            }}
          >
            <div
              style={{
                color: '#6ee7b7',
                fontSize: 11,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              RESULTADO REAL
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center',
              }}
            >
              <input
                type="number"
                min="0"
                max="20"
                value={localResult[0]}
                onChange={(e) =>
                  setLocalResult([e.target.value, localResult[1]])
                }
                style={{
                  width: 56,
                  textAlign: 'center',
                  background: '#1e293b',
                  border: '1px solid #059669',
                  borderRadius: 6,
                  padding: '8px 4px',
                  color: '#e2e8f0',
                  fontWeight: 800,
                  fontSize: 20,
                  fontFamily: 'monospace',
                }}
              />
              <span style={{ color: '#475569', fontWeight: 800, fontSize: 20 }}>
                –
              </span>
              <input
                type="number"
                min="0"
                max="20"
                value={localResult[1]}
                onChange={(e) =>
                  setLocalResult([localResult[0], e.target.value])
                }
                style={{
                  width: 56,
                  textAlign: 'center',
                  background: '#1e293b',
                  border: '1px solid #059669',
                  borderRadius: 6,
                  padding: '8px 4px',
                  color: '#e2e8f0',
                  fontWeight: 800,
                  fontSize: 20,
                  fontFamily: 'monospace',
                }}
              />
              <button
                onClick={() => {
                  setActual(key, localResult[0], localResult[1]);
                  setEditResultMatch(null);
                }}
                style={{
                  background: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                ✓
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ─── KO MATCH CARD ───────────────────────────────────────────────────────────
  const KOMatchCard = ({ match }) => {
    const homeTeam = resolveTeam(match.home);
    const awayTeam = resolveTeam(match.away);
    const claudeKOPick = (koPicks[0] || {})[match.id] || {
      score: ['', ''],
      winner: '',
    };
    const myKOPick = (koPicks[activePlayer] || {})[match.id] || {
      score: ['', ''],
      winner: '',
    };
    const actualKO = koResults[match.id] || null;
    const hasActual = actualKO?.score && actualKO.score[0] !== '';
    const aiPts = hasActual
      ? calcPoints(claudeKOPick.score, actualKO.score)
      : null;
    const myPts = hasActual ? calcPoints(myKOPick.score, actualKO.score) : null;
    const koReasoning = KO_CLAUDE_PICKS[match.id]?.reason;
    const isEditingKO = editingKOMatch === match.id;
    const isEditingKORes = editingKOResult === match.id;
    const [localScore, setLocalScore] = useState(myKOPick.score || ['', '']);
    const [localWinner, setLocalWinner] = useState(myKOPick.winner || '');
    const [localResScore, setLocalResScore] = useState(
      hasActual ? actualKO.score : ['', '']
    );
    const [localResWinner, setLocalResWinner] = useState(
      hasActual ? actualKO.winner : ''
    );
    const isSlot = homeTeam === match.home || awayTeam === match.away;

    const ScorePill = ({ score, winner, pts, label }) => (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          minWidth: 90,
        }}
      >
        <div style={{ color: '#64748b', fontSize: 10, fontWeight: 600 }}>
          {label}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            background:
              pts === 3
                ? '#14532d'
                : pts === 1
                ? '#78350f'
                : pts === 0
                ? '#450a0a'
                : '#1e293b',
            border: `1px solid ${
              pts === 3
                ? '#22c55e'
                : pts === 1
                ? '#f59e0b'
                : pts === 0
                ? '#ef4444'
                : '#334155'
            }`,
            borderRadius: 8,
            padding: '6px 12px',
          }}
        >
          <span
            style={{
              color: '#e2e8f0',
              fontWeight: 800,
              fontSize: 18,
              fontFamily: 'monospace',
            }}
          >
            {score[0] !== '' ? score[0] : '–'}
          </span>
          <span style={{ color: '#475569' }}>:</span>
          <span
            style={{
              color: '#e2e8f0',
              fontWeight: 800,
              fontSize: 18,
              fontFamily: 'monospace',
            }}
          >
            {score[1] !== '' ? score[1] : '–'}
          </span>
        </div>
        {winner && (
          <div style={{ color: '#94a3b8', fontSize: 10 }}>
            → {flag(winner)} {winner}
          </div>
        )}
        {pts !== null && (
          <div
            style={{
              color: pts === 3 ? '#22c55e' : pts === 1 ? '#f59e0b' : '#ef4444',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {pts === 3 ? '+3 🎯' : pts === 1 ? '+1' : '0'}
          </div>
        )}
      </div>
    );

    return (
      <div
        style={{
          background: '#1e293b',
          borderRadius: 10,
          padding: 14,
          marginBottom: 10,
          border: match.label?.includes('Final')
            ? '1px solid #f59e0b88'
            : '1px solid #334155',
        }}
      >
        {match.label && (
          <div
            style={{
              color: match.label.includes('Final') ? '#f59e0b' : '#64748b',
              fontSize: 10,
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            {match.label.toUpperCase()} · {match.date}
          </div>
        )}
        {!match.label && (
          <div style={{ color: '#475569', fontSize: 10, marginBottom: 6 }}>
            {match.date}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div style={{ textAlign: 'right', flex: 1 }}>
            <div style={{ fontSize: 20 }}>{flag(homeTeam)}</div>
            <div
              style={{
                color: isSlot ? '#475569' : '#e2e8f0',
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              {homeTeam}
            </div>
          </div>
          <div style={{ color: '#475569', fontWeight: 800 }}>VS</div>
          <div style={{ textAlign: 'left', flex: 1 }}>
            <div style={{ fontSize: 20 }}>{flag(awayTeam)}</div>
            <div
              style={{
                color: isSlot ? '#475569' : '#e2e8f0',
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              {awayTeam}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: 10,
          }}
        >
          <ScorePill
            score={claudeKOPick.score}
            winner={claudeKOPick.winner}
            pts={aiPts}
            label="Claude 🤖"
          />
          {players.slice(1).map((p, i) => {
            const pIdx = i + 1;
            const pp = (koPicks[pIdx] || {})[match.id] || {
              score: ['', ''],
              winner: '',
            };
            const pPts = hasActual
              ? calcPoints(pp.score, actualKO.score)
              : null;
            return (
              <ScorePill
                key={pIdx}
                score={pp.score}
                winner={pp.winner}
                pts={pPts}
                label={p}
              />
            );
          })}
        </div>

        {hasActual && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
              background: '#0f172a',
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 10,
            }}
          >
            <span style={{ color: '#64748b', fontSize: 11, fontWeight: 700 }}>
              RESULTADO:
            </span>
            <span
              style={{
                color: '#f8fafc',
                fontWeight: 900,
                fontFamily: 'monospace',
                fontSize: 18,
              }}
            >
              {actualKO.score[0]} – {actualKO.score[1]}
            </span>
            {actualKO.winner && (
              <span style={{ color: '#22c55e', fontSize: 12, fontWeight: 700 }}>
                → {flag(actualKO.winner)} {actualKO.winner}
              </span>
            )}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            gap: 6,
            marginBottom: isEditingKO || isEditingKORes ? 10 : 0,
          }}
        >
          {koReasoning && (
            <button
              onClick={() => setTooltip(koReasoning)}
              style={{
                background: '#1e3a5f',
                color: '#60a5fa',
                border: 'none',
                borderRadius: 6,
                padding: '7px 10px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              🤖
            </button>
          )}
          {activePlayer > 0 && (
            <button
              onClick={() => {
                setEditingKOMatch(isEditingKO ? null : match.id);
                setLocalScore(myKOPick.score || ['', '']);
                setLocalWinner(myKOPick.winner || '');
              }}
              style={{
                flex: 1,
                background: isEditingKO ? '#1d4ed8' : '#1e3a5f',
                color: '#93c5fd',
                border: 'none',
                borderRadius: 6,
                padding: '7px 10px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {isEditingKO ? '✓ Cerrar' : '✏️ Mi quiniela'}
            </button>
          )}
          <button
            onClick={() => {
              setEditingKOResult(isEditingKORes ? null : match.id);
              setLocalResScore(hasActual ? actualKO.score : ['', '']);
              setLocalResWinner(hasActual ? actualKO.winner : '');
            }}
            style={{
              flex: 1,
              background: isEditingKORes ? '#065f46' : '#0f2d1a',
              color: '#6ee7b7',
              border: 'none',
              borderRadius: 6,
              padding: '7px 10px',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {isEditingKORes ? '✓ Guardar' : '⚽ Resultado'}
          </button>
        </div>

        {isEditingKO && activePlayer > 0 && (
          <div
            style={{
              background: '#0f172a',
              borderRadius: 8,
              padding: 12,
              border: '1px solid #1d4ed8',
            }}
          >
            <div
              style={{
                color: '#93c5fd',
                fontSize: 11,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              TU QUINIELA — SCORE + GANADOR
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center',
                marginBottom: 10,
              }}
            >
              <input
                type="number"
                min="0"
                max="20"
                value={localScore[0]}
                onChange={(e) => setLocalScore([e.target.value, localScore[1]])}
                style={{
                  width: 56,
                  textAlign: 'center',
                  background: '#1e293b',
                  border: '1px solid #3b82f6',
                  borderRadius: 6,
                  padding: '8px 4px',
                  color: '#e2e8f0',
                  fontWeight: 800,
                  fontSize: 20,
                  fontFamily: 'monospace',
                }}
              />
              <span style={{ color: '#475569', fontWeight: 800, fontSize: 20 }}>
                –
              </span>
              <input
                type="number"
                min="0"
                max="20"
                value={localScore[1]}
                onChange={(e) => setLocalScore([localScore[0], e.target.value])}
                style={{
                  width: 56,
                  textAlign: 'center',
                  background: '#1e293b',
                  border: '1px solid #3b82f6',
                  borderRadius: 6,
                  padding: '8px 4px',
                  color: '#e2e8f0',
                  fontWeight: 800,
                  fontSize: 20,
                  fontFamily: 'monospace',
                }}
              />
            </div>
            <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 6 }}>
              ¿Quién avanza?
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              {[homeTeam, awayTeam]
                .filter((t) => !t.includes('_'))
                .map((team) => (
                  <button
                    key={team}
                    onClick={() => setLocalWinner(team)}
                    style={{
                      flex: 1,
                      background: localWinner === team ? '#1d4ed8' : '#1e293b',
                      color: localWinner === team ? '#fff' : '#94a3b8',
                      border: `1px solid ${
                        localWinner === team ? '#3b82f6' : '#334155'
                      }`,
                      borderRadius: 6,
                      padding: '8px',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {flag(team)} {team}
                  </button>
                ))}
            </div>
            <button
              onClick={() => {
                setKOPick(activePlayer, match.id, localScore, localWinner);
                setEditingKOMatch(null);
              }}
              style={{
                width: '100%',
                background: '#1d4ed8',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              ✓ Guardar
            </button>
          </div>
        )}

        {isEditingKORes && (
          <div
            style={{
              background: '#0f172a',
              borderRadius: 8,
              padding: 12,
              border: '1px solid #059669',
            }}
          >
            <div
              style={{
                color: '#6ee7b7',
                fontSize: 11,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              RESULTADO REAL
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center',
                marginBottom: 10,
              }}
            >
              <input
                type="number"
                min="0"
                max="20"
                value={localResScore[0]}
                onChange={(e) =>
                  setLocalResScore([e.target.value, localResScore[1]])
                }
                style={{
                  width: 56,
                  textAlign: 'center',
                  background: '#1e293b',
                  border: '1px solid #059669',
                  borderRadius: 6,
                  padding: '8px 4px',
                  color: '#e2e8f0',
                  fontWeight: 800,
                  fontSize: 20,
                  fontFamily: 'monospace',
                }}
              />
              <span style={{ color: '#475569', fontWeight: 800, fontSize: 20 }}>
                –
              </span>
              <input
                type="number"
                min="0"
                max="20"
                value={localResScore[1]}
                onChange={(e) =>
                  setLocalResScore([localResScore[0], e.target.value])
                }
                style={{
                  width: 56,
                  textAlign: 'center',
                  background: '#1e293b',
                  border: '1px solid #059669',
                  borderRadius: 6,
                  padding: '8px 4px',
                  color: '#e2e8f0',
                  fontWeight: 800,
                  fontSize: 20,
                  fontFamily: 'monospace',
                }}
              />
            </div>
            <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 6 }}>
              ¿Quién avanzó?
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              {[homeTeam, awayTeam]
                .filter((t) => !t.includes('_'))
                .map((team) => (
                  <button
                    key={team}
                    onClick={() => setLocalResWinner(team)}
                    style={{
                      flex: 1,
                      background:
                        localResWinner === team ? '#065f46' : '#1e293b',
                      color: localResWinner === team ? '#fff' : '#94a3b8',
                      border: `1px solid ${
                        localResWinner === team ? '#059669' : '#334155'
                      }`,
                      borderRadius: 6,
                      padding: '8px',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {flag(team)} {team}
                  </button>
                ))}
            </div>
            <button
              onClick={() => {
                setKOActual(match.id, localResScore, localResWinner);
                setEditingKOResult(null);
              }}
              style={{
                width: '100%',
                background: '#059669',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              ✓ Confirmar resultado
            </button>
          </div>
        )}
      </div>
    );
  };

  // ─── GROUP VIEW ──────────────────────────────────────────────────────────────
  const GroupView = () => {
    const standings = computeStandings(activeGroup, actualResults);
    const matches = MATCHES_BY_GROUP[activeGroup];
    return (
      <div>
        <div
          style={{
            display: 'flex',
            gap: 4,
            flexWrap: 'wrap',
            marginBottom: 16,
          }}
        >
          {Object.keys(GROUPS).map((g) => {
            const complete = isGroupComplete(g, actualResults);
            return (
              <button
                key={g}
                onClick={() => setActiveGroup(g)}
                style={{
                  background: activeGroup === g ? '#1d4ed8' : '#1e293b',
                  color:
                    activeGroup === g
                      ? '#fff'
                      : complete
                      ? '#22c55e'
                      : '#64748b',
                  border:
                    activeGroup === g
                      ? '1px solid #3b82f6'
                      : complete
                      ? '1px solid #22c55e44'
                      : '1px solid #334155',
                  borderRadius: 6,
                  padding: '6px 12px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {g}
              </button>
            );
          })}
        </div>
        <div
          style={{
            background: '#0f172a',
            borderRadius: 10,
            padding: 14,
            marginBottom: 14,
            border: '1px solid #1e3a5f',
          }}
        >
          <div
            style={{
              color: '#3b82f6',
              fontWeight: 800,
              fontSize: 15,
              marginBottom: 10,
            }}
          >
            GRUPO {activeGroup}
          </div>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}
          >
            <thead>
              <tr style={{ color: '#475569' }}>
                <th style={{ textAlign: 'left', padding: '4px 0' }}>#</th>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>
                  Equipo
                </th>
                <th style={{ textAlign: 'center' }}>PJ</th>
                <th style={{ textAlign: 'center' }}>GF</th>
                <th style={{ textAlign: 'center' }}>GC</th>
                <th style={{ textAlign: 'center' }}>DG</th>
                <th style={{ textAlign: 'center', color: '#94a3b8' }}>PTS</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((s, i) => (
                <tr
                  key={s.team}
                  style={{
                    borderTop: '1px solid #1e293b',
                    background: i < 2 ? '#0d2137' : 'transparent',
                  }}
                >
                  <td
                    style={{
                      padding: '6px 0',
                      color: i < 2 ? '#22c55e' : '#475569',
                      fontWeight: 700,
                    }}
                  >
                    {i + 1}
                  </td>
                  <td
                    style={{
                      padding: '6px 6px',
                      color: '#e2e8f0',
                      fontWeight: 600,
                    }}
                  >
                    {flag(s.team)} {s.team}
                  </td>
                  <td style={{ textAlign: 'center', color: '#94a3b8' }}>
                    {s.mp}
                  </td>
                  <td style={{ textAlign: 'center', color: '#94a3b8' }}>
                    {s.gf}
                  </td>
                  <td style={{ textAlign: 'center', color: '#94a3b8' }}>
                    {s.ga}
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      color:
                        s.gd > 0 ? '#22c55e' : s.gd < 0 ? '#ef4444' : '#94a3b8',
                    }}
                  >
                    {s.gd > 0 ? '+' : ''}
                    {s.gd}
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      color: '#f8fafc',
                      fontWeight: 800,
                    }}
                  >
                    {s.pts}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div
            style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}
          >
            {players.map((p, i) => (
              <div
                key={i}
                style={{
                  background: '#1e293b',
                  borderRadius: 6,
                  padding: '4px 10px',
                  fontSize: 11,
                  color: '#94a3b8',
                }}
              >
                {p}:{' '}
                <span style={{ color: '#f8fafc', fontWeight: 700 }}>
                  {getGroupPoints(i, activeGroup)} pts
                </span>
              </div>
            ))}
          </div>
        </div>
        {[1, 2, 3].map((j) => (
          <div key={j} style={{ marginBottom: 16 }}>
            <div
              style={{
                color: '#475569',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              JORNADA {j}
            </div>
            {matches
              .filter((m) => m.j === j)
              .map((m, idx) => (
                <MatchCard key={idx} match={m} />
              ))}
          </div>
        ))}
      </div>
    );
  };

  // ─── KO VIEW ─────────────────────────────────────────────────────────────────
  const KOView = () => {
    const round = KO_ROUNDS.find((r) => r.id === activeKORound);
    return (
      <div>
        {groupsProgress < 12 && (
          <div
            style={{
              background: '#1c1400',
              border: '1px solid #f59e0b44',
              borderRadius: 10,
              padding: 14,
              marginBottom: 16,
              display: 'flex',
              gap: 10,
            }}
          >
            <span style={{ fontSize: 20 }}>🔒</span>
            <div>
              <div style={{ color: '#f59e0b', fontWeight: 700, fontSize: 13 }}>
                Grupos en curso — {groupsProgress}/12 completos
              </div>
              <div style={{ color: '#92400e', fontSize: 11 }}>
                Los equipos mostrados son proyecciones. Puedes quinielar ya.
              </div>
            </div>
          </div>
        )}
        <div
          style={{
            display: 'flex',
            gap: 4,
            marginBottom: 16,
            overflowX: 'auto',
          }}
        >
          {KO_ROUNDS.map((r) => (
            <button
              key={r.id}
              onClick={() => setActiveKORound(r.id)}
              style={{
                flexShrink: 0,
                background: activeKORound === r.id ? '#1d4ed8' : '#1e293b',
                color: activeKORound === r.id ? '#fff' : '#64748b',
                border:
                  activeKORound === r.id
                    ? '1px solid #3b82f6'
                    : '1px solid #334155',
                borderRadius: 6,
                padding: '8px 14px',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              {r.shortLabel}
              <div style={{ fontSize: 9, opacity: 0.6 }}>{r.date}</div>
            </button>
          ))}
        </div>
        <div
          style={{
            color: '#3b82f6',
            fontWeight: 800,
            fontSize: 15,
            marginBottom: 14,
          }}
        >
          {round?.label} · {round?.date}
        </div>
        {round?.matches.map((m) => (
          <KOMatchCard key={m.id} match={m} />
        ))}
      </div>
    );
  };

  // ─── OVERVIEW ────────────────────────────────────────────────────────────────
  const Overview = () => (
    <div>
      <div
        style={{
          background: '#1e293b',
          borderRadius: 10,
          padding: 14,
          marginBottom: 16,
          border: '1px solid #7c3aed44',
        }}
      >
        <div
          style={{
            color: '#a78bfa',
            fontWeight: 700,
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          🤖 PRONÓSTICO CLAUDE — RESUMEN
        </div>
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}
        >
          {[
            { label: 'Campeón', team: 'España', icon: '🏆' },
            { label: 'Subcampeón', team: 'Países Bajos', icon: '🥈' },
            { label: '3er Lugar', team: 'Brasil', icon: '🥉' },
            { label: 'Gran Sorpresa', team: 'Argelia', icon: '⚡' },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: '#0f172a',
                borderRadius: 8,
                padding: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div>
                <div style={{ color: '#475569', fontSize: 10 }}>
                  {item.label}
                </div>
                <div
                  style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 12 }}
                >
                  {flag(item.team)} {item.team}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {Object.keys(GROUPS).map((g) => {
        const total = MATCHES_BY_GROUP[g].length;
        const played = MATCHES_BY_GROUP[g].filter((m) => {
          const r = actualResults[getMatchKey(m.home, m.away)];
          return r && r[0] !== '';
        }).length;
        const pct = Math.round((played / total) * 100);
        return (
          <div
            key={g}
            onClick={() => {
              setActiveGroup(g);
              setActiveTab('grupos');
            }}
            style={{
              background: '#1e293b',
              borderRadius: 10,
              padding: 12,
              marginBottom: 8,
              border: '1px solid #334155',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: played === total ? '#22c55e' : '#3b82f6',
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              {played === total ? '✓' : g}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  gap: 4,
                  flexWrap: 'wrap',
                  marginBottom: 4,
                }}
              >
                {GROUPS[g].teams.map((t, i) => (
                  <span key={t} style={{ fontSize: 11, color: '#94a3b8' }}>
                    {flag(t)} {t}
                    {i < 3 ? ' ·' : ''}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  style={{
                    flex: 1,
                    height: 4,
                    background: '#0f172a',
                    borderRadius: 2,
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: pct === 100 ? '#22c55e' : '#3b82f6',
                      borderRadius: 2,
                    }}
                  />
                </div>
                <span style={{ color: '#475569', fontSize: 10 }}>
                  {played}/{total}
                </span>
              </div>
            </div>
            <div style={{ color: '#475569' }}>›</div>
          </div>
        );
      })}
    </div>
  );

  // ─── LAYOUT ──────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0f172a',
        fontFamily: "'Inter', system-ui, sans-serif",
        color: '#e2e8f0',
        maxWidth: 540,
        margin: '0 auto',
        padding: 16,
      }}
    >
      {tooltip && (
        <TooltipModal text={tooltip} onClose={() => setTooltip(null)} />
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
          borderBottom: '1px solid #1e293b',
          paddingBottom: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#f8fafc' }}>
            🏆 Mundial 2026
          </div>
          <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
            USA · Canada · México · 11 Jun — 19 Jul
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, color: '#475569' }}>JUGANDO COMO</div>
          <select
            value={activePlayer}
            onChange={(e) => setActivePlayer(Number(e.target.value))}
            style={{
              background: '#1e293b',
              border: '1px solid #334155',
              color: '#e2e8f0',
              borderRadius: 6,
              padding: '4px 8px',
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            {players.map((p, i) => (
              <option key={i} value={i}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Scoreboard />

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, fontSize: 11 }}>
        <div
          style={{
            flex: 1,
            background: '#14532d',
            borderRadius: 6,
            padding: '6px 8px',
            textAlign: 'center',
            color: '#22c55e',
            fontWeight: 700,
          }}
        >
          🎯 Exacto = 3
        </div>
        <div
          style={{
            flex: 1,
            background: '#78350f',
            borderRadius: 6,
            padding: '6px 8px',
            textAlign: 'center',
            color: '#f59e0b',
            fontWeight: 700,
          }}
        >
          ✓ Resultado = 1
        </div>
        <div
          style={{
            flex: 1,
            background: '#450a0a',
            borderRadius: 6,
            padding: '6px 8px',
            textAlign: 'center',
            color: '#ef4444',
            fontWeight: 700,
          }}
        >
          ✗ Error = 0
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {[
          { id: 'grupos', label: '⚽ Grupos' },
          { id: 'eliminatoria', label: '🏆 KO' },
          { id: 'overview', label: '📊 Resumen' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: 8,
              background: activeTab === t.id ? '#1d4ed8' : '#1e293b',
              color: activeTab === t.id ? '#fff' : '#64748b',
              border:
                activeTab === t.id ? '1px solid #3b82f6' : '1px solid #334155',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'grupos' && <GroupView />}
      {activeTab === 'eliminatoria' && <KOView />}
      {activeTab === 'overview' && <Overview />}

      <div
        style={{
          textAlign: 'center',
          marginTop: 24,
          color: '#334155',
          fontSize: 10,
        }}
      >
        Firebase Realtime Sync · Quiniela Mundial 2026 v3.0
      </div>
    </div>
  );
}
