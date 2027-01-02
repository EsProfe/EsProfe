'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const css = fs.readFileSync('css/course-route-shell.css','utf8');
const lesson = JSON.parse(fs.readFileSync('data/b2/lessons/b2-21.json','utf8'))['b2-21'];

test('long single-rule B2 explanation pages use the full-width shared rule layout in every locale', () => {
  for (const locale of ['ru','uk','en','es']) {
    assert.equal(lesson.explanationPages[locale].length,9);
    for (const page of lesson.explanationPages[locale].slice(0,7)) {
      assert.match(page,/class="lesson-three-rules b1-lesson7-vocab"/);
      assert.equal((page.match(/class="rule"/g)||[]).length,1);
    }
  }
  assert.match(css,/\.a2-source-explanation :is\(\.lesson-three-rules,\.compact-rules\) > :last-child:nth-child\(odd\)/);
  assert.match(css,/@media\(max-width:850px\)\{\s*\.a1-lesson \.a2-source-explanation \.content,\s*\.a1-lesson \.a2-source-explanation :is\(\.lesson-three-rules,\.compact-rules\),\s*\.a1-lesson \.a1-rule-grid \{grid-template-columns:minmax\(0,1fr\)\}/);
});
test('common example, topic and thematic course rows distribute remaining space', () => {
  assert.match(css,/\.a1-example-grid\.a1-balanced-examples \{[^}]*display:flex;flex-wrap:wrap/);
  assert.match(css,/\.a1-balanced-examples > \.personal-example-wrap \{flex:1 1/);
  assert.match(css,/\.a1-topic-grid > \.a1-topic-card \{flex:1 1/);
  assert.match(css,/#lifeWork \.lw-grid > \* \{flex:1 1/);
  assert.match(fs.readFileSync('audiobooks/library.css','utf8'),/\.grid>\.book\{flex:1 1/);
});
