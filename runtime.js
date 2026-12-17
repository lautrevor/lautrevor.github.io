// Fills {{ holes }} once, then updates only what changed.
(function () {
  var HOLE = /\{\{\s*([\w.$]+)\s*\}\}/g, ONE = /^\{\{\s*([\w.$]+)\s*\}\}$/;
  function get(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function text(str, scope) { return str.replace(HOLE, function (m, k) { var v = get(scope, k); return v == null ? '' : String(v); }); }

  function bind(node, scope, ups) {
    if (node.nodeType === 3) {
      var src = node.textContent;
      if (src.indexOf('{{') < 0) return;
      ups.push(function () { var v = text(src, scope()); if (node.textContent !== v) node.textContent = v; });
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.nodeName === 'SC-FOR') return loop(node, scope, ups);
    Array.prototype.slice.call(node.attributes).forEach(function (a) {
      var name = a.name, src = a.value, m = src.match(ONE);
      if (name.indexOf('hint-') === 0) { node.removeAttribute(name); return; }
      if (src.indexOf('{{') < 0) return;
      if (name.indexOf('on') === 0 && m) {
        node.removeAttribute(name);
        node.addEventListener(name.slice(2), function (e) { var f = get(scope(), m[1]); if (f) f(e); });
        return;
      }
      ups.push(function () { var v = text(src, scope()); if (node.getAttribute(name) !== v) node.setAttribute(name, v); });
    });
    Array.prototype.slice.call(node.childNodes).forEach(function (c) { bind(c, scope, ups); });
  }

  function loop(node, scope, ups) {
    var path = node.getAttribute('list').match(ONE)[1], as = node.getAttribute('as');
    var tpl = Array.prototype.slice.call(node.childNodes), rows = [];
    node.textContent = '';
    ['list', 'as', 'hint-placeholder-count'].forEach(function (n) { node.removeAttribute(n); });
    node.style.display = 'contents';
    ups.push(function () {
      var list = get(scope(), path) || [];
      while (rows.length < list.length) (function (i) {
        var row = { nodes: [], ups: [] };
        var sub = function () {
          var s = Object.assign({}, scope());
          s[as] = (get(scope(), path) || [])[i]; s.$index = i;
          return s;
        };
        tpl.forEach(function (t) { var n = t.cloneNode(true); node.appendChild(n); row.nodes.push(n); bind(n, sub, row.ups); });
        rows.push(row);
      })(rows.length);
      while (rows.length > list.length) rows.pop().nodes.forEach(function (n) { n.remove(); });
      rows.forEach(function (r) { r.ups.forEach(function (u) { u(); }); });
    });
  }

  window.DCLogic = function () {};
  window.DCLogic.prototype.setState = function (patch) {
    Object.assign(this.state, patch);
    if (this._queued) return;
    this._queued = true;
    var self = this;
    requestAnimationFrame(function () { self._queued = false; self._draw(); });
  };

  window.mount = function (Component) {
    var c = new Component(), vals, ups = [];
    c.props = {};
    var frag = document.getElementById('page').content.cloneNode(true);
    Array.prototype.slice.call(frag.childNodes).forEach(function (n) { bind(n, function () { return vals; }, ups); });
    c._draw = function () { vals = c.renderVals ? c.renderVals() : {}; ups.forEach(function (u) { u(); }); };
    c._draw();
    document.getElementById('root').appendChild(frag);
    if (c.componentDidMount) c.componentDidMount();
  };
})();
