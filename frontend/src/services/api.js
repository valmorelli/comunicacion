export async function digitalizarImagen(archivo, resolucion, bits) {
  const form = new FormData();
  form.append("imagen", archivo);
  form.append("resolucion", resolucion);
  form.append("bits", bits.replace(/\D/g, ""));

  const res = await fetch("/digitalizar", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error HTTP ${res.status}`);
  }

  return res.blob();
}