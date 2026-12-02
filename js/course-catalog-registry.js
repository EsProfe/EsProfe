'use strict';
// One registry for A2 and future levels. A1 retains its existing public adapter.
(function () {
  const clients = window.EsProfeCourseCatalogs || Object.create(null);
  function register({level, catalogUrl}) {
    if (!/^[A-Z][0-9]$/.test(level || '') || !catalogUrl) throw new Error('A valid course level and catalog URL are required.');
    if (clients[level]) throw new Error(`Catalog already registered: ${level}`);
    if (!window.EsProfeCatalogLoader?.createCatalogClient) throw new Error('Shared catalog loader is unavailable.');
    const client = window.EsProfeCatalogLoader.createCatalogClient({level,catalogUrl});
    clients[level] = client;
    return client;
  }
  window.EsProfeCourseCatalogs = clients;
  window.EsProfeCourseCatalogRegistry = {register};
})();
