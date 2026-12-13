/* 백운당 내 보관함 — 이 기기에만 남는 기록 (localStorage)
   서버로 보내지 않는다. 기록에는 이름·생년월일·시각만 담고 풀이 본문은 담지 않는다.
   (풀이는 다시 계산해서 연다. 열어 둔 상태만 unlocked 로 기억한다.) */
(function (global) {
  'use strict';

  var KEY = 'baekundang.mirror.v1';
  var MAX = 40;

  function read() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return [];
      var list = JSON.parse(raw);
      return Object.prototype.toString.call(list) === '[object Array]' ? list : [];
    } catch (e) { return []; }
  }

  function write(list) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
      return true;
    } catch (e) { return false; }
  }

  function alive() {
    try {
      var k = KEY + '.probe';
      global.localStorage.setItem(k, '1');
      global.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }

  var seq = 0;
  function newId() {
    seq += 1;
    return 'b' + Date.now().toString(36) + seq.toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }

  function stamp(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
  }

  /* rec: {id?, product, title, master, kind, people:[{role,name,y,m,d,hour,cal,leap,gender}], unlocked} */
  function save(rec) {
    if (!rec || !rec.product) return null;
    var list = read();
    var id = rec.id || newId();
    var at = new Date().toISOString();
    var item = {
      id: id,
      product: rec.product,
      title: rec.title || '',
      master: rec.master || '',
      kind: rec.kind || '',
      people: rec.people || [],
      unlocked: !!rec.unlocked,
      at: at,
      stamp: stamp(at)
    };
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) { idx = i; break; }
    if (idx >= 0) {
      item.unlocked = item.unlocked || !!list[idx].unlocked;
      item.at = list[idx].at || at;
      item.stamp = list[idx].stamp || stamp(item.at);
      list[idx] = item;
    } else {
      list.unshift(item);
    }
    write(list);
    return id;
  }

  function update(id, patch) {
    if (!id) return;
    var list = read();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) {
        for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) list[i][k] = patch[k];
        write(list);
        return list[i];
      }
    }
    return null;
  }

  function get(id) {
    var list = read();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }

  function latest(product) {
    var list = read();
    if (!product) return list[0] || null;
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].product === product) return list[i];
    return null;
  }

  function remove(id) {
    var list = read().filter(function (r) { return r && r.id !== id; });
    write(list);
  }

  function clear() { write([]); }

  function count() { return read().length; }

  global.BKStore = {
    save: save, update: update, get: get, list: read, latest: latest,
    remove: remove, clear: clear, count: count, alive: alive, stamp: stamp
  };
})(window);
