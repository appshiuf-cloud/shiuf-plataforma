/** Achica la foto en el navegador antes de guardarla: 900 px y WebP alcanzan para la ficha y la tienda. */
export async function achicar(archivo: File, lado = 900): Promise<string> {
  const mapa = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(mapa.width, mapa.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(mapa.width * escala);
  lienzo.height = Math.round(mapa.height * escala);
  lienzo.getContext("2d")!.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close();
  return lienzo.toDataURL("image/webp", 0.82);
}
