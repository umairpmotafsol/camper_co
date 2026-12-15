/* One stroke style for every icon on the site: 16px box, 2px round stroke. */
type P = { size?: number };
const svg = (d: string, size = 16) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" focusable="false">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowRight = ({ size }: P) => svg("m6 3 5 5-5 5", size);
export const ArrowLeft = ({ size }: P) => svg("M10 3 5 8l5 5", size);
export const Check = ({ size }: P) => svg("m3 8.5 3.2 3L13 4.5", size);
export const Menu = ({ size }: P) => svg("M2.5 4.5h11M2.5 8h11M2.5 11.5h11", size);
export const Close = ({ size }: P) => svg("m4 4 8 8M12 4l-8 8", size);
export const Upload = ({ size }: P) => svg("M8 10.5V2.5M4.8 5.6 8 2.5l3.2 3.1M2.5 10.5v3h11v-3", size);
export const FileIcon = ({ size }: P) => svg("M4 1.8h5l3 3v9.4H4zM9 1.8v3h3", size);
export const Lock = ({ size }: P) => svg("M4 7.5h8v6H4zM5.8 7.5V5.2a2.2 2.2 0 0 1 4.4 0v2.3", size);
