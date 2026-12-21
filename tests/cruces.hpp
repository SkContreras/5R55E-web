// Detección geométrica independiente del paso de la rejilla. Un cruce requiere
// que una arista atraviese el interior de la otra cara. Los apoyos coplanares
// y los contactos tangentes no son penetraciones transversales.
Point sub(Point a, Point b) { return {a[0] - b[0], a[1] - b[1], a[2] - b[2]}; }
Point cross(Point a, Point b) {
  return {a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]};
}
double dot(Point a, Point b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
bool pierces(Point a, Point b, const Triangle &face, Point &hit) {
  const Point d = sub(b, a), e = sub(face.b, face.a), f = sub(face.c, face.a);
  const Point h = cross(d, f);
  double det = dot(e, h);
  if (abs(det) < 1e-12)
    return false;
  Point s = sub(a, face.a);
  double u = dot(s, h) / det;
  if (u <= 1e-8 || u >= 1 - 1e-8)
    return false;
  Point q = cross(s, e);
  double v = dot(d, q) / det;
  if (v <= 1e-8 || u + v >= 1 - 1e-8)
    return false;
  double t = dot(f, q) / det;
  // Las posiciones en el visor son Float32. Margen numérico de 0,0001 mm.
  double along = min(t, 1 - t);
  if (along <= 0 || along * along * dot(d, d) < 1e-8)
    return false;
  const Point normal = cross(e, f);
  if (pow(along * det, 2) < 1e-8 * dot(normal, normal))
    return false;
  for (int i = 0; i < 3; i++)
    hit[i] = a[i] + t * d[i];
  return true;
}
bool straddles(const Triangle &a, const Triangle &b) {
  const Point normal = cross(sub(b.b, b.a), sub(b.c, b.a));
  double x = dot(sub(a.a, b.a), normal), y = dot(sub(a.b, b.a), normal),
         z = dot(sub(a.c, b.a), normal);
  const double depth = min(-min({x, y, z}), max({x, y, z}));
  return depth > 0 && depth * depth > 1e-8 * dot(normal, normal);
}
bool intersect(const Triangle &a, const Triangle &b, Point &hit) {
  return pierces(a.a, a.b, b, hit) || pierces(a.b, a.c, b, hit) ||
         pierces(a.c, a.a, b, hit);
}
struct Node {
  Point lo = {1e9, 1e9, 1e9}, hi = {-1e9, -1e9, -1e9};
  int l = 0, r = 0, first = 0, last = 0;
};
struct Tree {
  vector<Triangle> &t;
  vector<Node> nodes;
  int build(int a, int b) {
    Node n;
    n.first = a;
    n.last = b;
    for (int j = a; j < b; j++)
      for (int k = 0; k < 3; k++) {
        const auto &f = t[j];
        n.lo[k] = min({n.lo[k], f.a[k], f.b[k], f.c[k]});
        n.hi[k] = max({n.hi[k], f.a[k], f.b[k], f.c[k]});
      }
    if (b - a > 4) {
      Point extent = sub(n.hi, n.lo);
      int k = max_element(extent.begin(), extent.end()) - extent.begin(),
          mid = (a + b) / 2;
      nth_element(t.begin() + a, t.begin() + mid, t.begin() + b,
                  [k](const auto &x, const auto &y) {
                    return x.a[k] + x.b[k] + x.c[k] < y.a[k] + y.b[k] + y.c[k];
                  });
      n.l = build(a, mid);
      n.r = build(mid, b);
    }
    nodes.push_back(n);
    return int(nodes.size()) - 1;
  }
  int compare(int a, int b, Point &hit) {
    auto &x = nodes[a];
    auto &y = nodes[b];
    for (int k = 0; k < 3; k++)
      if (x.hi[k] < y.lo[k] || y.hi[k] < x.lo[k])
        return 0;
    if (x.last - x.first < y.last - y.first)
      return compare(b, a, hit);
    if (x.r)
      return compare(x.l, b, hit) + compare(x.r, b, hit);
    int total = 0;
    for (int i = x.first; i < x.last; i++)
      for (int j = y.first; j < y.last; j++) {
        auto &p = t[i];
        auto &q = t[j];
        bool apart = false;
        for (int k = 0; k < 3; k++) {
          if (max({p.a[k], p.b[k], p.c[k]}) < min({q.a[k], q.b[k], q.c[k]}) ||
              max({q.a[k], q.b[k], q.c[k]}) < min({p.a[k], p.b[k], p.c[k]})) {
            apart = true;
            break;
          }
        }
        if (apart || !straddles(p, q) || !straddles(q, p))
          continue;
        if (intersect(p, q, hit) || intersect(q, p, hit))
          total++;
      }
    return total;
  }
};
int crossings(vector<Triangle> &t) {
  Tree tree{t, {}};
  vector<int> roots;
  for (int i = 0, j; i < int(t.size()); i = j) {
    for (j = i + 1; j < int(t.size()) && t[j].id == t[i].id; j++)
      ;
    if (t[i].id != int(roots.size()) + 1)
      throw runtime_error("Pieza ausente o desordenada");
    roots.push_back(tree.build(i, j));
  }
  if (roots.size() != 410)
    throw runtime_error("Inventario incompleto");
  for (int i = 0; i < int(roots.size()); i++)
    for (int j = 0; j < i; j++) {
      // La caja común también debe tener espesor en los tres ejes.
      // Dos caras de embrague cerradas comparten un plano en Float32.
      const auto &u = tree.nodes[roots[i]], &v = tree.nodes[roots[j]];
      bool contact = false;
      for (int k = 0; k < 3; k++)
        if (min(u.hi[k], v.hi[k]) - max(u.lo[k], v.lo[k]) <= .0001)
          contact = true;
      if (contact)
        continue;
      Point hit{};
      int n = tree.compare(roots[j], roots[i], hit);
      if (n)
        printf("%d %d %d %.6f %.6f %.6f\n", j + 1, i + 1, n, hit[0], hit[1],
               hit[2]);
    }
  return 0;
}
