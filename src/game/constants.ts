export const COLORS = [0xff3b5c, 0x16c768, 0xffc400, 0x2979ff] as const;
export const CSSCOL = ['#ff3b5c', '#16c768', '#ffc400', '#2979ff'] as const;
export const NAMES = ['Laal', 'Hara', 'Peela', 'Neela'] as const;
export const NAMES_HI = ['लाल', 'हरा', 'पीला', 'नीला'] as const;
export const NAMES_EN = ['Red', 'Green', 'Yellow', 'Blue'] as const;
export const HI_NUM = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह'] as const;

export const START = [0, 13, 26, 39] as const;
export const SAFE = new Set<number>([0, 13, 26, 39, 8, 21, 34, 47]);
export const DIR: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
];

export const PATH: Array<[number, number]> = [];
function seg(c: number, r: number, dc: number, dr: number, n: number) {
  for (let i = 0; i < n; i++) {
    PATH.push([c + dc * i, r + dr * i]);
  }
}
seg(1, 6, 1, 0, 5);
seg(6, 5, 0, -1, 6);
seg(7, 0, 1, 0, 2);
seg(8, 1, 0, 1, 5);
seg(9, 6, 1, 0, 6);
seg(14, 7, 0, 1, 2);
seg(13, 8, -1, 0, 5);
seg(8, 9, 0, 1, 6);
seg(7, 14, -1, 0, 2);
seg(6, 13, 0, -1, 5);
seg(5, 8, -1, 0, 6);
seg(0, 7, 0, -1, 2);

export const HOME: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [
    [1, 7],
    [2, 7],
    [3, 7],
    [4, 7],
    [5, 7],
  ],
  [
    [7, 1],
    [7, 2],
    [7, 3],
    [7, 4],
    [7, 5],
  ],
  [
    [13, 7],
    [12, 7],
    [11, 7],
    [10, 7],
    [9, 7],
  ],
  [
    [7, 13],
    [7, 12],
    [7, 11],
    [7, 10],
    [7, 9],
  ],
];

export const BASE_CELLS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [
    [1.5, 1.5],
    [3.5, 1.5],
    [1.5, 3.5],
    [3.5, 3.5],
  ],
  [
    [10.5, 1.5],
    [12.5, 1.5],
    [10.5, 3.5],
    [12.5, 3.5],
  ],
  [
    [10.5, 10.5],
    [12.5, 10.5],
    [10.5, 12.5],
    [12.5, 12.5],
  ],
  [
    [1.5, 10.5],
    [3.5, 10.5],
    [1.5, 12.5],
    [3.5, 12.5],
  ],
];

export const PIPS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.28, 0.28],
    [0.72, 0.72],
  ],
  3: [
    [0.28, 0.28],
    [0.5, 0.5],
    [0.72, 0.72],
  ],
  4: [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ],
  5: [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.5, 0.5],
    [0.28, 0.72],
    [0.72, 0.72],
  ],
  6: [
    [0.28, 0.25],
    [0.72, 0.25],
    [0.28, 0.5],
    [0.72, 0.5],
    [0.28, 0.75],
    [0.72, 0.75],
  ],
};

export const FACE_VALS = [2, 5, 1, 6, 3, 4] as const;

export const NORMAL: Record<number, readonly [number, number, number]> = {
  1: [0, 1, 0],
  6: [0, -1, 0],
  2: [1, 0, 0],
  5: [-1, 0, 0],
  3: [0, 0, 1],
  4: [0, 0, -1],
};
