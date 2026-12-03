export const getImageUrl = (img: any): string | undefined => {
  if (!img) return undefined;
  if (typeof img === "string") return img;

  if (Array.isArray(img)) {
    const pick =
      img.find((i) => i?.quality === "500x500") ?? img[img.length - 1];
    if (typeof pick === "string") return pick;
    return typeof pick?.url === "string" ? pick.url : undefined;
  }

  return typeof img?.url === "string" ? img.url : undefined;
};
