/* sculpts one companion off the main thread: { id, name, most } -> { id, B } */
importScripts('sculpt.js', 'beasts.js');
onmessage = function (e) {
  var q = e.data, B = self.WORLD_SCULPT.fit(self.WORLD_BEASTS[q.name](), q.most);
  postMessage({ id: q.id, B: B }, [B.pos.buffer, B.nor.buffer, B.col.buffer, B.si.buffer, B.sw.buffer, B.idx.buffer]);
};
