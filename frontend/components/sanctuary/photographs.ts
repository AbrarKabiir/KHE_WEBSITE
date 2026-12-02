export const photos = [
  {
    file: "estate-green",
    title: "The playing field",
    album: "Green spaces",
    description:
      "A sunlit lawn stretches between residential buildings and tall trees beneath a blue sky.",
  },
  {
    file: "tree-lane",
    title: "A shaded lane",
    album: "Green spaces",
    description: "Sunlight falls through the trees onto a lane beside the playing field.",
  },
  {
    file: "residences",
    title: "Residential buildings",
    album: "Everyday life",
    description: "Five-storey buildings overlook a grassy field beneath an overcast sky.",
  },
  {
    file: "mosque",
    title: "The estate mosque",
    album: "Everyday life",
    description: "A straight path leads through a leafy entrance to the green-roofed mosque.",
  },
  {
    file: "playground",
    title: "Goalposts on the field",
    album: "Sports",
    description:
      "Football goalposts stand in front of tall trees at the edge of the playing field.",
  },
  {
    file: "night-pitch",
    title: "Under the floodlights",
    album: "Sports",
    description: "A small football goal stands on a bright green pitch after dark.",
  },
  {
    file: "blossoms",
    title: "In bloom",
    album: "Green spaces",
    description: "White blossoms cluster along branches overhead.",
  },
  {
    file: "gathering",
    title: "Under the stage lights",
    album: "Community",
    description: "Figures appear in silhouette beneath bright blue stage lights.",
  },
  {
    file: "evening-lights",
    title: "Evening lights",
    album: "Community",
    description: "Warm lights hang from the trees beside the residential buildings after dark.",
  },
  {
    file: "fallen-flowers",
    title: "Fallen blossoms",
    album: "Green spaces",
    description: "Small white and orange flowers lie scattered on the earth.",
  },
  {
    file: "courtyard",
    title: "The courtyard garden",
    album: "Everyday life",
    description: "A view from above shows paths and geometric hedges around a planted garden.",
  },
];
export const photoUrl = (file: string) => "/photos/" + file + ".jpg";
