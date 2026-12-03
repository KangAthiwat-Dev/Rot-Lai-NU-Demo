// Base map and road geometry © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/copyright
export const campusNodes = {
  "hospital": [107.2, 81.6],
  "library": [211.5, 155.0],
  "ptj": [204.8, 106.3],
  "engineering": [270.6, 224.3],
  "science": [215.1, 243.6],
  "dorm": [372.9, 354.1],
  "start": [137.1, 190.2],
  "science-fork": [170.0, 244.4],
  "engineering-cross": [255.9, 244.9],
  "east-turn": [309.1, 227.4],
  "dorm-junction": [333.7, 342.4],
  "lake-west": [203.8, 315.2],
  "lake-south": [213.7, 384.9],
  "lake-east": [270.9, 397.4],
  "junction-1069304447": [125.2, 170.3],
  "junction-1069304496": [103.6, 136.6],
  "junction-1403076239": [333.2, 351.2],
  "junction-1403078560": [185.4, 236.1],
  "junction-1902891129": [148.3, 208.1],
  "junction-1902927210": [282.1, 240.1],
  "junction-14055724244": [227.6, 146.9],
  "junction-14063323545": [234.0, 158.1],
  "junction-14330436547": [203.5, 176.7],
} as const;

export type CampusNode = keyof typeof campusNodes;

export const places = [
  { id: "hospital", name: "โรงพยาบาลมหาวิทยาลัยนเรศวร", label: "รพ. ม.นเรศวร", icon: "medical", x: 24, y: 70, width: 86, pin: [95.4, 93.3] },
  { id: "library", name: "สำนักหอสมุด", label: "สำนักหอสมุด", icon: "book", x: 216, y: 154, width: 82, pin: [207.5, 162.1] },
  { id: "ptj", name: "อาคารปราบไตรจักร", label: "อาคารปราบไตรจักร", icon: "graduation", x: 169, y: 88, width: 101, pin: [189.7, 114.3] },
  { id: "engineering", name: "คณะวิศวกรรมศาสตร์", label: "คณะวิศวกรรมฯ", icon: "building", x: 271, y: 202, width: 96, pin: [267.1, 220.8] },
  { id: "science", name: "คณะวิทยาศาสตร์", label: "คณะวิทยาศาสตร์", icon: "building", x: 71, y: 247, width: 97, pin: [210.0, 252.5] },
  { id: "dorm", name: "หอพักนิสิตในกำกับ 12", label: "หอพัก 12", icon: "home", x: 351, y: 327, width: 65, pin: [369.0, 352.1] },
 ] as const;

export type Place = (typeof places)[number];
export type Destination = Place["id"];

export type Road = {
  id: string;
  from: CampusNode;
  to: CampusNode;
  name: string;
  path: string;
  corridor: "main" | "shortcut" | "campus";
  meters: number;
  minutes: number;
  light?: { x: number; y: number; out?: boolean };
};

