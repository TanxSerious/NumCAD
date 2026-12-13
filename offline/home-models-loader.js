(() => {
  const modelPayloads = window.__NUMCAD_HOME_MODEL_GZIP;
  if (!modelPayloads) return;

  const nativeFetch = window.fetch.bind(window);
  const decodedModels = new Map();

  window.fetch = async (input, init) => {
    const raw = typeof input === "string" ? input : input.url;
    const path = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
    const match = path.match(/([^/]+)\.json$/);
    const id = match && match[1].replace(/^complexity-fusion360-/, "");
    const payload = id && modelPayloads[id];
    if (!payload) return nativeFetch(input, init);

    let decoded = decodedModels.get(id);
    if (!decoded) {
      const binary = atob(payload);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      decoded = new Response(stream).text();
      decodedModels.set(id, decoded);
    }
    return new Response(await decoded, {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
})();
