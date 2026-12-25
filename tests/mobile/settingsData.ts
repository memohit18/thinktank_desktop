/** A plain grey square, so tests need no real photo. */
const PIXEL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23888'/%3E%3C/svg%3E";

function image(id: string, createdAt: string, url = PIXEL) {
  const variant = {
    webp: '',
    jpeg: `${url}#${id}`,
    avif: '',
    width: 8,
    height: 8,
    bytes: 900,
  };
  return {
    id,
    userId: 'user',
    type: 'profile',
    originalFileName: `${id}.jpg`,
    folderPath: `/images/${id}`,
    blurDataUrl: null,
    images: {
      original: variant,
      thumbnail: variant,
      small: variant,
      medium: variant,
      large: variant,
    },
    createdAt,
    updatedAt: createdAt,
  };
}

export const IMAGES = [
  image('gym', '2025-12-12T09:00:00.000Z'),
  image('desk', '2025-11-03T09:00:00.000Z'),
];

export const PROFILE = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '+91 98765 43210',
  avatar: IMAGES[0].images.medium.jpeg,
  role: 'user',
};
