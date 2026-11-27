(async function loadGameEngine(){
  const showError = (message) => {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:auto 16px 16px 16px;z-index:9999;background:#fff2f0;border:2px solid #e98b7d;color:#7a261b;border-radius:16px;padding:16px;font:600 14px/1.5 system-ui;box-shadow:0 10px 35px #1235";
    box.textContent = "No se pudo iniciar el motor 3D: " + message + ". Comprueba que están subidos todos los archivos y usa Firefox o Chromium actualizado.";
    document.body.appendChild(box);
  };
  try {
    const sourceUrl = new URL("juego.js.gz.b64", document.currentScript.src);
    const response = await fetch(sourceUrl);
    if (!response.ok) throw new Error("no se ha encontrado js/juego.js.gz.b64 (" + response.status + ")");
    const encoded = (await response.text()).replace(/\\s+/g, "");
    const raw = atob(encoded);
    const compressed = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) compressed[i] = raw.charCodeAt(i);
    if (typeof DecompressionStream === "undefined") throw new Error("este navegador no admite descompresión gzip; actualiza Firefox o Chromium");
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
    const javascript = await new Response(stream).text();
    const blobUrl = URL.createObjectURL(new Blob([javascript], {type:"text/javascript"}));
    const script = document.createElement("script");
    script.src = blobUrl;
    script.onload = () => URL.revokeObjectURL(blobUrl);
    script.onerror = () => { URL.revokeObjectURL(blobUrl); showError("falló la carga del juego"); };
    document.body.appendChild(script);
  } catch (error) {
    showError(error && error.message ? error.message : String(error));
    console.error(error);
  }
})();