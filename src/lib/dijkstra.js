// Shortest path on a small undirected graph. `edges` are [a, b, weight].
// Returns the path, its total and the order the nodes were settled in.
export function dijkstra(nodes, edges, from, to) {
  const near = Object.fromEntries(nodes.map((n) => [n, []]));
  for (const [a, b, w] of edges) { near[a].push([b, w]); near[b].push([a, w]); }
  const dist = Object.fromEntries(nodes.map((n) => [n, Infinity])), prev = {}, order = [], left = new Set(nodes);
  dist[from] = 0;
  while (left.size) {
    let n = null;
    for (const m of left) if (n === null || dist[m] < dist[n]) n = m;
    if (dist[n] === Infinity) break;
    left.delete(n); order.push(n);
    if (n === to) break;
    for (const [m, w] of near[n]) if (dist[n] + w < dist[m]) { dist[m] = dist[n] + w; prev[m] = n; }
  }
  if (dist[to] === Infinity) return { path: [], total: Infinity, order };
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return { path, total: dist[to], order };
}