export const roads = [
  { id: "hospital-access", from: "hospital", to: "junction-1069304496", name: "ถนนทางเข้าโรงพยาบาล", corridor: "campus", path: "M107.2 81.6L84.3 69.5L86.7 65.9L88.6 62.5L90.0 60.0L92.1 56.4L92.1 56.4L94.6 57.7L103.1 62.6L105.4 63.9L109.3 67.3L113.0 71.8L114.6 74.6L115.4 77.2L115.9 80.6L116.5 83.9L116.5 84.9L116.6 87.4L116.2 90.0L115.8 92.9L115.0 95.6L104.4 115.4L101.6 120.7L101.2 123.2L100.8 126.0L100.6 127.7L100.9 130.0L103.6 136.6", meters: 630, minutes: 2.47 },
  { id: "library-access", from: "library", to: "junction-14055724244", name: "ถนนหน้าสำนักหอสมุด", corridor: "campus", path: "M211.5 155.0L226.0 147.7L227.6 146.9", meters: 82, minutes: 0.32, light: { x: 214.7, y: 143.3 } },
  { id: "ptj-access", from: "ptj", to: "junction-14055724244", name: "ถนนข้างอาคารปราบไตรจักร", corridor: "campus", path: "M204.8 106.3L206.1 106.7L210.1 105.0L214.0 112.4L221.7 126.9L229.9 140.0L226.0 142.3L227.6 146.9", meters: 254, minutes: 1.0, light: { x: 225.8, y: 115.4 } },
  { id: "engineering-access", from: "engineering", to: "junction-1902927210", name: "ถนนเข้าคณะวิศวกรรมศาสตร์", corridor: "campus", path: "M270.6 224.3L277.4 235.9L279.2 234.9L281.0 238.1L282.1 240.1", meters: 99, minutes: 0.39 },
  { id: "science-access", from: "science", to: "junction-1403078560", name: "ถนนเข้าคณะวิทยาศาสตร์", corridor: "campus", path: "M215.1 243.6L205.6 241.0L201.0 233.1L188.1 240.3L185.4 236.1", meters: 177, minutes: 0.69 },
  { id: "dorm-access", from: "dorm", to: "junction-1403076239", name: "ทางเข้าหอพักนิสิต 12", corridor: "main", path: "M372.9 354.1L363.1 358.6L359.8 352.6L355.2 342.2L336.1 350.3L333.2 351.2", meters: 241, minutes: 0.95, light: { x: 349.2, y: 354.5 } },
  { id: "campus-main", from: "start", to: "junction-1902891129", name: "ถนนสายกลางมหาวิทยาลัย", corridor: "main", path: "M137.1 190.2L148.3 208.1", meters: 97, minutes: 0.38 },
  { id: "campus-west", from: "start", to: "junction-1069304447", name: "ถนนฝั่งโรงพยาบาล", corridor: "campus", path: "M137.1 190.2L126.4 172.3L125.2 170.3", meters: 106, minutes: 0.42 },
  { id: "science-main", from: "science-fork", to: "junction-1902891129", name: "ถนนสายหลักผ่านคณะวิทยาฯ", corridor: "main", path: "M170.0 244.4L161.2 230.0L154.3 218.4L148.3 208.1", meters: 195, minutes: 0.76, light: { x: 173.3, y: 232.5 } },
  { id: "science-main-2", from: "science-fork", to: "junction-1403078560", name: "ถนนสายหลักผ่านคณะวิทยาฯ · ช่วง 2", corridor: "main", path: "M170.0 244.4L185.4 236.1", meters: 80, minutes: 0.31 },
  { id: "west-shortcut", from: "science-fork", to: "lake-west", name: "ถนนฝั่งตะวันตกไปสระน้ำ", corridor: "shortcut", path: "M170.0 244.4L172.6 249.0L180.6 262.5L184.7 269.1L193.6 284.7L194.9 287.4L195.7 290.4L198.5 298.9L201.6 308.8L203.8 315.2", meters: 364, minutes: 1.43, light: { x: 196.9, y: 272.4 } },
  { id: "engineering-main", from: "engineering-cross", to: "junction-1403078560", name: "ถนนสายหลักผ่านคณะวิศวฯ", corridor: "main", path: "M255.9 244.9L246.5 241.0L239.1 238.8L229.9 235.4L209.3 227.6L201.2 227.6L185.4 236.1", meters: 345, minutes: 1.35, light: { x: 216.4, y: 239.9 } },
  { id: "engineering-main-2", from: "engineering-cross", to: "junction-1902927210", name: "ถนนสายหลักผ่านคณะวิศวฯ · ช่วง 2", corridor: "main", path: "M255.9 244.9L259.7 246.6L269.3 245.8L282.1 240.1", meters: 126, minutes: 0.49, light: { x: 272.0, y: 234.7 } },
  { id: "engineering-main-3", from: "east-turn", to: "junction-1902927210", name: "ถนนสายหลักผ่านคณะวิศวฯ · ช่วง 3", corridor: "main", path: "M309.1 227.4L282.1 240.1", meters: 136, minutes: 0.53, light: { x: 299.4, y: 241.9 } },
  { id: "central-east", from: "east-turn", to: "dorm-junction", name: "ถนนออกยาพิษณุโลกฝั่งหอพัก", corridor: "main", path: "M309.1 227.4L312.1 237.2L317.0 250.8L317.2 251.2L321.3 264.3L322.5 268.2L324.1 273.5L324.5 275.8L325.3 280.0L327.6 293.3L329.1 302.7L331.1 318.1L333.1 334.2L333.7 342.4", meters: 546, minutes: 2.14, light: { x: 323.2, y: 327.3 } },
  { id: "campus-main-2", from: "dorm-junction", to: "junction-1403076239", name: "ถนนสายกลางมหาวิทยาลัย · ช่วง 2", corridor: "main", path: "M333.7 342.4L333.8 343.9L333.6 348.4L333.2 351.2", meters: 41, minutes: 0.16 },
  { id: "lake-route", from: "lake-west", to: "lake-south", name: "ถนนเลียบสระฝั่งตะวันตก", corridor: "shortcut", path: "M203.8 315.2L204.8 320.8L206.1 330.8L207.8 343.2L207.9 348.6L208.4 364.0L208.5 368.8L210.6 376.3L211.9 379.7L213.7 384.9", meters: 327, minutes: 1.28, light: { x: 217.2, y: 356.1, out: true } },
  { id: "lake-south-road", from: "lake-south", to: "lake-east", name: "ถนนเลียบสระฝั่งใต้", corridor: "shortcut", path: "M213.7 384.9L218.2 392.8L223.4 398.5L226.8 401.6L231.8 403.4L235.7 404.9L245.2 406.4L251.1 405.4L260.2 402.1L270.9 397.4", meters: 309, minutes: 1.21, light: { x: 262.0, y: 391.5 } },
  { id: "lake-south-road-2", from: "lake-east", to: "junction-1403076239", name: "ถนนเลียบสระฝั่งใต้ · ช่วง 2", corridor: "shortcut", path: "M270.9 397.4L284.7 391.5L295.8 386.5L302.1 383.9L307.3 381.4L314.9 377.6L318.0 375.7L324.1 371.1L328.1 365.3L331.2 358.3L332.0 355.7L333.2 351.2", meters: 373, minutes: 1.46, light: { x: 274.2, y: 386.2 } },
  { id: "campus-west-2", from: "junction-1069304447", to: "junction-1069304496", name: "ถนนฝั่งโรงพยาบาล · ช่วง 2", corridor: "campus", path: "M125.2 170.3L120.1 161.8L103.6 136.6", meters: 184, minutes: 0.72 },
  { id: "campus-west-3", from: "junction-1069304447", to: "junction-1069304496", name: "ถนนฝั่งโรงพยาบาล · ช่วง 3", corridor: "campus", path: "M125.2 170.3L124.4 170.7L120.2 172.1L115.7 172.5L111.5 172.8L107.0 170.9L102.6 168.4L99.0 162.8L97.8 158.2L97.7 153.2L98.4 150.1L101.1 144.9L101.9 142.6L101.6 141.7L101.0 140.3L103.6 136.6", meters: 270, minutes: 1.06 },
  { id: "campus-link", from: "junction-1902891129", to: "junction-14330436547", name: "ถนนเชื่อมอาคารเรียน", corridor: "campus", path: "M148.3 208.1L149.6 207.3L179.4 190.5L183.0 188.5L183.6 188.1L189.0 185.3L203.5 176.7", meters: 290, minutes: 1.14 },
  { id: "campus-link-2", from: "junction-14055724244", to: "junction-14063323545", name: "ถนนเชื่อมอาคารเรียน · ช่วง 2", corridor: "campus", path: "M227.6 146.9L231.1 153.2L234.0 158.1", meters: 59, minutes: 0.23 },
  { id: "campus-link-3", from: "junction-14063323545", to: "junction-14330436547", name: "ถนนเชื่อมอาคารเรียน · ช่วง 3", corridor: "campus", path: "M234.0 158.1L234.8 159.7L219.1 168.3L205.1 175.7L203.5 176.7", meters: 171, minutes: 0.67 },
  { id: "campus-link-4", from: "junction-14063323545", to: "junction-14330436547", name: "ถนนเชื่อมอาคารเรียน · ช่วง 4", corridor: "campus", path: "M234.0 158.1L232.4 159.0L218.1 166.7L204.0 173.7L202.0 173.9L203.5 176.7", meters: 178, minutes: 0.7 },
] as const satisfies readonly Road[];

export type RoadId = (typeof roads)[number]["id"];
