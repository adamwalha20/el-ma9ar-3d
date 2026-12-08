export const DESIGN_PRESETS = {
  traditional: {
    id: 'traditional',
    label: 'Dar Tounsia (Traditionnel)',
    description: 'Zellige, Sedari, Mergoum, Fanous & Feskia dans la jarda',
    rawMode: false,
    woodworkColor: '#6b8f82',
    gateColor: '#76b9e8',
    timeOfDay: 'sunset',
    rooms: {
      salon: { wall: '#f6f2ea', floor: 'zellige' },
      hall: { wall: '#f6f2ea', floor: 'zellige' },
      bedroom: { wall: '#f5efe4', floor: 'terracotta' },
      tealRoom: { wall: '#b7d4cf', floor: 'zellige' },
      kitchen: { wall: '#f4f0e8', floor: 'zellige' },
      courtyard: { wall: '#e8e0d2', floor: 'terracotta' },
    },
    items: [
      // === BIG CENTRAL HALL (Wast Eddar: x -3.2..4.2, z -2.8..2.6) ===
      // Large central Mergoum rug, Sedari & coffee table in the main salon area
      { type: 'mergoum', x: -0.2, z: -0.9, rotY: 0, scale: 1.45, color: '#b83c2c' },
      { type: 'sedari', x: -0.2, z: -1.6, rotY: 0, scale: 1.05, color: '#a6362c' },
      { type: 'coffee_table', x: 0.0, z: -0.85, rotY: 0, scale: 1.1, color: '#7a5233' },
      // KOUJINA EN L on the right side of the big hall (exact L-kitchen corner!)
      { type: 'kitchen_l', x: 3.35, z: 1.25, rotY: 0, scale: 1.0, color: '#5c7c73' },
      { type: 'fridge', x: 3.65, z: -0.45, rotY: -Math.PI / 2, scale: 0.92, color: '#d9dfe2' },
      { type: 'dining_set', x: 1.85, z: -1.55, rotY: 0, scale: 0.92, color: '#7a5436' },
      { type: 'fanous_lamp', x: -2.65, z: -2.25, rotY: 0, scale: 1.0, color: '#d4a24c' },

      // === BIT EL QA3DA & TV ⭐ (MAIN HANGOUT FOR 6 FRIENDS: x -4.2..-0.2, z -7.0..-2.8) ===
      { type: 'mergoum', x: -2.25, z: -4.95, rotY: 0, scale: 1.25, color: '#b83c2c' },
      { type: 'sedari', x: -2.55, z: -5.65, rotY: 0, scale: 1.15, color: '#a6362c' },
      { type: 'tv_unit', x: -0.65, z: -4.95, rotY: -Math.PI / 2, scale: 1.05, color: '#4e392a' },
      { type: 'chicha_meida', x: -2.2, z: -4.9, rotY: 0, scale: 1.1, color: '#c98a3c' },
      { type: 'fanous_lamp', x: -3.65, z: -3.35, rotY: 0, scale: 1.0, color: '#d4a24c' },
      { type: 'ac_unit', x: -2.2, z: -6.75, rotY: 0, scale: 1.0, color: '#eef1f4' },

      // === TOP-LEFT TEAL ROOM (Bit El Khazna: x -6.8..-4.2, z -6.2..-2.8) ===
      { type: 'desk', x: -5.5, z: -5.3, rotY: 0, scale: 0.95, color: '#8c623e' },
      { type: 'bookshelf', x: -4.65, z: -4.3, rotY: -Math.PI / 2, scale: 0.95, color: '#6f4c32' },
      { type: 'fanous_lamp', x: -6.25, z: -5.65, rotY: 0, scale: 0.9, color: '#d4a24c' },

      // === MIDDLE-LEFT ROOM (Bit Essala: x -6.8..-3.2, z -2.8..0.8) ===
      { type: 'sofa', x: -5.1, z: -1.9, rotY: 0, scale: 0.9, color: '#a6362c' },
      { type: 'coffee_table', x: -4.9, z: -0.7, rotY: 0, scale: 0.85, color: '#7a5233' },
      { type: 'potted_plant', x: -3.75, z: -2.3, rotY: 0, scale: 0.9, color: '#b85d3b' },

      // === BOTTOM-LEFT ROOM (Hammam & SDB: x -5.6..-3.2, z 0.8..3.4) ===
      { type: 'bathroom_set', x: -4.4, z: 2.85, rotY: Math.PI, scale: 1.0, color: '#e8e4dc' },

      // === COURTYARD & BOTTOM GARDEN (Jarda & Sahn) ===
      { type: 'feskia', x: 0.4, z: 6.2, rotY: 0, scale: 1.0, color: '#297996' },
      { type: 'pergola', x: 5.0, z: 4.4, rotY: Math.PI / 2, scale: 0.95, color: '#7b5336' },
      { type: 'outdoor_lounge', x: 5.2, z: 4.4, rotY: -Math.PI / 2, scale: 1.0, color: '#d9ccb8' },
      { type: 'bbq', x: -1.2, z: 8.6, rotY: 0, scale: 1.0, color: '#363636' },
      { type: 'potted_plant', x: 4.75, z: -2.4, rotY: 0, scale: 1.0, color: '#b85d3b' },
      { type: 'potted_plant', x: 4.75, z: 2.3, rotY: 0, scale: 1.0, color: '#b85d3b' },
    ],
  },

  modern: {
    id: 'modern',
    label: 'El Ma9ar Moderne',
    description: 'Parquet bois chaud, salon TV, bureau & coin BBQ chill',
    rawMode: false,
    woodworkColor: '#3f4b4e',
    gateColor: '#5c9ec9',
    timeOfDay: 'noon',
    rooms: {
      salon: { wall: '#f7f5f0', floor: 'wood' },
      hall: { wall: '#f5f2eb', floor: 'wood' },
      bedroom: { wall: '#ece9e1', floor: 'wood' },
      tealRoom: { wall: '#c7dcd8', floor: 'marble' },
      kitchen: { wall: '#f5f5f3', floor: 'marble' },
      courtyard: { wall: '#e6e2da', floor: 'grass' },
    },
    items: [
      // Big Hall (with L-Kitchen on right!)
      { type: 'sofa', x: -0.2, z: -1.8, rotY: 0, scale: 1.1, color: '#3f5d6b' },
      { type: 'tv_unit', x: -0.2, z: 0.45, rotY: Math.PI, scale: 1.0, color: '#422f20' },
      { type: 'coffee_table', x: -0.2, z: -0.55, rotY: 0, scale: 1.05, color: '#5c4028' },
      { type: 'armchair', x: -1.8, z: -0.45, rotY: Math.PI / 2, scale: 1.0, color: '#c48a47' },
      { type: 'kitchen_l', x: 3.35, z: 1.25, rotY: 0, scale: 1.0, color: '#3b4a4f' },
      { type: 'fridge', x: 3.65, z: -0.45, rotY: -Math.PI / 2, scale: 0.92, color: '#b8c0c4' },
      { type: 'dining_set', x: 1.85, z: -1.55, rotY: 0, scale: 0.9, color: '#5e4229' },

      // Bit El Qa3da & TV ⭐ (Main Hangout Room for 6 friends!)
      { type: 'mergoum', x: -2.25, z: -4.95, rotY: 0, scale: 1.25, color: '#1e6b8c' },
      { type: 'sedari', x: -2.55, z: -5.65, rotY: 0, scale: 1.15, color: '#3f5d6b' },
      { type: 'tv_unit', x: -0.65, z: -4.95, rotY: -Math.PI / 2, scale: 1.08, color: '#422f20' },
      { type: 'coffee_table', x: -2.15, z: -4.9, rotY: 0, scale: 1.05, color: '#5c4028' },
      { type: 'ac_unit', x: -2.2, z: -6.75, rotY: 0, scale: 1.0, color: '#eef1f4' },

      // Teal Room Study
      { type: 'desk', x: -5.5, z: -5.3, rotY: 0, scale: 0.95, color: '#5c4028' },
      { type: 'bookshelf', x: -4.65, z: -4.3, rotY: -Math.PI / 2, scale: 0.95, color: '#422f20' },

      // Salon Ouest
      { type: 'sofa', x: -5.1, z: -1.9, rotY: 0, scale: 0.9, color: '#455a64' },
      { type: 'potted_plant', x: -3.75, z: -2.3, rotY: 0, scale: 0.95, color: '#3d4042' },

      // Hammam & SDB
      { type: 'bathroom_set', x: -4.4, z: 2.85, rotY: Math.PI, scale: 1.0, color: '#e8e4dc' },

      // Courtyard & Garden
      { type: 'pergola', x: 5.0, z: 4.4, rotY: Math.PI / 2, scale: 0.95, color: '#4e3828' },
      { type: 'outdoor_lounge', x: 5.2, z: 4.4, rotY: -Math.PI / 2, scale: 1.0, color: '#4d606b' },
      { type: 'bbq', x: -1.2, z: 8.6, rotY: 0, scale: 1.0, color: '#2b2b2b' },
      { type: 'car', x: 5.4, z: -4.5, rotY: 0, scale: 1.0, color: '#d8dde2' },
    ],
  },

  raw: {
    id: 'raw',
    label: 'État Actuel (Borj Brut)',
    description: 'Murs bruts en rénovation & pièces vides (comme les photos)',
    rawMode: true,
    woodworkColor: '#6b8f82',
    gateColor: '#76b9e8',
    timeOfDay: 'morning',
    rooms: {
      salon: { wall: '#ebe7de', floor: 'concrete' },
      hall: { wall: '#ebe7de', floor: 'concrete' },
      bedroom: { wall: '#ebe7de', floor: 'concrete' },
      tealRoom: { wall: '#a8cbc4', floor: 'concrete' },
      kitchen: { wall: '#e5e1d8', floor: 'concrete' },
      courtyard: { wall: '#d8d2c6', floor: 'concrete' },
    },
    items: [
      { type: 'car', x: 5.4, z: -4.5, rotY: 0, scale: 1.0, color: '#d8dde2' },
    ],
  },
};
