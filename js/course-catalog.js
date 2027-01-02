"use strict";
(function () {
  const STRUCTURE_URL = "data/course-structure.json?v=20270102-concordancia";
  const CACHE = new Map();

  const A1_TRACKS = {
    verbs: new Set(["ser-present","ser-basic-uses","estar-present","estar-basic-uses","hay","ser-estar-hay","present-ar","present-er","present-ir","present-mixed-regular","present-regular-trainer","tener","ir","hacer","venir","querer","poder","decir","irregular-present-mixed","reflexive-pronouns","reflexive-present","daily-routine","reflexive-practice","ir-a-infinitive","tener-que","querer-infinitive","poder-infinitive"]),
    grammar: new Set(["definite-articles","indefinite-articles","noun-gender","noun-plural","article-noun-agreement","subject-pronouns","basic-word-order","negation-no","basic-questions","question-words","adjectives","adjective-agreement","possessives","demonstratives","comparisons-basic","prepositions-basic","location-prepositions","a-de-contractions","city-directions","gustar","encantar-interesar"]),
    vocabulary: new Set(["numbers","date-time","countries-nationalities","family","home","food-drinks","shopping","city-places","transport","daily-routine-vocab","jobs","weather-seasons","free-time"]),
    communication: new Set(["greetings-farewells","introductions-personal-data","introduce-yourself","ask-personal-info","order-food","shopping-dialogue","ask-directions","talk-routine","make-simple-plans","tambien-tampoco-nunca"]),
    skills: new Set(["alphabet-pronunciation","reading","listening","writing","speaking"]),
    exams: new Set(["mixed-review","grammar-check","vocabulary-check","skills-check","final-test","weak-spots"])
  };

  function fetchJson(url) {
    if (!CACHE.has(url)) {
      CACHE.set(url, fetch(url, { cache: "no-store" }).then(r => {
        if (!r.ok) throw new Error("EsProfe catalog load failed: " + url);
        return r.json();
      }));
    }
    return CACHE.get(url);
  }

  async function structure() {
    return fetchJson(STRUCTURE_URL);
  }

  function localized(meta, language) {
    return meta?.[language] || meta?.ru || ["", ""];
  }

  function tracksFor(level, id) {
    if (level !== "A1") return ["route"];
    const tracks = ["route"];
    Object.entries(A1_TRACKS).forEach(([track, ids]) => {
      if (ids.has(id)) tracks.push(track);
    });
    return tracks;
  }

  async function levelCatalog(level) {
    if (level === "A1" && window.EsProfeA1Catalog) return window.EsProfeA1Catalog.catalog();
    const config = await structure();
    const source = config.catalogSources.find(item => item.level === level);
    if (!source || source.status !== "active") return { level, lessons: {} };
    return fetchJson(source.path);
  }

  async function lessons(level = "A1") {
    const catalog = await levelCatalog(level);
    return Object.entries(catalog.lessons || {}).map(([id, meta]) => ({
      id,
      level,
      status: meta.status,
      file: meta.file,
      icon: meta.icon || "📘",
      title: meta,
      tracks: tracksFor(level, id),
      contentType: A1_TRACKS.skills.has(id) ? "reading" : A1_TRACKS.exams.has(id) ? "assessment" : "lesson",
      search: { tags: [id, ...(tracksFor(level, id))] }
    }));
  }

  async function byTrack(track, level = "A1") {
    return (await lessons(level)).filter(item => item.tracks.includes(track));
  }

  function plain(value) {
    return String(value || "").toLocaleLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  }

  async function search(query, filters = {}) {
    const value = plain(query).trim();
    if (value.length < 2) return [];
    const level = filters.level || "A1";
    const track = filters.track;
    const contentType = filters.contentType;
    return (await lessons(level)).filter(item => {
      if (item.status !== "ready") return false;
      if (track && !item.tracks.includes(track)) return false;
      if (contentType && item.contentType !== contentType) return false;
      const words = [
        item.id,
        ...item.tracks,
        ...Object.values(item.title || {}).filter(Array.isArray).flat(),
        ...(item.search?.tags || [])
      ].map(plain).join(" ");
      return words.includes(value);
    });
  }

  let publicSearchIndex;
  async function loadPublicSearchIndex() {
    const [base, teacher, manifest] = await Promise.all([fetchJson("data/search-index.json?v=20261202-search2"), fetchJson("data/search-teacher-index.json?v=20261221-search"), fetchJson("data/search-public-manifest.json?v=20270102-concordancia")]);
    const paths = (manifest.files || []).filter(path => /^data\/search-public-[a-z0-9-]+\.json$/.test(path));
    const sources = [base, teacher, ...await Promise.all(paths.map(path => fetchJson(path + "?v=20270102-concordancia")))];
    const indexed = new Map();
    for (const data of sources) for (const item of data.lessons || []) {
      const key=(item.level || "A1")+":"+item.id, prior=indexed.get(key);
      if(!prior){indexed.set(key,item);continue;}
      const seen=new Set(),matches=[];
      for(const match of [...(prior.matches||[]),...(item.matches||[])]){const k=(match.section||"")+"\0"+match.text;if(!seen.has(k)){seen.add(k);matches.push(match);}}
      indexed.set(key,{...prior,matches});
    }
    return [...indexed.values()].map(item => ({item, searchable:(item.matches||[]).map((match,index)=>({match,index,folded:plain(match.text)}))}));
  }
  async function searchContent(query) {
    const value=plain(query).trim();if(value.length<2)return [];
    if(!publicSearchIndex)publicSearchIndex=loadPublicSearchIndex().catch(error=>{publicSearchIndex=null;throw error;});
    const index=await publicSearchIndex;
    return index.map(({item,searchable})=>({...item,matches:searchable.filter(x=>x.folded.includes(value)).map(({match,index})=>({...match,index}))})).filter(item=>item.matches.length);
  }

  window.EsProfeCourseCatalog = {
    structure,
    levelCatalog,
    lessons,
    byTrack,
    search,
    searchContent,
    localized
  };
})();

