// Homepage editorial content. Photography from Unsplash.

import { unsplash, type Photo } from "./unsplash";

export const hero: Photo = {
  src: unsplash("1483985988355-763728e1935b", 2400),
  alt: "Woman in a burgundy coat and sunglasses holding shopping bags",
};

export const collections = [
  {
    title: "Outerwear and knitwear",
    action: "Shop new in",
    href: "#new-in",
    focus: "object-[50%_10%]",
    image: {
      src: unsplash("1475180098004-ca77a66827be"),
      alt: "Woman in a striped knit sweater and suede boots by a lake",
    },
  },
  {
    title: "Accessories",
    action: "Shop accessories",
    href: "#accessories",
    focus: "object-[50%_28%]",
    image: {
      src: unsplash("1539109136881-3be0616acf4b"),
      alt: "Woman in a blue coat and pink belt bag in a city square",
    },
  },
];

export const tailoring: Photo = {
  src: unsplash("1507679799987-c73779587ccf", 2400),
  alt: "Man buttoning a navy suit jacket in front of a staircase",
};
