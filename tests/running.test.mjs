// 운동 기록 섹션 검사: node --test tests/running.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const section = html.match(/<section id="running">([\s\S]*?)<\/section>/)?.[1] ?? '';

// 패널 제목으로 해당 목록의 기록 수를 센다
const countIn = title => {
  const m = section.match(new RegExp(`<h3>${title}[\\s\\S]*?</ul>`));
  return m ? (m[0].match(/<li>/g) || []).length : -1;
};

test('메뉴에 운동 기록 링크가 경력과 연락처 사이에 있다', () => {
  const nav = html.match(/<ul class="nav-links"[\s\S]*?<\/ul>/)[0];
  const order = [...nav.matchAll(/href="#(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(order.slice(-3), ['career', 'running', 'contact']);
});

test('운동 기록 섹션이 있다', () => {
  assert.ok(section.length > 0);
  assert.match(section, /<h2>운동 기록<\/h2>/);
});

test('종목별 기록 수가 원본과 같다', () => {
  assert.equal(countIn('풀코스 마라톤'), 30);
  assert.equal(countIn('하프 마라톤'), 15);
  assert.equal(countIn('울트라마라톤'), 4);
  assert.equal(countIn('철인삼종'), 7);
  assert.equal(countIn('트레일 · 기타'), 2);
});

test('모든 기록 시간이 h:mm:ss 형식이다', () => {
  const times = [...section.matchAll(/<span class="t">([^<]*)<\/span>/g)].map(m => m[1]);
  assert.equal(times.length, 58);
  for (const t of times) assert.match(t, /^\d{1,2}:[0-5]\d:[0-5]\d$/);
});

test('요약 수치가 목록과 일치한다', () => {
  assert.match(section, /30<small>회<\/small><\/div><div class="label">풀코스 완주 · 최고 3:20:40/);
  assert.match(section, /15<small>회<\/small><\/div><div class="label">하프 완주 · 최고 1:33:15/);
});

test('연락처에 YouTube와 Facebook 링크가 새 탭으로 열린다', () => {
  const contact = html.match(/<ul class="contact-links">[\s\S]*?<\/ul>/)[0];
  for (const url of ['https://www.youtube.com/@youngjeaoh2942', 'https://www.facebook.com/Ironmanciti']) {
    assert.match(contact, new RegExp(`<a href="${url}" target="_blank" rel="noopener">`));
  }
  assert.equal((contact.match(/<li>/g) || []).length, 5);
});

test('잘못된 패널 제목은 -1을 돌려준다', () => {
  assert.equal(countIn('없는 종목'), -1);
});
