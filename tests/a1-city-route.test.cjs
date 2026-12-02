'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const catalog = require('../data/a1-catalog.json');
const lessons = Object.entries(catalog.lessons).filter(([,entry])=>entry.status==='ready');
assert.equal(lessons.length,82);
for (const [id,entry] of lessons) {
  assert.ok(entry.city && typeof entry.city==='string', `${id}: missing city`);
  if(entry.cityImage) assert.ok(fs.existsSync(entry.cityImage), `${id}: missing city image`);
}
assert.equal(catalog.lessons['alphabet-pronunciation'].city,'A Coruña');
assert.equal(catalog.lessons['tambien-tampoco-nunca'].city,'Alcoy');
console.log('A1 cities persist in the lesson catalog and mapped images exist');
