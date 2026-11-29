// Banner colors a student can choose. Stored by key, so the colors can change later.
export const COVERS = {
  jade: "#0b5d46",
  lagoon: "#0e6b7a",
  marigold: "#f2b33d",
  brick: "#a8432f",
  slate: "#334155",
  plum: "#5b3a6e",
};

export const coverColor = (key) => COVERS[key] ?? COVERS.jade;
