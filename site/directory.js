// A guide or article stays readable if its preview cannot load.
for (const image of document.querySelectorAll('.story img')) {
  image.addEventListener('error', () => image.remove(), {once:true});
  if (image.complete && !image.naturalWidth) image.remove();
}
