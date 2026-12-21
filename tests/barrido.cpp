// Integración por rayos paralelos sobre los triángulos del visor. C++17.
// Uso: barrido DIRECTORIO ESTADO PASO_MM EJE(0,1,2)
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <map>
#include <stdexcept>
#include <vector>
using namespace std;
using Point = array<double, 3>;
struct Triangle {
  Point a, b, c;
  int id, mesh;
};
struct Hit {
  int id, mesh;
  double depth;
};
struct Span {
  int id;
  double l, r;
};
struct Pair {
  double vol = 0, peak = 0;
  int rays = 0;
  Point center = {};
};
#include "cruces.hpp"
int main(int argc, char **argv) {
  if (argc != 5)
    return 1;
  string dir = string(argv[1]) + "/", state = argv[2];
  double step = stod(argv[3]);
  int axis = stoi(argv[4]);
  constexpr int count = 410;
  ifstream f(dir + "geometria.bin", ios::binary),
      m(dir + state + ".bin", ios::binary);
  double mat[count + 1][16];
  if (!m.read((char *)mat[1], count * 16 * 8) || !f || step < 0 || axis < 0 ||
      axis > 2)
    throw runtime_error("Entrada inválida");
  vector<Triangle> triangles;
  const double mm = 71.24390243902438;
  double lo = 0, hi = 0, bot = 0, top = 0;
  int mesh = 0;
  float pairInfo[2];
  while (f.read((char *)pairInfo, 8)) {
    int id = pairInfo[0];
    if (id < 1 || id > count)
      throw runtime_error("Índice");
    auto v = mat[id];
    auto vertex = [&]() {
      float p[3];
      if (!f.read((char *)p, 12))
        throw runtime_error("Truncado");
      Point a;
      for (int i = 0; i < 3; i++) {
        int j = (i + axis) % 3;
        a[i] =
            (v[j] * p[0] + v[j + 4] * p[1] + v[j + 8] * p[2] + v[j + 12]) * mm;
      }
      lo = min(lo, a[1]);
      hi = max(hi, a[1]);
      bot = min(bot, a[2]);
      top = max(top, a[2]);
      return a;
    };
    for (int i = 0; i < pairInfo[1]; i++)
      triangles.push_back({vertex(), vertex(), vertex(), id, mesh});
    mesh++;
  }
  if (step == 0)
    return crossings(triangles);
  // Desfase de la rejilla para evitar coincidencias con planos de simetría.
  lo -= step * .31571;
  bot -= step * .62651;
  auto yidx = [&](double x) { return int(ceil((x - lo) / step)); };
  auto zidx = [&](double x) { return int(ceil((x - bot) / step)); };
  vector<vector<int>> rows(yidx(hi) + 1);
  vector<vector<Hit>> rays(zidx(top) + 1);
  for (int i = 0; i < (int)triangles.size(); i++) {
    auto &t = triangles[i];
    int start = yidx(min({t.a[1], t.b[1], t.c[1]})),
        end = yidx(max({t.a[1], t.b[1], t.c[1]}));
    for (int j = start; j < end; j++)
      rows[j].push_back(i);
  }
  double gap[count + 1];
  fill_n(gap, count + 1, 1e9);
  int closest[count + 1] = {};
  double volumes[count + 1] = {};
  int unmatched[count + 1] = {};
  map<pair<int, int>, Pair> pairs;
  vector<Span> spans;
  for (int j = 0; j < (int)rows.size(); j++) {
    const double y = lo + j * step;
    for (int i : rows[j]) {
      const auto &t = triangles[i];
      double x[2], z[2];
      int n = 0;
      auto cut = [&](const Point &a, const Point &b) {
        if ((y < a[1]) == (y < b[1]))
          return;
        double u = (y - a[1]) / (b[1] - a[1]);
        z[n] = a[2] + u * (b[2] - a[2]);
        x[n++] = a[0] + u * (b[0] - a[0]);
      };
      cut(t.a, t.b);
      cut(t.b, t.c);
      cut(t.c, t.a);
      if (n != 2 || z[0] == z[1])
        continue;
      int first = zidx(min(z[0], z[1])), last = zidx(max(z[0], z[1]));
      const double slope = (x[1] - x[0]) / (z[1] - z[0]);
      for (int k = first; k < last; k++)
        rays[k].push_back(
            {t.id, t.mesh, x[0] + (bot + k * step - z[0]) * slope});
    }
    for (int k = 0; k < (int)rays.size(); k++) {
      auto &r = rays[k];
      if (r.empty())
        continue;
      spans.clear();
      for (size_t a = 0, b; a < r.size(); a = b) {
        b = a + 1;
        while (b < r.size() && r[b].mesh == r[a].mesh)
          b++;
        if ((b - a) % 2) {
          unmatched[r[a].id]++;
          continue;
        }
        sort(r.begin() + a, r.begin() + b,
             [](auto x, auto y) { return x.depth < y.depth; });
        for (size_t z = a; z < b; z += 2)
          spans.push_back({r[a].id, r[z].depth, r[z + 1].depth});
      }
      r.clear();
      sort(spans.begin(), spans.end(), [](auto a, auto b) {
        return a.id == b.id ? a.l < b.l : a.id < b.id;
      });
      int size = 0;
      for (auto s : spans) {
        if (size && spans[size - 1].id == s.id && spans[size - 1].r >= s.l)
          spans[size - 1].r = max(spans[size - 1].r, s.r);
        else
          spans[size++] = s;
      }
      spans.resize(size);
      sort(spans.begin(), spans.end(),
           [](auto a, auto b) { return a.l < b.l; });
      for (int a = 0; a < size; a++) {
        auto &s = spans[a];
        // La distancia sobre un rayo es una cota superior de la distancia
        // mínima.
        if (a > 0) {
          const auto &t = spans[a - 1];
          if (t.id != s.id) {
            double d = max(0., s.l - t.r);
            if (d < gap[t.id]) {
              gap[t.id] = d;
              closest[t.id] = s.id;
            }
            if (d < gap[s.id]) {
              gap[s.id] = d;
              closest[s.id] = t.id;
            }
          }
        }
        volumes[s.id] += (s.r - s.l) * step * step;
        for (int b = a + 1; b < size && spans[b].l < s.r; b++) {
          auto &t = spans[b];
          double depth = min(s.r, t.r) - t.l;
          if (depth <= .0001 || s.id == t.id)
            continue;
          auto &p = pairs[minmax(s.id, t.id)];
          double vol = depth * step * step;
          p.vol += vol;
          p.peak = max(p.peak, depth);
          p.rays++;
          p.center[axis] += (t.l + depth / 2) * vol;
          p.center[(axis + 1) % 3] += y * vol;
          p.center[(axis + 2) % 3] += (bot + k * step) * vol;
        }
      }
    }
  }
  for (int a = 1; a <= count; a++)
    printf("%d 0 %.6f %d %.6f %d 0 0\n", a, volumes[a], unmatched[a], gap[a],
           closest[a]);
  for (auto &[ij, p] : pairs)
    printf("%d %d %.6f %d %.6f %.3f %.3f %.3f\n", ij.first, ij.second, p.vol,
           p.rays, p.peak, p.center[0] / p.vol, p.center[1] / p.vol,
           p.center[2] / p.vol);
}
