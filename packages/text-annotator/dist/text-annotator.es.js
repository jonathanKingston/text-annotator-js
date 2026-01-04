import le from "debounce";
import { UserSelectAction as be, serializeW3CBodies as Ee, parseW3CBodies as Ce, parseW3CUser as Se, createStore as Ae, createSelectionState as we, createHoverState as Re, createViewportState as ve, Origin as K, createAnonymousGuest as Te, createUndoStack as xe, createLifecycleObserver as Le, createBaseAnnotator as Ne } from "@annotorious/core";
import { Origin as Pt, UserSelectAction as Ut, createBody as Kt } from "@annotorious/core";
import { colord as ne } from "colord";
import { dequal as Oe } from "dequal/lite";
import { v4 as de } from "uuid";
import Be from "rbush";
import { createNanoEvents as ke } from "nanoevents";
import q from "hotkeys-js";
import { poll as Me } from "poll";
const ue = "not-annotatable", W = `.${ue}`, G = (e, t) => e.contains(t) ? !!(t instanceof HTMLElement ? t.closest(W) : t.parentElement?.closest(W)) : !0, Ie = (e, t) => {
  const n = t.commonAncestorContainer;
  return !G(e, n);
}, _e = (e) => e.addEventListener("click", (t) => {
  // Allow clicks within not-annotatable elements
  !t.target.closest(W) && !t.target.closest("a") && t.preventDefault();
}), J = (e) => ({
  ...e,
  type: e.type,
  x: e.x,
  y: e.y,
  clientX: e.clientX,
  clientY: e.clientY,
  offsetX: e.offsetX,
  offsetY: e.offsetY,
  screenX: e.screenX,
  screenY: e.screenY,
  isPrimary: e.isPrimary,
  altKey: e.altKey,
  ctrlKey: e.ctrlKey,
  metaKey: e.metaKey,
  shiftKey: e.shiftKey,
  button: e.button,
  buttons: e.buttons,
  currentTarget: e.currentTarget,
  target: e.target,
  defaultPrevented: e.defaultPrevented,
  detail: e.detail,
  eventPhase: e.eventPhase,
  pointerId: e.pointerId,
  pointerType: e.pointerType,
  timeStamp: e.timeStamp
}), j = (e) => ({
  ...e,
  type: e.type,
  key: e.key,
  code: e.code,
  location: e.location,
  repeat: e.repeat,
  altKey: e.altKey,
  ctrlKey: e.ctrlKey,
  metaKey: e.metaKey,
  shiftKey: e.shiftKey,
  currentTarget: e.currentTarget,
  target: e.target,
  defaultPrevented: e.defaultPrevented,
  detail: e.detail,
  timeStamp: e.timeStamp
}), ee = (e, t = 10) => {
  let n;
  return ((...r) => {
    clearTimeout(n), n = setTimeout(() => e.apply(void 0, r), t);
  });
}, fe = typeof navigator < "u" && navigator.platform.startsWith("Mac"), He = (e) => {
  (!e.hasAttribute("tabindex") || e.tabIndex < -1) && e.setAttribute("tabindex", "-1"), e.classList.add("no-focus-outline");
}, De = (e) => {
  const t = [], n = document.createNodeIterator(
    e.commonAncestorContainer,
    NodeFilter.SHOW_TEXT
  );
  let r;
  for (; r = n.nextNode(); )
    e.intersectsNode(r) && t.push(r);
  if (t.length < 2)
    return Array.from(e.getClientRects());
  {
    const s = t[0], o = t[t.length - 1], i = document.createRange();
    if (i.selectNode(s), e.startContainer.nodeType === Node.TEXT_NODE)
      i.setStart(s, e.startOffset);
    else {
      const g = e.startContainer.childNodes[e.startOffset];
      g ? i.setStartBefore(g) : i.setStartAfter(e.startContainer);
    }
    const c = document.createRange();
    if (c.selectNode(o), e.endContainer.nodeType === Node.TEXT_NODE)
      c.setEnd(o, e.endOffset);
    else {
      const g = e.endContainer.childNodes[e.endOffset];
      g ? c.setEndBefore(g) : c.setEndAfter(e.endContainer);
    }
    const l = (g) => {
      const d = document.createRange();
      return d.selectNode(g), Array.from(d.getClientRects());
    };
    return [
      ...Array.from(i.getClientRects()),
      ...t.slice(1, -1).flatMap(l),
      ...Array.from(c.getClientRects())
    ];
  }
}, Pe = function* (e) {
  const t = document.createNodeIterator(
    e.commonAncestorContainer,
    NodeFilter.SHOW_ELEMENT,
    (r) => r instanceof HTMLElement && r.classList.contains(ue) && !r.parentElement.closest(W) && e.intersectsNode(r) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
  );
  let n;
  for (; n = t.nextNode(); )
    n instanceof HTMLElement && (yield n);
}, Ue = (e, t) => {
  if (!Ie(e, t)) return [];
  const n = [];
  let r = null;
  for (const s of Pe(t)) {
    let o;
    r ? (o = document.createRange(), o.setStartAfter(r), o.setEndBefore(s)) : (o = t.cloneRange(), o.setEndBefore(s)), o.collapsed || n.push(o), r = s;
  }
  if (r) {
    const s = t.cloneRange();
    s.setStartAfter(r), s.collapsed || n.push(s);
  }
  return n.length > 0 ? n : [t];
}, oe = (e) => {
  const t = e.cloneContents();
  return t.querySelectorAll(W).forEach((n) => n.remove()), t;
}, Ke = (e, t, n = 10, r) => {
  const s = r ? e.startContainer.parentElement.closest(r) : t, o = document.createRange();
  o.setStart(s, 0), o.setEnd(e.startContainer, e.startOffset);
  const i = oe(o).textContent, c = document.createRange();
  c.setStart(e.endContainer, e.endOffset), s === document.body ? c.setEnd(s, s.childNodes.length) : c.setEndAfter(s);
  const l = oe(c).textContent;
  return {
    prefix: i.substring(i.length - n),
    suffix: l.substring(0, n)
  };
}, I = (e) => e.every((t) => t.range instanceof Range && !t.range.collapsed), ge = /^\s*$/, We = (e) => ge.test(e.toString()), Bt = (e) => ge.test(e.textContent || ""), $e = (e, t, n, r) => {
  const s = (c) => Math.round(c * 10) / 10, o = {
    top: s(e.top),
    bottom: s(e.bottom),
    left: s(e.left),
    right: s(e.right)
  }, i = {
    top: s(t.top),
    bottom: s(t.bottom),
    left: s(t.left),
    right: s(t.right)
  };
  if (Math.abs(o.top - i.top) < r && Math.abs(o.bottom - i.bottom) < r) {
    if (Math.abs(o.left - i.right) < n || Math.abs(o.right - i.left) < n)
      return "inline-adjacent";
    if (o.left >= i.left && o.right <= i.right)
      return "inline-is-contained";
    if (o.left <= i.left && o.right >= i.right)
      return "inline-contains";
  } else if (o.top <= i.top && o.bottom >= i.bottom) {
    if (o.left <= i.left && o.right >= i.right)
      return "block-contains";
  } else if (o.top >= i.top && o.bottom <= i.bottom && o.left >= i.left && o.right <= i.right)
    return "block-is-contained";
}, Fe = (e, t) => {
  const n = Math.min(e.left, t.left), r = Math.max(e.right, t.right), s = Math.min(e.top, t.top), o = Math.max(e.bottom, t.bottom);
  return new DOMRect(n, s, r - n, o - s);
}, Ve = (e, t = 0.5, n = 0.5) => e.reduce((r, s) => {
  if (s.width === 0 || s.height === 0)
    return r;
  let o = [...r], i = !1;
  for (const c of r) {
    const l = $e(s, c, t, n);
    if (l === "inline-adjacent") {
      o = o.map((g) => g === c ? Fe(s, c) : g), i = !0;
      break;
    } else if (l === "inline-contains") {
      o = o.map((g) => g === c ? s : g), i = !0;
      break;
    } else if (l === "inline-is-contained") {
      i = !0;
      break;
    } else if (l === "block-contains" || l === "block-is-contained") {
      s.width < c.width && (o = o.map((g) => g === c ? s : g)), s.width === c.width && s.height < c.width && (o = o.map((g) => g === c ? s : g)), i = !0;
      break;
    }
  }
  return i ? o : [...o, s];
}, []), kt = (e) => ({
  length: e.length,
  item: (t) => e[t],
  [Symbol.iterator]: function* () {
    for (let t = 0; t < this.length; t++)
      yield this.item(t);
  }
}), Ye = (e) => {
  if (e.length === 0) return [];
  if (e.length === 1) return [e[0]];
  e.sort((s, o) => {
    const i = s.compareBoundaryPoints(Range.START_TO_START, o);
    return i !== 0 ? i : s.compareBoundaryPoints(Range.END_TO_END, o);
  });
  const [t, ...n] = e, r = n.reduce((s, o) => s.current.compareBoundaryPoints(Range.START_TO_END, o) >= 0 ? (s.current.compareBoundaryPoints(Range.END_TO_END, o) < 0 && s.current.setEnd(o.endContainer, o.endOffset), s) : (s.merged.push(s.current), s.current = o.cloneRange(), s), { merged: [], current: t.cloneRange() });
  return [...r.merged, r.current];
}, Xe = (e, t, n) => {
  const r = document.createRange(), s = n ? e.startContainer.parentElement.closest(n) : t;
  r.setStart(s, 0), r.setEnd(e.startContainer, e.startOffset);
  const o = oe(r).textContent, i = e.toString(), c = o.length || 0, l = c + i.length;
  return n ? { quote: i, start: c, end: l, range: e, offsetReference: s } : { quote: i, start: c, end: l, range: e };
}, ze = (e, t) => {
  const { left: n, top: r, right: s, bottom: o } = e;
  return new DOMRect(n - t.left, r - t.top, s - n, o - r);
}, Mt = (e, t) => {
  const { left: n, top: r, right: s, bottom: o } = e;
  return new DOMRect(n + t.left, r + t.top, s - n, o - r);
}, me = (e, t) => {
  const { start: n, end: r } = e, s = e.offsetReference || t, o = document.createNodeIterator(
    t,
    NodeFilter.SHOW_TEXT,
    (d) => d.parentElement?.closest(W) ? NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT
  );
  let i = 0;
  const c = document.createRange();
  let l = o.nextNode();
  l === null && console.error("Could not revive annotation target. Content missing.");
  let g = !s;
  for (; l !== null; ) {
    if (g ||= typeof s?.contains == "function" ? s.contains(l) : !1, g) {
      const d = l.textContent?.length || 0;
      if (i + d > n) {
        c.setStart(l, n - i);
        break;
      }
      i += d;
    }
    l = o.nextNode();
  }
  for (; l !== null; ) {
    const d = l.textContent?.length || 0;
    if (i + d >= r) {
      c.setEnd(l, r - i);
      break;
    }
    i += d, l = o.nextNode();
  }
  return {
    ...e,
    range: c
  };
}, Q = (e, t) => I(e.selector) ? e : {
  ...e,
  selector: e.selector.map((n) => n.range instanceof Range && !n.range.collapsed ? n : me(n, t))
}, te = (e, t) => I(e.target.selector) ? e : { ...e, target: Q(e.target, t) }, qe = (e, t) => {
  const n = e.cloneRange();
  return t.contains(n.startContainer) || n.setStart(t, 0), t.contains(n.endContainer) || n.setEnd(t, t.childNodes.length), n;
}, pe = (e) => {
  if (!e)
    return document.scrollingElement;
  const { overflowY: t } = window.getComputedStyle(e);
  return t !== "visible" && t !== "hidden" && e.scrollHeight > e.clientHeight ? e : pe(e.parentElement);
}, ie = (e, t, n) => {
  const r = n.getBoundingClientRect(), s = n.clientHeight, o = n.clientWidth, i = t.selector[0].range.getBoundingClientRect(), { width: c, height: l } = e.getAnnotationBounds(t.annotation), g = i.top - r.top, d = i.left - r.left, u = n.parentElement ? n.scrollTop : 0, y = n.parentElement ? n.scrollLeft : 0, w = g + u - (s - l) / 2, f = d + y - (o - c) / 2;
  n.scroll({ top: w, left: f, behavior: "smooth" });
}, je = (e, t) => (n, r) => {
  const s = typeof n == "string" ? n : n.id, o = r ? typeof r == "string" ? document.getElementById(r) : r : pe(e);
  if (!o)
    return console.warn(`The scroll parent is missing for the annotation: ${s}`, { container: e }), !1;
  const i = t.getAnnotation(s);
  if (!i)
    return console.warn(`The annotation is missing in the store: ${s}`), !1;
  const { range: c } = i.target.selector[0];
  if (c && !c.collapsed)
    return ie(t, i.target, o), !0;
  const l = Q(i.target, e), { range: g } = l.selector[0];
  return g && !g.collapsed ? (ie(t, l, o), !0) : !1;
}, _ = {
  fill: "rgb(0, 128, 255)",
  fillOpacity: 0.18
}, Z = {
  fill: "rgb(0, 128, 255)",
  fillOpacity: 0.45
}, Ge = (e) => {
  const { top: t, left: n } = e.getBoundingClientRect(), { innerWidth: r, innerHeight: s } = window, o = -n, i = -t, c = r - n, l = s - t;
  return { top: t, left: n, minX: o, minY: i, maxX: c, maxY: l };
}, Qe = (e) => {
  let t = /* @__PURE__ */ new Set();
  return (r) => {
    const s = r.map((o) => o.id);
    (t.size !== s.length || s.some((o) => !t.has(o))) && e.set(s), t = new Set(s);
  };
}, se = (e, t, n, r) => {
  const { store: s, selection: o, hover: i } = t;
  let c, l, g;
  const d = Qe(n), u = (A) => {
    const { x: T, y: N } = e.getBoundingClientRect(), O = s.getAt(A.clientX - T, A.clientY - N, !1, l);
    O && t.selection.evalSelectAction(O) !== be.NONE ? i.current !== O.id && (e.classList.add("hovered"), i.set(O.id)) : i.current && (e.classList.remove("hovered"), i.set(null));
  };
  e.addEventListener("pointermove", u);
  const y = ee((A = !1) => requestAnimationFrame(() => {
    g && g.clear();
    const T = Ge(e), { minX: N, minY: O, maxX: P, maxY: Y } = T, X = l ? s.getIntersecting(N, O, P, Y).filter(({ annotation: h }) => l(h)) : s.getIntersecting(N, O, P, Y), $ = o.selected.map(({ id: h }) => h), re = X.map(({ annotation: h, rects: v }) => {
      const k = $.includes(h.id), U = h.id === i.current;
      return {
        annotation: h,
        rects: v,
        state: { selected: k, hovered: U }
      };
    });
    r.redraw(re, T, c, g, A), setTimeout(() => d(X.map(({ annotation: h }) => h)), 1);
  }), 10), w = (A) => {
    g = A, y();
  }, f = (A) => {
    c = A, y();
  }, x = (A) => {
    l = A, y(!1);
  }, R = () => y();
  s.observe(R);
  const b = o.subscribe(() => y()), p = i.subscribe(() => y()), S = () => y(!0);
  document.addEventListener("scroll", S, { capture: !0, passive: !0 });
  const E = ee(() => {
    s.recalculatePositions(), g?.reset(), y();
  }, 10);
  window.addEventListener("resize", E);
  const m = new ResizeObserver(E);
  m.observe(e);
  const a = { attributes: !0, childList: !0, subtree: !0 }, C = new MutationObserver(ee((A) => {
    A.every((N) => N.target === e || e.contains(N.target)) || y(!0);
  }, 150));
  return C.observe(document.body, a), {
    destroy: () => {
      e.removeEventListener("pointermove", u), r.destroy(), s.unobserve(R), b(), p(), document.removeEventListener("scroll", S), window.removeEventListener("resize", E), m.disconnect(), C.disconnect();
    },
    redraw: y,
    setStyle: f,
    setFilter: x,
    setPainter: w,
    setVisible: r.setVisible
  };
}, Ze = () => {
  const e = document.createElement("canvas");
  return e.width = window.innerWidth, e.height = window.innerHeight, e.className = "r6o-canvas-highlight-layer bg", e;
}, Je = (e, t) => {
  e.width = window.innerWidth, e.height = window.innerHeight;
}, et = (e) => {
  console.warn('WARNING! Canvas renderer is deprecated and will be removed in the next major release. Please use the default "SPANS" renderer instead.'), e.classList.add("r6o-annotatable");
  const t = Ze(), n = t.getContext("2d");
  document.body.appendChild(t);
  const r = (c, l, g, d) => requestAnimationFrame(() => {
    const { width: u, height: y } = t;
    n.clearRect(-0.5, -0.5, u + 1, y + 1), d && d.clear();
    const { top: w, left: f } = l;
    [...c].sort((R, b) => {
      const { annotation: { target: { created: p } } } = R, { annotation: { target: { created: S } } } = b;
      return p.getTime() - S.getTime();
    }).forEach((R) => {
      const b = g ? typeof g == "function" ? g(R.annotation, R.state) : g : R.state?.selected ? Z : _, p = d && d.paint(R, l) || b, S = R.rects.map(({ x: E, y: m, width: a, height: C }) => ({
        x: E + f,
        y: m + w,
        width: a,
        height: C
      }));
      if (n.fillStyle = p.fill, n.globalAlpha = p.fillOpacity || 1, S.forEach(
        ({ x: E, y: m, width: a, height: C }) => n.fillRect(E, m, a, C)
      ), p.underlineColor) {
        n.globalAlpha = 1, n.strokeStyle = p.underlineColor, n.lineWidth = p.underlineThickness ?? 1;
        const E = p.underlineOffset ?? 0;
        S.forEach(({ x: m, y: a, width: C, height: L }) => {
          n.beginPath(), n.moveTo(m, a + L + E), n.lineTo(m + C, a + L + E), n.stroke();
        });
      }
    });
  }), s = le(() => Je(t), 10);
  return window.addEventListener("resize", s), {
    destroy: () => {
      t.remove(), s.clear(), window.removeEventListener("resize", s);
    },
    setVisible: (c) => {
      console.log("setVisible not implemented on Canvas renderer");
    },
    redraw: r
  };
}, tt = (e, t, n) => se(e, t, n, et(e)), nt = (e) => [
  `background-color:${ne(e?.fill || _.fill).alpha(e?.fillOpacity === void 0 ? _.fillOpacity : e.fillOpacity).toHex()}`,
  e?.underlineThickness ? "text-decoration:underline" : void 0,
  e?.underlineColor ? `text-decoration-color:${e.underlineColor}` : void 0,
  e?.underlineOffset ? `text-underline-offset:${e.underlineOffset}px` : void 0,
  e?.underlineThickness ? `text-decoration-thickness:${e.underlineThickness}px` : void 0
].filter(Boolean).join(";"), ot = () => {
  const e = document.createElement("style");
  document.getElementsByTagName("head")[0].appendChild(e);
  let t = /* @__PURE__ */ new Set();
  return {
    destroy: () => {
      CSS.highlights.clear(), e.remove();
    },
    setVisible: (o) => {
      console.log("setVisible not implemented on CSS Custom Highlights renderer");
    },
    redraw: (o, i, c, l) => {
      l && l.clear();
      const g = new Set(o.map((u) => u.annotation.id));
      Array.from(t).filter((u) => !g.has(u));
      const d = o.map((u) => {
        const y = c ? typeof c == "function" ? c(u.annotation, u.state) : c : u.state?.selected ? Z : _, w = l && l.paint(u, i) || y;
        return `::highlight(_${u.annotation.id}) { ${nt(w)} }`;
      });
      e.innerHTML = d.join(`
`), CSS.highlights.clear(), o.forEach(({ annotation: u }) => {
        const y = u.target.selector.map((f) => f.range), w = new Highlight(...y);
        CSS.highlights.set(`_${u.id}`, w);
      }), t = g;
    }
  };
}, st = (e, t, n) => se(e, t, n, ot()), rt = (e) => e?.fillOpacity !== void 0 ? ne(e?.fill || _.fill).alpha(e.fillOpacity).toHex() : e?.fill ? e.fill : ne(_.fill).alpha(_.fillOpacity).toHex(), it = (e, t, n, r, s) => {
  const o = n ? typeof n == "function" ? n(e.annotation, e.state, s) || (e.state?.selected ? Z : _) : n : e.state?.selected ? Z : _;
  return r && r.paint(e, t) || o;
}, at = (e, t) => {
  const n = (o, i) => o.x <= i.x + i.width && o.x + o.width >= i.x && o.y <= i.y + i.height && o.y + o.height >= i.y, r = (o) => o.rects.reduce((i, c) => i + c.width, 0), s = t.filter(({ rects: o }) => o.some((i) => n(e, i)));
  return s.sort((o, i) => r(i) - r(o)), s.findIndex((o) => o.rects.includes(e));
}, ct = (e) => {
  e.classList.add("r6o-annotatable");
  const t = document.createElement("div");
  t.className = "r6o-span-highlight-layer", e.insertBefore(t, e.firstChild);
  let n = [];
  return {
    destroy: () => {
      t.remove();
    },
    redraw: (i, c, l, g, d) => {
      const y = !(Oe(n, i) && d);
      if (!g && !y) return;
      y && (t.innerHTML = ""), [...i].sort((f, x) => {
        const { annotation: { target: { created: R } } } = f, { annotation: { target: { created: b } } } = x;
        return R && b ? R.getTime() - b.getTime() : 0;
      }).forEach((f) => {
        f.rects.map((x) => {
          const R = at(x, i), b = it(f, c, l, g, R);
          if (y) {
            const p = document.createElement("span");
            p.className = "r6o-annotation", p.dataset.annotation = f.annotation.id, p.style.left = `${x.x}px`, p.style.top = `${x.y}px`, p.style.width = `${x.width}px`, p.style.height = `${x.height}px`, p.style.backgroundColor = rt(b), b.underlineStyle && (p.style.borderStyle = b.underlineStyle), b.underlineColor && (p.style.borderColor = b.underlineColor), b.underlineThickness && (p.style.borderBottomWidth = `${b.underlineThickness}px`), b.underlineOffset && (p.style.paddingBottom = `${b.underlineOffset}px`), t.appendChild(p);
          }
        });
      }), n = i;
    },
    setVisible: (i) => {
      i ? t.classList.remove("hidden") : t.classList.add("hidden");
    }
  };
}, lt = (e, t, n) => se(e, t, n, ct(e)), It = (e, t) => ({
  parse: (n) => ft(n),
  serialize: (n) => gt(n, e, t)
}), dt = (e) => e.quote !== void 0 && e.start !== void 0 && e.end !== void 0, ut = (e) => {
  const {
    id: t,
    creator: n,
    created: r,
    modified: s,
    target: o
  } = e, i = Array.isArray(o) ? o : [o];
  if (i.length === 0)
    return { error: Error(`No targets found for annotation: ${e.id}`) };
  const c = {
    creator: Se(n),
    created: r ? new Date(r) : void 0,
    updated: s ? new Date(s) : void 0,
    annotation: t,
    selector: [],
    // @ts-expect-error: `styleClass` is not part of the core `TextAnnotationTarget` type
    styleClass: "styleClass" in i[0] ? i[0].styleClass : void 0
  };
  for (const l of i) {
    const d = (Array.isArray(l.selector) ? l.selector : [l.selector]).reduce((u, y) => {
      switch (y.type) {
        case "TextQuoteSelector":
          u.quote = y.exact;
          break;
        case "TextPositionSelector":
          u.start = y.start, u.end = y.end;
          break;
      }
      return u;
    }, {});
    if (dt(d))
      c.selector.push(
        {
          ...d,
          id: l.id,
          // @ts-expect-error: `scope` is not part of the core `TextSelector` type
          scope: l.scope
        }
      );
    else {
      const u = [
        d.start ? void 0 : "TextPositionSelector",
        d.quote ? void 0 : "TextQuoteSelector"
      ].filter(Boolean);
      return { error: Error(`Missing selector types: ${u.join(" and ")} for annotation: ${e.id}`) };
    }
  }
  return { parsed: c };
}, ft = (e) => {
  const t = e.id || de(), {
    creator: n,
    created: r,
    modified: s,
    body: o,
    ...i
  } = e, c = Ce(o, t), l = ut(e);
  return "error" in l ? { error: l.error } : {
    parsed: {
      ...i,
      id: t,
      bodies: c,
      target: l.parsed
    }
  };
}, gt = (e, t, n) => {
  const { bodies: r, target: s, ...o } = e, {
    selector: i,
    creator: c,
    created: l,
    updated: g,
    ...d
  } = s, u = i.map((y) => {
    const { id: w, quote: f, start: x, end: R, range: b } = y, p = {
      type: "TextQuoteSelector",
      exact: f
    };
    if (n) {
      const { prefix: E, suffix: m } = Ke(b, n);
      p.prefix = E, p.suffix = m;
    }
    const S = {
      type: "TextPositionSelector",
      start: x,
      end: R
    };
    return {
      ...d,
      id: w,
      // @ts-expect-error: `scope` is not part of the core `TextSelector` type
      scope: "scope" in y ? y.scope : void 0,
      source: t,
      selector: [p, S]
    };
  });
  return {
    ...o,
    "@context": "http://www.w3.org/ns/anno.jsonld",
    id: e.id,
    type: "Annotation",
    body: Ee(e.bodies),
    creator: c,
    created: l?.toISOString(),
    modified: g?.toISOString(),
    target: u
  };
}, mt = () => {
  const e = document.createElement("canvas");
  e.width = 2 * window.innerWidth, e.height = 2 * window.innerHeight, e.className = "r6o-presence-layer";
  const t = e.getContext("2d");
  return t.scale(2, 2), t.translate(0.5, 0.5), e;
}, pt = (e, t = {}) => {
  const n = mt(), r = n.getContext("2d");
  document.body.appendChild(n);
  const s = /* @__PURE__ */ new Map(), o = (d) => Array.from(s.entries()).filter(([u, y]) => y.presenceKey === d.presenceKey).map(([u, y]) => u);
  return e.on("selectionChange", (d, u) => {
    o(d).forEach((w) => s.delete(w)), u && u.forEach((w) => s.set(w, d));
  }), {
    clear: () => {
      const { width: d, height: u } = n;
      r.clearRect(-0.5, -0.5, d + 1, u + 1);
    },
    destroy: () => {
      n.remove();
    },
    paint: (d, u, y) => {
      t.font && (r.font = t.font);
      const w = s.get(d.annotation.id);
      if (w) {
        const { height: f } = d.rects[0], x = d.rects[0].x + u.left, R = d.rects[0].y + u.top;
        r.fillStyle = w.appearance.color, r.fillRect(x - 2, R - 2.5, 2, f + 5);
        const b = r.measureText(w.appearance.label), p = b.width + 6, S = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent + 8, E = b.fontBoundingBoxAscent ? 8 : 6.5;
        return r.fillRect(x - 2, R - 2.5 - S, p, S), r.fillStyle = "#fff", r.fillText(w.appearance.label, x + 1, R - E), {
          fill: w.appearance.color,
          fillOpacity: y ? 0.45 : 0.18
        };
      }
    },
    reset: () => {
      n.width = 2 * window.innerWidth, n.height = 2 * window.innerHeight;
      const d = n.getContext("2d");
      d.scale(2, 2), d.translate(0.5, 0.5);
    }
  };
}, ht = (e, t, n, r) => {
  const s = new Be(), o = /* @__PURE__ */ new Map(), i = ke(), c = (m, a) => {
    const C = m.selector.flatMap((A) => {
      const T = I([A]) ? A.range : me(A, t).range;
      return De(T);
    }), L = Ve(C, n, r).map((A) => ze(A, a));
    return L.map((A) => {
      const { x: T, y: N, width: O, height: P } = A;
      return {
        minX: T,
        minY: N,
        maxX: T + O,
        maxY: N + P,
        annotation: {
          id: m.annotation,
          rects: L
        }
      };
    });
  }, l = () => [...o.values()], g = () => {
    s.clear(), o.clear();
  }, d = (m) => {
    const a = c(m, t.getBoundingClientRect());
    a.length !== 0 && (a.forEach((C) => s.insert(C)), o.set(m.annotation, a));
  }, u = (m) => {
    const a = o.get(m.annotation);
    a && (a.forEach((C) => s.remove(C)), o.delete(m.annotation));
  }, y = (m) => {
    u(m), d(m);
  }, w = (m, a = !0) => {
    a && g();
    const C = t.getBoundingClientRect(), L = m.map((T) => ({ target: T, rects: c(T, C) }));
    L.forEach(({ target: T, rects: N }) => {
      N.length > 0 && o.set(T.annotation, N);
    });
    const A = L.flatMap(({ rects: T }) => T);
    s.load(A);
  }, f = (m, a, C = !1) => {
    const L = s.search({
      minX: m,
      minY: a,
      maxX: m,
      maxY: a
    }), A = (T) => T.annotation.rects.reduce((N, O) => N + O.width * O.height, 0);
    return L.length > 0 ? (L.sort((T, N) => A(T) - A(N)), C ? L.map((T) => T.annotation.id) : [L[0].annotation.id]) : [];
  }, x = (m) => {
    const a = R(m);
    if (a.length === 0)
      return;
    let C = a[0].left, L = a[0].top, A = a[0].right, T = a[0].bottom;
    for (let N = 1; N < a.length; N++) {
      const O = a[N];
      C = Math.min(C, O.left), L = Math.min(L, O.top), A = Math.max(A, O.right), T = Math.max(T, O.bottom);
    }
    return new DOMRect(C, L, A - C, T - L);
  }, R = (m) => {
    const a = o.get(m);
    return a ? a[0].annotation.rects : [];
  };
  return {
    all: l,
    clear: g,
    getAt: f,
    getAnnotationBounds: x,
    getAnnotationRects: R,
    getIntersecting: (m, a, C, L) => {
      const A = s.search({ minX: m, minY: a, maxX: C, maxY: L }), T = new Set(A.map((N) => N.annotation.id));
      return Array.from(T).map((N) => ({
        annotation: e.getAnnotation(N),
        rects: R(N)
      })).filter((N) => !!N.annotation);
    },
    insert: d,
    recalculate: () => {
      w(e.all().map((m) => m.target), !0), i.emit("recalculate");
    },
    remove: u,
    set: w,
    size: () => s.all().length,
    update: y,
    on: (m, a) => i.on(m, a)
  };
}, yt = (e, t) => {
  const n = Ae(), r = ht(n, e, t.mergeHighlights?.horizontalTolerance, t.mergeHighlights?.verticalTolerance), s = we(n, t.userSelectAction, t.adapter), o = Re(n), i = ve(), c = (p, S = K.LOCAL) => {
    const E = te(p, e), m = I(E.target.selector);
    return m && n.addAnnotation(E, S), m;
  }, l = (p, S = !0, E = K.LOCAL) => {
    const m = p.map((C) => te(C, e)), a = m.filter((C) => !I(C.target.selector));
    return n.bulkAddAnnotations(m, S, E), a;
  }, g = (p, S = K.LOCAL) => {
    const E = p.map((a) => te(a, e)), m = E.filter((a) => !I(a.target.selector));
    return E.forEach((a) => {
      n.getAnnotation(a.id) ? n.updateAnnotation(a, S) : n.addAnnotation(a, S);
    }), m;
  }, d = (p, S = K.LOCAL) => {
    const E = Q(p, e);
    n.updateTarget(E, S);
  }, u = (p, S = K.LOCAL) => {
    const E = p.map((m) => Q(m, e));
    n.bulkUpdateTargets(E, S);
  };
  function y(p, S, E, m) {
    const a = E || !!m, C = r.getAt(p, S, a).map((A) => n.getAnnotation(A)), L = m ? C.filter(m) : C;
    if (L.length !== 0)
      return E ? L : L[0];
  }
  const w = (p) => r.getAnnotationRects(p).length > 0 ? r.getAnnotationBounds(p) : void 0, f = (p, S, E, m) => r.getIntersecting(p, S, E, m), x = (p) => r.getAnnotationRects(p), R = () => r.recalculate(), b = (p) => r.on("recalculate", p);
  return n.observe(({ changes: p }) => {
    const S = (p.deleted || []).filter((a) => I(a.target.selector)), E = (p.created || []).filter((a) => I(a.target.selector)), m = (p.updated || []).filter((a) => I(a.newValue.target.selector));
    S?.length > 0 && S.forEach((a) => r.remove(a.target)), E.length > 0 && r.set(E.map((a) => a.target), !1), m?.length > 0 && m.forEach(({ newValue: a }) => r.update(a.target));
  }), {
    store: {
      ...n,
      addAnnotation: c,
      bulkAddAnnotations: l,
      bulkUpdateTargets: u,
      bulkUpsertAnnotations: g,
      getAnnotationBounds: w,
      getAnnotationRects: x,
      getIntersecting: f,
      getAt: y,
      recalculatePositions: R,
      onRecalculatePositions: b,
      updateTarget: d
    },
    selection: s,
    hover: o,
    viewport: i
  };
}, ae = 300, he = ["up", "down", "left", "right"], ye = fe ? "⌘+a" : "ctrl+a", bt = [
  ...he.map((e) => `shift+${e}`),
  ye
], Et = (e, t, n, r) => {
  const { store: s, selection: o } = t;
  let i;
  const {
    annotatingEnabled: c,
    offsetReferenceSelector: l,
    selectionMode: g,
    dismissOnNotAnnotatable: d = "NEVER"
  } = r;
  let u, y = c, w = "CREATE_NEW", f, x, R, b;
  const p = (h) => {
    y = h, L.clear(), h || (x = void 0, f = void 0, R = void 0, b = void 0);
  }, S = (h) => w = h || "CREATE_NEW", E = (h) => u = h, m = (h) => i = h, a = (h) => {
    if (w === "ADD_TO_CURRENT")
      return !0;
    if (r.allowModifierSelect) {
      const v = h;
      return fe ? v.metaKey : v.ctrlKey;
    } else
      return !1;
  }, C = () => {
    if (!y || R === !1) return;
    const { selected: h } = o;
    if ((a(b) || w === "REPLACE_CURRENT") && h.length === 1 && h[0].editable) {
      const k = s.getAnnotation(h[0].id);
      if (k?.target) {
        x = k.target, f = {
          annotation: k.id,
          selector: [],
          created: x.created,
          creator: x.creator,
          updated: /* @__PURE__ */ new Date(),
          updatedBy: i
        };
        return;
      }
    }
    x = void 0, f = {
      annotation: de(),
      selector: [],
      created: /* @__PURE__ */ new Date(),
      creator: i
    };
  }, L = le((h) => {
    if (!y) return;
    const v = document.getSelection();
    if (!v?.anchorNode) return;
    const k = Array.from(Array(v.rangeCount).keys()).map((B) => v.getRangeAt(B));
    if (!k.some((B) => B.intersectsNode(e))) {
      f = void 0;
      return;
    }
    const U = h.timeStamp - (b?.timeStamp || h.timeStamp);
    if (b?.type === "pointerdown" && (U < 1e3 && !f || v.isCollapsed && U < ae) && C(), !f && (C(), !f))
      return;
    if (v.isCollapsed) {
      s.getAnnotation(f.annotation) && !(a(b) || w === "REPLACE_CURRENT") && (o.clear(), s.deleteAnnotation(f.annotation));
      return;
    }
    const H = k.map((B) => qe(B, e));
    if (H.every((B) => We(B))) return;
    const M = H.flatMap((B) => Ue(e, B.cloneRange()));
    if (!(M.length > 0 && !f || M.length !== f.selector.length || M.some((B, F) => B.toString() !== f.selector[F]?.quote))) return;
    const z = a(b) && x ? Ye([
      ...x.selector.map((B) => B.range),
      ...M
    ]) : M;
    f = {
      ...f,
      selector: z.map((B) => Xe(B, e, l)),
      updated: /* @__PURE__ */ new Date()
    }, !(a(b) || w === "REPLACE_CURRENT") && (s.getAnnotation(f.annotation) ? s.updateTarget(f, K.LOCAL) : o.clear());
  }, 10), A = (h) => {
    b = J(h), R = b.button === 0;
  }, T = async (h) => {
    if (!R) return;
    const v = J(h), k = () => {
      const { x: H, y: M } = e.getBoundingClientRect();
      if (G(e, v.target)) {
        (typeof d == "function" ? d(v, e) : d === "ALWAYS") && o.clear();
        return;
      }
      const D = v.target instanceof Node && e.contains(v.target) && s.getAt(
        v.clientX - H,
        v.clientY - M,
        g === "all",
        u
      );
      if (D) {
        const { selected: z } = o, B = new Set(z.map((V) => V.id)), F = Array.isArray(D) ? D.map((V) => V.id) : [D.id];
        (B.size !== F.length || !F.every((V) => B.has(V))) && (n.emit("clickAnnotation", D), o.userSelect(F, v));
      } else
        o.clear();
    };
    if (v.timeStamp - b.timeStamp < ae) {
      await N();
      const H = document.getSelection(), M = G(e, b.target), D = G(e, v.target);
      if (H?.isCollapsed || M && D) {
        f = void 0, k();
        return;
      }
    }
    f && f.selector.length > 0 && ($(), o.userSelect(f.annotation, v));
  }, N = async () => {
    const h = document.getSelection();
    let v = !1, k = h?.isCollapsed;
    const U = () => k || v, H = 1;
    return setTimeout(() => v = !0, 50), Me(() => k = h?.isCollapsed, H, U);
  }, O = (h) => {
    document.getSelection()?.isCollapsed || ((!f || f.selector.length === 0) && L(h), f && ($(), o.userSelect(f.annotation, J(h))));
  }, P = (h) => {
    y && h.key === "Shift" && f && (document.getSelection().isCollapsed || ($(), o.userSelect(f.annotation, j(h))));
  }, Y = (h) => {
    const v = () => setTimeout(() => {
      f?.selector.length > 0 && (o.clear(), s.addAnnotation({
        id: f.annotation,
        bodies: [],
        target: f
      }), o.userSelect(f.annotation, j(h))), document.removeEventListener("selectionchange", v);
    }, 100);
    document.addEventListener("selectionchange", v), C();
  };
  q(bt.join(","), { element: e, keydown: !0, keyup: !1 }, (h) => {
    h.repeat || (b = j(h));
  }), q(ye, { keydown: !0, keyup: !1 }, (h) => {
    b = j(h), Y(h);
  });
  const X = (h) => {
    h.repeat || h.target !== e && h.target !== document.body || (f = void 0, o.clear());
  };
  q(he.join(","), { keydown: !0, keyup: !1 }, X);
  const $ = () => {
    const h = s.getAnnotation(f.annotation);
    if (!h)
      s.addAnnotation({
        id: f.annotation,
        bodies: [],
        target: f
      });
    else {
      const { target: { updated: v } } = h, { updated: k } = f;
      (!v || !k || v < k) && s.updateTarget(f);
    }
  };
  return document.addEventListener("pointerdown", A), document.addEventListener("pointerup", T), document.addEventListener("contextmenu", O), e.addEventListener("keyup", P), e.addEventListener("selectstart", C), document.addEventListener("selectionchange", L), {
    destroy: () => {
      f = void 0, x = void 0, R = void 0, b = void 0, L.clear(), document.removeEventListener("pointerdown", A), document.removeEventListener("pointerup", T), document.removeEventListener("contextmenu", O), e.removeEventListener("keyup", P), e.removeEventListener("selectstart", C), document.removeEventListener("selectionchange", L), q.unbind();
    },
    setFilter: E,
    setUser: m,
    setAnnotatingEnabled: p,
    setAnnotatingMode: S
  };
}, Ct = (e, t) => ({
  ...e,
  annotatingEnabled: e.annotatingEnabled ?? t.annotatingEnabled,
  user: e.user || t.user
}), ce = "SPANS", _t = (e, t = {}) => {
  _e(e), He(e);
  const n = Ct(t, {
    annotatingEnabled: !0,
    user: Te()
  }), r = yt(e, n), { selection: s, viewport: o } = r, i = r.store, c = xe(i), l = Le(r, c, n.adapter);
  let g = n.user;
  const d = typeof n.renderer != "function" ? n.renderer === "CSS_HIGHLIGHTS" ? CSS.highlights ? "CSS_HIGHLIGHTS" : ce : n.renderer || ce : null, u = d === null ? n.renderer(e, r, o) : d === "SPANS" ? lt(e, r, o) : d === "CSS_HIGHLIGHTS" ? st(e, r, o) : d === "CANVAS" ? tt(e, r, o) : void 0;
  if (!u)
    throw `Unknown renderer implementation: ${n.renderer}`;
  console.debug(d ? `Using ${d} renderer` : "Using custom renderer implementation"), n.style && u.setStyle(n.style);
  const y = Et(e, r, l, n);
  y.setUser(g);
  const w = Ne(r, c, n.adapter), f = () => g, x = (a) => {
    y.setAnnotatingEnabled(
      a === void 0 ? !0 : a
    );
  }, R = (a) => {
    y.setAnnotatingMode(a);
  }, b = (a) => {
    u.setFilter(a), y.setFilter(a);
  }, p = (a) => {
    g = a, y.setUser(a);
  }, S = (a) => {
    a && (u.setPainter(pt(a, n.presence)), a.on("selectionChange", () => u.redraw()));
  }, E = (a) => {
    a ? s.setSelected(a) : s.clear();
  };
  return {
    ...w,
    destroy: () => {
      u.destroy(), y.destroy(), c.destroy();
    },
    element: e,
    getUser: f,
    setAnnotatingEnabled: x,
    setAnnotatingMode: R,
    setFilter: b,
    setStyle: u.setStyle.bind(u),
    redraw: u.redraw.bind(u),
    setUser: p,
    setSelected: E,
    setPresenceProvider: S,
    setVisible: u.setVisible.bind(u),
    on: l.on,
    off: l.off,
    scrollIntoView: je(e, i),
    state: r
  };
};
export {
  Z as DEFAULT_SELECTED_STYLE,
  _ as DEFAULT_STYLE,
  ue as NOT_ANNOTATABLE_CLASS,
  W as NOT_ANNOTATABLE_SELECTOR,
  Pt as Origin,
  Ut as UserSelectAction,
  It as W3CTextFormat,
  _e as cancelSingleClickEvents,
  j as cloneKeyboardEvent,
  J as clonePointerEvent,
  se as createBaseRenderer,
  Kt as createBody,
  tt as createCanvasRenderer,
  st as createHighlightsRenderer,
  pt as createPresencePainter,
  ot as createRenderer,
  Et as createSelectionHandler,
  lt as createSpansRenderer,
  _t as createTextAnnotator,
  yt as createTextAnnotatorState,
  ee as debounce,
  Ct as fillDefaults,
  rt as getBackgroundColor,
  De as getHighlightClientRects,
  Ke as getQuoteContext,
  oe as getRangeAnnotatableContents,
  Ge as getViewportBounds,
  fe as isMac,
  Bt as isNodeWhitespaceOrEmpty,
  G as isNotAnnotatable,
  Ie as isRangeAnnotatable,
  We as isRangeWhitespaceOrEmpty,
  I as isRevived,
  Ve as mergeClientRects,
  Ye as mergeRanges,
  it as paint,
  ft as parseW3CTextAnnotation,
  He as programmaticallyFocusable,
  Xe as rangeToSelector,
  te as reviveAnnotation,
  me as reviveSelector,
  Q as reviveTarget,
  je as scrollIntoView,
  gt as serializeW3CTextAnnotation,
  Ue as splitAnnotatableRanges,
  kt as toDomRectList,
  ze as toParentBounds,
  Mt as toViewportBounds,
  Qe as trackViewport,
  qe as trimRangeToContainer,
  ge as whitespaceOrEmptyRegex
};
//# sourceMappingURL=text-annotator.es.js.map
