export type Photo = { src: string; alt: string };

export const unsplashSized = (url: string, width = 1600) =>
  `${url}?w=${width}&q=80&fm=jpg&fit=max`;

export const unsplash = (id: string, width?: number) =>
  unsplashSized(`https://images.unsplash.com/photo-${id}`, width);
