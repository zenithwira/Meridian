// @ts-nocheck
/* eslint-disable */

class Helper {
  static GetDistanceBetweenTwoPoint(r, o) {
    return r === null || o === null
      ? Infinity
      : Math.sqrt(Math.pow(o.x - r.x, 2) + Math.pow(o.y - r.y, 2));
  }
  static GetAngleBetweenTwoLine(r, o) {
    const u = r[0].y - r[1].y,
      c = o[0].y - o[1].y,
      m = r[1].x - r[0].x,
      y = o[1].x - o[0].x,
      j = Math.sqrt(u * u + m * m) * Math.sqrt(c * c + y * y);
    if (j === 0) return 0;
    const p = Math.max(-1, Math.min(1, (u * c + m * y) / j));
    return Math.acos(p);
  }
  static PointInRect(r, o) {
    return o === null
      ? null
      : o.x >= r.left &&
          o.x <= r.width + r.left &&
          o.y >= r.top &&
          o.y <= r.top + r.height
        ? o
        : null;
  }
  static GetRotatedPoint(r, o, u) {
    return {
      x: r.x * Math.cos(u) + r.y * Math.sin(u) + o.x,
      y: r.y * Math.cos(u) - r.x * Math.sin(u) + o.y,
    };
  }
  static LimitPointToCircle(r, o, u) {
    if (Helper.GetDistanceBetweenTwoPoint(r, u) <= o) return u;
    const c = r.x,
      m = r.y,
      y = u.x,
      j = u.y;
    let p =
      Math.sqrt(
        (Math.pow(o, 2) * Math.pow(c - y, 2)) /
          (Math.pow(c - y, 2) + Math.pow(m - j, 2))
      ) + c;
    if (u.x < 0) p *= -1;
    let x = ((p - c) * (m - j)) / (c - y) + m;
    if (c - y + m === 0) x = o;
    return { x: p, y: x };
  }
  static GetIntersectBetweenTwoSegment(r, o, u) {
    return Helper.PointInRect(r, Helper.GetIntersectBetweenTwoLine(o, u));
  }
  static GetIntersectBetweenTwoLine(r, o) {
    const u = r[0].y - r[1].y,
      c = o[0].y - o[1].y,
      m = r[1].x - r[0].x,
      y = o[1].x - o[0].x,
      j = r[0].x * r[1].y - r[1].x * r[0].y,
      p = o[0].x * o[1].y - o[1].x * o[0].y,
      x = u * p - c * j,
      A = m * p - y * j,
      R = u * y - c * m,
      q = -(j * y - p * m) / R,
      Y = -(u * p - c * j) / R;
    if (isFinite(q) && isFinite(Y)) return { x: q, y: Y };
    if (Math.abs(x - A) < 0.1) throw new Error("Segment included");
    return null;
  }
  static GetCordsFromTwoPoint(r, o) {
    const u = Math.abs(r.x - o.x),
      c = Math.abs(r.y - o.y),
      m = Math.max(1, Math.min(450, Math.round(Math.max(u, c)))),
      y = [r];
    for (let j = 1; j <= m; j++) {
      y.push({
        x: r.x + ((o.x - r.x) * j) / m,
        y: r.y + ((o.y - r.y) * j) / m,
      });
    }
    return y;
  }
}

class HTMLPage {
  state = {
    angle: 0,
    area: [],
    position: { x: 0, y: 0 },
    hardAngle: 0,
    hardDrawingAngle: 0,
  };
  createdDensity;
  nowDrawingDensity;
  render;
  element;
  copiedElement = null;
  temporaryCopy = null;
  orientation = 0;

  constructor(r, o, u) {
    this.createdDensity = u;
    this.nowDrawingDensity = u;
    this.render = r;
    this.element = o;
    this.element.classList.add("stf__item", `--${u}`);
  }
  setDensity(r) {
    this.createdDensity = r;
    this.nowDrawingDensity = r;
  }
  setDrawingDensity(r) {
    this.element.classList.remove("--soft", "--hard");
    this.element.classList.add(`--${r}`);
    this.nowDrawingDensity = r;
  }
  resetDensity() {
    this.setDrawingDensity(this.createdDensity);
    this.state.hardAngle = 0;
    this.state.hardDrawingAngle = 0;
    this.state.angle = 0;
  }
  setPosition(r) {
    this.state.position = r;
  }
  setAngle(r) {
    this.state.angle = r;
  }
  setArea(r) {
    this.state.area = r;
  }
  setHardDrawingAngle(r) {
    this.state.hardDrawingAngle = r;
  }
  setHardAngle(r) {
    this.state.hardAngle = r;
    this.state.hardDrawingAngle = r;
  }
  setOrientation(r) {
    this.orientation = r;
    this.element.classList.remove("--left", "--right");
    this.element.classList.add(r === 1 ? "--right" : "--left");
  }
  getDrawingDensity() {
    return this.nowDrawingDensity;
  }
  getDensity() {
    return this.createdDensity;
  }
  getHardAngle() {
    return this.state.hardAngle;
  }
  getElement() {
    return this.element;
  }
  newTemporaryCopy() {
    if (this.nowDrawingDensity === "hard") return this;
    if (this.temporaryCopy === null && this.element.parentElement) {
      this.copiedElement = this.element.cloneNode(true);
      this.element.parentElement.appendChild(this.copiedElement);
      this.temporaryCopy = new HTMLPage(
        this.render,
        this.copiedElement,
        this.nowDrawingDensity
      );
    }
    return this.temporaryCopy || this;
  }
  getTemporaryCopy() {
    return this.temporaryCopy;
  }
  hideTemporaryCopy() {
    if (this.temporaryCopy !== null) {
      this.copiedElement?.remove();
      this.copiedElement = null;
      this.temporaryCopy = null;
    }
  }
  draw(r) {
    const o = r || this.nowDrawingDensity,
      u = this.render.convertToGlobal(this.state.position),
      c = this.render.getRect().pageWidth,
      m = this.render.getRect().height;
    this.element.classList.remove("--simple");
    const y = `
      display: block;
      z-index: ${this.element.style.zIndex};
      left: 0;
      top: 0;
      width: ${c}px;
      height: ${m}px;
    `;
    if (o === "hard" && this.render.getOrientation() !== "portrait") {
      this.drawHard(y);
    } else {
      this.drawSoft(u, y);
    }
  }
  drawHard(r = "") {
    const o = this.render.getRect().left + this.render.getRect().width / 2,
      u = this.state.hardDrawingAngle,
      c =
        r +
        `
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        clip-path: none;
        -webkit-clip-path: none;
      ` +
        (this.orientation === 0
          ? `transform-origin: ${this.render.getRect().pageWidth}px 0; transform: translate3d(0, 0, 0) rotateY(${u}deg);`
          : `transform-origin: 0 0; transform: translate3d(${o}px, 0, 0) rotateY(${u}deg);`);
    this.element.style.cssText = c;
  }
  drawSoft(r, o = "") {
    let u = "polygon( ";
    for (const m of this.state.area) {
      if (m !== null) {
        let y =
          this.render.getDirection() === 1
            ? {
                x: -m.x + this.state.position.x,
                y: m.y - this.state.position.y,
              }
            : {
                x: m.x - this.state.position.x,
                y: m.y - this.state.position.y,
              };
        y = Helper.GetRotatedPoint(y, { x: 0, y: 0 }, this.state.angle);
        u += `${y.x}px ${y.y}px, `;
      }
    }
    u = u.slice(0, -2) + ")";
    const c =
      o +
      `transform-origin: 0 0; clip-path: ${u}; -webkit-clip-path: ${u}; ` +
      (this.render.isSafari() && this.state.angle === 0
        ? `transform: translate(${r.x}px, ${r.y}px);`
        : `transform: translate3d(${r.x}px, ${r.y}px, 0) rotate(${this.state.angle}rad);`);
    this.element.style.cssText = c;
  }
  simpleDraw(r) {
    const o = this.render.getRect(),
      u = o.pageWidth,
      c = o.height,
      m = r === 1 ? o.left + o.pageWidth : o.left,
      y = o.top;
    this.element.classList.add("--simple");
    this.element.style.cssText = `
      position: absolute;
      display: block;
      height: ${c}px;
      left: ${m}px;
      top: ${y}px;
      width: ${u}px;
      z-index: ${this.render.getSettings().startZIndex + 1};
    `;
  }
}

class PageCollection {
  pages = [];
  currentPageIndex = 0;
  currentSpreadIndex = 0;
  landscapeSpread = [];
  portraitSpread = [];
  render;
  app;
  isShowCover;

  constructor(r, o, u) {
    this.render = o;
    this.app = r;
    this.isShowCover = r.getSettings().showCover;
    for (const c of u) {
      const m = new HTMLPage(
        o,
        c,
        c.dataset.density === "hard" ? "hard" : "soft"
      );
      this.pages.push(m);
    }
    this.createSpread();
  }
  destroy() {
    for (const r of this.pages) r.hideTemporaryCopy();
    this.pages = [];
  }
  createSpread() {
    this.landscapeSpread = [];
    this.portraitSpread = [];
    for (let o = 0; o < this.pages.length; o++) {
      this.portraitSpread.push([o]);
    }
    let r = 0;
    if (this.isShowCover && this.pages.length > 0) {
      this.pages[0].setDensity("hard");
      this.landscapeSpread.push([r]);
      r++;
    }
    for (let o = r; o < this.pages.length; o += 2) {
      if (o < this.pages.length - 1) {
        this.landscapeSpread.push([o, o + 1]);
      } else {
        this.landscapeSpread.push([o]);
        this.pages[o].setDensity("hard");
      }
    }
  }
  getSpread() {
    return this.render.getOrientation() === "landscape"
      ? this.landscapeSpread
      : this.portraitSpread;
  }
  getSpreadIndexByPage(r) {
    const o = this.getSpread();
    for (let u = 0; u < o.length; u++) {
      if (o[u][0] === r || o[u][1] === r) return u;
    }
    return null;
  }
  getPageCount() {
    return this.pages.length;
  }
  getPages() {
    return this.pages;
  }
  resetAllDensities() {
    for (const r of this.pages) r.resetDensity();
  }
  nextBy(r) {
    const o = this.pages.indexOf(r);
    return o >= 0 && o < this.pages.length - 1 ? this.pages[o + 1] : null;
  }
  prevBy(r) {
    const o = this.pages.indexOf(r);
    return o > 0 ? this.pages[o - 1] : null;
  }
  getFlippingPage(r) {
    const o = this.currentSpreadIndex;
    if (this.render.getOrientation() === "portrait") {
      return r === 0 ? this.pages[o].newTemporaryCopy() : this.pages[o - 1];
    }
    const u =
      r === 0 ? this.getSpread()[o + 1] : this.getSpread()[o - 1];
    return u.length === 1 || r === 0 ? this.pages[u[0]] : this.pages[u[1]];
  }
  getBottomPage(r) {
    const o = this.currentSpreadIndex;
    if (this.render.getOrientation() === "portrait") {
      return r === 0 ? this.pages[o + 1] : this.pages[o - 1];
    }
    const u =
      r === 0 ? this.getSpread()[o + 1] : this.getSpread()[o - 1];
    return u.length === 1
      ? this.pages[u[0]]
      : r === 0
        ? this.pages[u[1]]
        : this.pages[u[0]];
  }
  showNext() {
    if (this.currentSpreadIndex < this.getSpread().length - 1) {
      this.currentSpreadIndex++;
      this.showSpread();
    }
  }
  showPrev() {
    if (this.currentSpreadIndex > 0) {
      this.currentSpreadIndex--;
      this.showSpread();
    }
  }
  getCurrentPageIndex() {
    return this.currentPageIndex;
  }
  show(r = null) {
    if (r === null) r = this.currentPageIndex;
    if (r < 0 || r >= this.pages.length) return;
    const o = this.getSpreadIndexByPage(r);
    if (o !== null) {
      this.currentSpreadIndex = o;
      this.showSpread();
    }
  }
  getCurrentSpreadIndex() {
    return this.currentSpreadIndex;
  }
  setCurrentSpreadIndex(r) {
    if (r >= 0 && r < this.getSpread().length) {
      this.currentSpreadIndex = r;
    }
  }
  showSpread() {
    this.resetAllDensities();
    const r = this.getSpread();
    if (!r.length) return;
    const o = Math.max(0, Math.min(r.length - 1, this.currentSpreadIndex));
    this.currentSpreadIndex = o;
    const u = r[o];
    if (u) {
      if (u.length === 2) {
        this.render.setLeftPage(this.pages[u[0]]);
        this.render.setRightPage(this.pages[u[1]]);
      } else if (
        this.render.getOrientation() === "landscape" &&
        u[0] === this.pages.length - 1
      ) {
        this.render.setLeftPage(this.pages[u[0]]);
        this.render.setRightPage(null);
      } else {
        this.render.setLeftPage(null);
        this.render.setRightPage(this.pages[u[0]]);
      }
      this.currentPageIndex = u[0];
      this.app.updatePageIndex(this.currentPageIndex);
    }
  }
}

class FlipCalculation {
  direction;
  corner;
  topIntersectPoint = null;
  sideIntersectPoint = null;
  bottomIntersectPoint = null;
  pageWidth;
  pageHeight;
  position = { x: 0, y: 0 };
  angle = 0;
  rect;

  constructor(r, o, u, c) {
    this.direction = r;
    this.corner = o;
    this.pageWidth = Math.round(u);
    this.pageHeight = Math.round(c);
  }
  calc(r) {
    try {
      this.position = this.calcAngleAndPosition(r);
      this.calculateIntersectPoint(this.position);
      return true;
    } catch {
      return false;
    }
  }
  getFlippingClipArea() {
    const r = [];
    let o = false;
    r.push(this.rect.topLeft);
    r.push(this.topIntersectPoint);
    if (this.sideIntersectPoint === null) {
      o = true;
    } else {
      r.push(this.sideIntersectPoint);
      if (this.bottomIntersectPoint === null) o = false;
    }
    r.push(this.bottomIntersectPoint);
    if (o || this.corner === "bottom") r.push(this.rect.bottomLeft);
    return r;
  }
  getBottomClipArea() {
    const r = [];
    r.push(this.topIntersectPoint);
    if (this.corner === "top") {
      r.push({ x: this.pageWidth, y: 0 });
    } else {
      if (this.topIntersectPoint !== null) {
        r.push({ x: this.pageWidth, y: 0 });
      }
      r.push({ x: this.pageWidth, y: this.pageHeight });
    }
    if (this.sideIntersectPoint !== null) {
      if (
        Helper.GetDistanceBetweenTwoPoint(
          this.sideIntersectPoint,
          this.topIntersectPoint
        ) >= 10
      ) {
        r.push(this.sideIntersectPoint);
      }
    } else if (this.corner === "top") {
      r.push({ x: this.pageWidth, y: this.pageHeight });
    }
    r.push(this.bottomIntersectPoint);
    r.push(this.topIntersectPoint);
    return r;
  }
  getAngle() {
    return this.direction === 0 ? -this.angle : this.angle;
  }
  getRect() {
    return this.rect;
  }
  getPosition() {
    return this.position;
  }
  getActiveCorner() {
    return this.direction === 0 ? this.rect.topLeft : this.rect.topRight;
  }
  getDirection() {
    return this.direction;
  }
  getFlippingProgress() {
    return Math.abs(
      ((this.position.x - this.pageWidth) / (2 * this.pageWidth)) * 100
    );
  }
  getCorner() {
    return this.corner;
  }
  getBottomPagePosition() {
    return this.direction === 1
      ? { x: this.pageWidth, y: 0 }
      : { x: 0, y: 0 };
  }
  getShadowStartPoint() {
    return this.corner === "top"
      ? this.topIntersectPoint
      : this.sideIntersectPoint !== null
        ? this.sideIntersectPoint
        : this.topIntersectPoint;
  }
  getShadowAngle() {
    const r = this.getSegmentToShadowLine();
    if (!r[0] || !r[1]) return 0;
    const o = Helper.GetAngleBetweenTwoLine(r, [
      { x: 0, y: 0 },
      { x: this.pageWidth, y: 0 },
    ]);
    return this.direction === 0 ? o : Math.PI - o;
  }
  calcAngleAndPosition(r) {
    let o = r;
    this.updateAngleAndGeometry(o);
    o =
      this.corner === "top"
        ? this.checkPositionAtCenterLine(
            o,
            { x: 0, y: 0 },
            { x: 0, y: this.pageHeight }
          )
        : this.checkPositionAtCenterLine(
            o,
            { x: 0, y: this.pageHeight },
            { x: 0, y: 0 }
          );
    if (Math.abs(o.x - this.pageWidth) < 1 && Math.abs(o.y) < 1) {
      throw new Error("Point is too small");
    }
    return o;
  }
  updateAngleAndGeometry(r) {
    this.angle = this.calculateAngle(r);
    this.rect = this.getPageRect(r);
  }
  calculateAngle(r) {
    const o = this.pageWidth - r.x + 1,
      u = this.corner === "bottom" ? this.pageHeight - r.y : r.y;
    let c = 2 * Math.acos(o / Math.sqrt(u * u + o * o));
    if (u < 0) c = -c;
    const m = Math.PI - c;
    if (!isFinite(c) || (m >= 0 && m < 0.003)) {
      throw new Error("The G point is too small");
    }
    if (this.corner === "bottom") c = -c;
    return c;
  }
  getPageRect(r) {
    return this.corner === "top"
      ? this.getRectFromBasePoint(
          [
            { x: 0, y: 0 },
            { x: this.pageWidth, y: 0 },
            { x: 0, y: this.pageHeight },
            { x: this.pageWidth, y: this.pageHeight },
          ],
          r
        )
      : this.getRectFromBasePoint(
          [
            { x: 0, y: -this.pageHeight },
            { x: this.pageWidth, y: -this.pageHeight },
            { x: 0, y: 0 },
            { x: this.pageWidth, y: 0 },
          ],
          r
        );
  }
  getRectFromBasePoint(r, o) {
    return {
      topLeft: this.getRotatedPoint(r[0], o),
      topRight: this.getRotatedPoint(r[1], o),
      bottomLeft: this.getRotatedPoint(r[2], o),
      bottomRight: this.getRotatedPoint(r[3], o),
    };
  }
  getRotatedPoint(r, o) {
    return {
      x: r.x * Math.cos(this.angle) + r.y * Math.sin(this.angle) + o.x,
      y: r.y * Math.cos(this.angle) - r.x * Math.sin(this.angle) + o.y,
    };
  }
  calculateIntersectPoint(r) {
    const o = {
      left: -1,
      top: -1,
      width: this.pageWidth + 2,
      height: this.pageHeight + 2,
    };
    if (this.corner === "top") {
      this.topIntersectPoint = Helper.GetIntersectBetweenTwoSegment(
        o,
        [r, this.rect.topRight],
        [
          { x: 0, y: 0 },
          { x: this.pageWidth, y: 0 },
        ]
      );
      this.sideIntersectPoint = Helper.GetIntersectBetweenTwoSegment(
        o,
        [r, this.rect.bottomLeft],
        [
          { x: this.pageWidth, y: 0 },
          { x: this.pageWidth, y: this.pageHeight },
        ]
      );
      this.bottomIntersectPoint = Helper.GetIntersectBetweenTwoSegment(
        o,
        [this.rect.bottomLeft, this.rect.bottomRight],
        [
          { x: 0, y: this.pageHeight },
          { x: this.pageWidth, y: this.pageHeight },
        ]
      );
    } else {
      this.topIntersectPoint = Helper.GetIntersectBetweenTwoSegment(
        o,
        [this.rect.topLeft, this.rect.topRight],
        [
          { x: 0, y: 0 },
          { x: this.pageWidth, y: 0 },
        ]
      );
      this.sideIntersectPoint = Helper.GetIntersectBetweenTwoSegment(
        o,
        [r, this.rect.topLeft],
        [
          { x: this.pageWidth, y: 0 },
          { x: this.pageWidth, y: this.pageHeight },
        ]
      );
      this.bottomIntersectPoint = Helper.GetIntersectBetweenTwoSegment(
        o,
        [this.rect.bottomLeft, this.rect.bottomRight],
        [
          { x: 0, y: this.pageHeight },
          { x: this.pageWidth, y: this.pageHeight },
        ]
      );
    }
  }
  checkPositionAtCenterLine(r, o, u) {
    let c = r;
    const m = Helper.LimitPointToCircle(o, this.pageWidth, c);
    if (c !== m) {
      c = m;
      this.updateAngleAndGeometry(c);
    }
    const y = Math.sqrt(
      Math.pow(this.pageWidth, 2) + Math.pow(this.pageHeight, 2)
    );
    let j = this.rect.bottomRight,
      p = this.rect.topLeft;
    if (this.corner === "bottom") {
      j = this.rect.topRight;
      p = this.rect.bottomLeft;
    }
    if (j.x <= 0) {
      const x = Helper.LimitPointToCircle(u, y, p);
      if (x !== c) {
        c = x;
        this.updateAngleAndGeometry(c);
      }
    }
    return c;
  }
  getSegmentToShadowLine() {
    const r = this.getShadowStartPoint(),
      o =
        r !== this.sideIntersectPoint && this.sideIntersectPoint !== null
          ? this.sideIntersectPoint
          : this.bottomIntersectPoint;
    return [r, o];
  }
}

class FlipController {
  flippingPage = null;
  bottomPage = null;
  calc = null;
  state = "read";
  render;
  app;

  constructor(r, o) {
    this.render = r;
    this.app = o;
  }
  fold(r) {
    this.setState("user_fold");
    if (this.calc === null) this.start(r);
    this.do(this.render.convertToPage(r));
  }
  flip(r) {
    if (
      (this.app.getSettings().disableFlipByClick &&
        !this.isPointOnCorners(r)) ||
      (this.calc !== null && this.render.finishAnimation(), !this.start(r))
    ) {
      return;
    }
    const o = this.getBoundsRect();
    this.setState("flipping");
    const u = o.height / 10,
      c = this.calc.getCorner() === "bottom" ? o.height - u : u,
      m = this.calc.getCorner() === "bottom" ? o.height : 0;
    this.calc.calc({ x: o.pageWidth - u, y: c });
    this.animateFlippingTo(
      { x: o.pageWidth - u, y: c },
      { x: -o.pageWidth, y: m },
      true
    );
  }
  start(r) {
    this.reset();
    const o = this.render.convertToBook(r),
      u = this.getBoundsRect(),
      c = this.getDirectionByPoint(o),
      m = o.y >= u.height / 2 ? "bottom" : "top";
    if (!this.checkDirection(c)) return false;
    try {
      this.flippingPage = this.app.getPageCollection().getFlippingPage(c);
      this.bottomPage = this.app.getPageCollection().getBottomPage(c);
      if (this.render.getOrientation() === "landscape") {
        if (c === 1) {
          const y = this.app.getPageCollection().nextBy(this.flippingPage);
          if (y !== null && this.flippingPage.getDensity() !== y.getDensity()) {
            this.flippingPage.setDrawingDensity("hard");
            y.setDrawingDensity("hard");
          }
        } else {
          const y = this.app.getPageCollection().prevBy(this.flippingPage);
          if (y !== null && this.flippingPage.getDensity() !== y.getDensity()) {
            this.flippingPage.setDrawingDensity("hard");
            y.setDrawingDensity("hard");
          }
        }
      } else {
        this.flippingPage.setDrawingDensity("soft");
        if (this.bottomPage) this.bottomPage.setDrawingDensity("soft");
      }
      this.render.setDirection(c);
      this.calc = new FlipCalculation(c, m, u.pageWidth, u.height);
      return true;
    } catch {
      return false;
    }
  }
  do(r) {
    if (this.calc !== null && this.calc.calc(r)) {
      const o = this.calc.getFlippingProgress();
      this.bottomPage.setArea(this.calc.getBottomClipArea());
      this.bottomPage.setPosition(this.calc.getBottomPagePosition());
      this.bottomPage.setAngle(0);
      this.bottomPage.setHardAngle(0);
      this.flippingPage.setArea(this.calc.getFlippingClipArea());
      this.flippingPage.setPosition(this.calc.getActiveCorner());
      this.flippingPage.setAngle(this.calc.getAngle());
      if (this.calc.getDirection() === 0) {
        this.flippingPage.setHardAngle((90 * (200 - 2 * o)) / 100);
      } else {
        this.flippingPage.setHardAngle((-90 * (200 - 2 * o)) / 100);
      }
      this.render.setPageRect(this.calc.getRect());
      this.render.setBottomPage(this.bottomPage);
      this.render.setFlippingPage(this.flippingPage);
      const u = this.calc.getShadowStartPoint();
      if (u) {
        this.render.setShadowData(
          u,
          this.calc.getShadowAngle(),
          o,
          this.calc.getDirection()
        );
      }
    }
  }
  flipToPage(r, o = "top") {
    if (this.calc !== null || this.state !== "read") {
      this.render.finishAnimation();
    }
    const u = this.app.getPageCollection(),
      c = u.getCurrentSpreadIndex(),
      m = u.getSpreadIndexByPage(r);
    if (m === null || m === c) return;
    try {
      if (m > c) {
        u.setCurrentSpreadIndex(m - 1);
        u.showSpread();
        this.flipNext(o);
      } else if (m < c) {
        u.setCurrentSpreadIndex(m + 1);
        u.showSpread();
        this.flipPrev(o);
      }
    } catch {
      u.show(r);
    }
  }
  flipNext(r = "bottom") {
    const bounds = this.render.getRect();

    // UI.getMousePos() supplies points relative to the flipbook's inner block.
    // getRect() is calculated in that same block-local coordinate frame.
    // Do not route this synthetic point through convertToGlobal(): that helper
    // applies a page/direction transform and can place the point on the wrong
    // side after a backward turn. The measured right edge works for both the
    // two-page spread and the single-page portrait layout.
    this.flip({
      x: bounds.left + bounds.width - 15,
      y: bounds.top + (r === "top" ? 15 : bounds.height - 15),
    });
  }
  flipPrev(r = "top") {
    const o = this.render.getRect();
    this.flip({
      x: o.left + 15,
      y: o.top + (r === "top" ? 15 : o.height - 15),
    });
  }
  stopMove() {
    if (this.calc === null) return;
    const r = this.calc.getPosition(),
      o = this.getBoundsRect(),
      u = this.calc.getCorner() === "bottom" ? o.height : 0;
    if (r.x <= 0) {
      this.animateFlippingTo(r, { x: -o.pageWidth, y: u }, true);
    } else {
      this.animateFlippingTo(r, { x: o.pageWidth, y: u }, false);
    }
  }
  showCorner(r) {
    if (!this.checkState("read", "fold_corner")) return;
    const o = this.getBoundsRect(),
      u = o.pageWidth;
    if (this.isPointOnCorners(r)) {
      if (this.calc === null) {
        if (!this.start(r)) return;
        this.setState("fold_corner");
        this.calc.calc({ x: u - 1, y: 1 });
        const c = 50,
          m = this.calc.getCorner() === "bottom" ? o.height - 1 : 1,
          y = this.calc.getCorner() === "bottom" ? o.height - c : c;
        this.animateFlippingTo(
          { x: u - 1, y: m },
          { x: u - c, y },
          false,
          false
        );
      } else {
        this.do(this.render.convertToPage(r));
      }
    } else {
      this.setState("read");
      this.render.finishAnimation();
      this.stopMove();
    }
  }
  animateFlippingTo(r, o, u, c = true) {
    const m = Helper.GetCordsFromTwoPoint(r, o),
      y = m.map((p) => () => this.do(p)),
      j = this.getAnimationDuration(m.length);
    this.render.startAnimation(y, j, () => {
      if (this.calc) {
        if (u) {
          if (this.calc.getDirection() === 1) {
            this.app.turnToPrevPage();
          } else {
            this.app.turnToNextPage();
          }
        }
        if (c) {
          this.render.setBottomPage(null);
          this.render.setFlippingPage(null);
          this.render.clearShadow();
          this.setState("read");
          this.reset();
        }
      }
    });
  }
  getState() {
    return this.state;
  }
  setState(r) {
    if (this.state !== r) {
      this.app.updateState(r);
      this.state = r;
    }
  }
  getDirectionByPoint(r) {
    const o = this.getBoundsRect();
    if (this.render.getOrientation() === "portrait") {
      if (r.x - o.pageWidth <= o.width / 5) return 1;
    } else if (r.x < o.width / 2) {
      return 1;
    }
    return 0;
  }
  getAnimationDuration(r) {
    const o = this.app.getSettings().flippingTime;
    return r >= 400 ? o : Math.max(240, (r / 400) * o);
  }
  checkDirection(r) {
    const o = this.app.getPageCollection();
    return r === 0
      ? o.getCurrentSpreadIndex() < o.getSpread().length - 1
      : o.getCurrentSpreadIndex() > 0;
  }
  reset() {
    this.calc = null;
    this.flippingPage = null;
    this.bottomPage = null;
    this.app.getPageCollection()?.resetAllDensities();
  }
  getBoundsRect() {
    return this.render.getRect();
  }
  checkState(...r) {
    return r.includes(this.state);
  }
  isPointOnCorners(r) {
    const o = this.getBoundsRect(),
      u = o.pageWidth,
      c = Math.sqrt(Math.pow(u, 2) + Math.pow(o.height, 2)) / 5,
      m = this.render.convertToBook(r);
    return (
      m.x > 0 &&
      m.y > 0 &&
      m.x < o.width &&
      m.y < o.height &&
      (m.x < c || m.x > o.width - c) &&
      (m.y < c || m.y > o.height - c)
    );
  }
}

class HTMLRender {
  leftPage = null;
  rightPage = null;
  flippingPage = null;
  bottomPage = null;
  direction = null;
  orientation = null;
  shadow = null;
  animation = null;
  pageRect = null;
  boundsRect = null;
  timer = 0;
  safari = false;
  setting;
  app;
  element;
  outerShadow;
  innerShadow;
  hardShadow;
  hardInnerShadow;
  rafId = 0;
  destroyed = false;

  constructor(r, o, u) {
    this.setting = o;
    this.app = r;
    this.element = u;
    const c = /Version\/[\d.]*.*Safari\//;
    this.safari = c.exec(window.navigator.userAgent) !== null;
    this.createShadows();
  }
  createShadows() {
    this.element.insertAdjacentHTML(
      "beforeend",
      `<div class="stf__outerShadow"></div>
       <div class="stf__innerShadow"></div>
       <div class="stf__hardShadow"></div>
       <div class="stf__hardInnerShadow"></div>`
    );
    this.outerShadow = this.element.querySelector(".stf__outerShadow");
    this.innerShadow = this.element.querySelector(".stf__innerShadow");
    this.hardShadow = this.element.querySelector(".stf__hardShadow");
    this.hardInnerShadow = this.element.querySelector(".stf__hardInnerShadow");
  }
  clearShadow() {
    this.shadow = null;
    if (this.outerShadow) this.outerShadow.style.cssText = "display: none";
    if (this.innerShadow) this.innerShadow.style.cssText = "display: none";
    if (this.hardShadow) this.hardShadow.style.cssText = "display: none";
    if (this.hardInnerShadow)
      this.hardInnerShadow.style.cssText = "display: none";
  }
  render(r) {
    if (!this.destroyed) {
      if (this.animation !== null) {
        if (this.animation.startedAt === 0) this.animation.startedAt = r;
        const o = Math.round(
          (r - this.animation.startedAt) / this.animation.durationFrame
        );
        if (o < this.animation.frames.length) {
          this.animation.frames[Math.max(0, o)]();
        } else {
          const u = this.animation.onAnimateEnd;
          this.animation = null;
          u();
        }
      }
      this.timer = r;
      this.drawFrame();
    }
  }
  start() {
    this.update();
    const r = (o) => {
      if (!this.destroyed) {
        this.render(o);
        this.rafId = requestAnimationFrame(r);
      }
    };
    this.rafId = requestAnimationFrame(r);
  }
  stop() {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
  startAnimation(r, o, u) {
    this.finishAnimation();
    this.animation = {
      frames: r,
      duration: o,
      durationFrame: o / Math.max(1, r.length),
      onAnimateEnd: u,
      startedAt: this.timer || performance.now(),
    };
  }
  finishAnimation() {
    if (this.animation !== null) {
      this.animation.frames[this.animation.frames.length - 1]?.();
      const r = this.animation.onAnimateEnd;
      this.animation = null;
      r?.();
    }
  }
  update() {
    this.boundsRect = null;
    const r = this.calculateBoundsRect();
    if (this.orientation !== r) {
      this.orientation = r;
      this.app.updateOrientation(r);
    }
    if (this.rightPage !== null) this.rightPage.setOrientation(1);
    if (this.leftPage !== null) this.leftPage.setOrientation(0);
  }
  calculateBoundsRect() {
    let r = "landscape";
    const o = this.getBlockWidth(),
      u = o / 2,
      c = this.getBlockHeight() / 2;
    let m = this.setting.width,
      y = this.setting.height,
      j = u - m;
    if (o < 2 * m && this.app.getSettings().usePortrait) {
      r = "portrait";
      j = u - m / 2 - m;
    }
    this.boundsRect = {
      left: j,
      top: c - y / 2,
      width: 2 * m,
      height: y,
      pageWidth: m,
    };
    return r;
  }
  setShadowData(r, o, u, c) {
    if (!this.app.getSettings().drawShadow) return;
    const m = 100 * this.getSettings().maxShadowOpacity;
    this.shadow = {
      pos: r,
      angle: o,
      width: (((3 * this.getRect().pageWidth) / 4) * u) / 100,
      opacity: (((100 - u) * m) / 100) / 100,
      direction: c,
      progress: 2 * u,
    };
  }
  getBlockWidth() {
    return (
      this.app.getUI().getDistElement().offsetWidth || this.setting.width
    );
  }
  getBlockHeight() {
    return (
      this.app.getUI().getDistElement().offsetHeight || this.setting.height
    );
  }
  getDirection() {
    return this.direction;
  }
  getRect() {
    if (this.boundsRect === null) this.calculateBoundsRect();
    return this.boundsRect;
  }
  getSettings() {
    return this.app.getSettings();
  }
  getOrientation() {
    return this.orientation;
  }
  setPageRect(r) {
    this.pageRect = r;
  }
  setDirection(r) {
    this.direction = r;
  }
  setRightPage(r) {
    if (r !== null) r.setOrientation(1);
    this.rightPage = r;
  }
  setLeftPage(r) {
    if (r !== null) r.setOrientation(0);
    this.leftPage = r;
  }
  setBottomPage(r) {
    if (r !== null) r.setOrientation(this.direction === 1 ? 0 : 1);
    this.bottomPage = r;
  }
  setFlippingPage(r) {
    if (r !== null) {
      r.setOrientation(
        this.direction === 0 && this.orientation !== "portrait" ? 0 : 1
      );
    }
    this.flippingPage = r;
  }
  convertToBook(r) {
    const o = this.getRect();
    return { x: r.x - o.left, y: r.y - o.top };
  }
  isSafari() {
    return this.safari;
  }
  convertToPage(r, o) {
    const u = o ?? this.direction,
      c = this.getRect();
    return {
      x: u === 0 ? r.x - c.left - c.width / 2 : c.width / 2 - r.x + c.left,
      y: r.y - c.top,
    };
  }
  convertToGlobal(r, o) {
    if (r == null) return null;
    const u = o ?? this.direction,
      c = this.getRect();
    return {
      x: u === 0 ? r.x + c.left + c.width / 2 : c.width / 2 - r.x + c.left,
      y: r.y + c.top,
    };
  }
  drawHardInnerShadow() {
    if (!this.shadow) return;
    const r = this.getRect(),
      o =
        this.shadow.progress > 100
          ? 200 - this.shadow.progress
          : this.shadow.progress;
    let u = ((100 - o) * (2.5 * r.pageWidth)) / 100 + 20;
    if (u > r.pageWidth) u = r.pageWidth;
    let c = `
      display: block;
      z-index: ${this.getSettings().startZIndex + 5};
      width: ${u}px;
      height: ${r.height}px;
      background: linear-gradient(to right, rgba(0, 0, 0, ${(this.shadow.opacity * o) / 100}) 5%, rgba(0, 0, 0, 0) 100%);
      left: ${r.left + r.width / 2}px;
      transform-origin: 0 0;
    `;
    c +=
      (this.getDirection() === 0 && this.shadow.progress > 100) ||
      (this.getDirection() === 1 && this.shadow.progress <= 100)
        ? "transform: translate3d(0, 0, 0);"
        : "transform: translate3d(0, 0, 0) rotateY(180deg);";
    this.hardInnerShadow.style.cssText = c;
  }
  drawHardOuterShadow() {
    if (!this.shadow) return;
    const r = this.getRect();
    let u =
      ((100 -
        (this.shadow.progress > 100
          ? 200 - this.shadow.progress
          : this.shadow.progress)) *
        (2.5 * r.pageWidth)) /
        100 +
      20;
    if (u > r.pageWidth) u = r.pageWidth;
    let c = `
      display: block;
      z-index: ${this.getSettings().startZIndex + 4};
      width: ${u}px;
      height: ${r.height}px;
      background: linear-gradient(to left, rgba(0, 0, 0, ${this.shadow.opacity}) 5%, rgba(0, 0, 0, 0) 100%);
      left: ${r.left + r.width / 2}px;
      transform-origin: 0 0;
    `;
    c +=
      (this.getDirection() === 0 && this.shadow.progress > 100) ||
      (this.getDirection() === 1 && this.shadow.progress <= 100)
        ? "transform: translate3d(0, 0, 0) rotateY(180deg);"
        : "transform: translate3d(0, 0, 0);";
    this.hardShadow.style.cssText = c;
  }
  drawInnerShadow() {
    if (!this.shadow || !this.pageRect) return;
    const r = this.getRect(),
      o = (3 * this.shadow.width) / 4,
      u = this.getDirection() === 0 ? o : 0,
      c = this.getDirection() === 0 ? "to left" : "to right",
      m = this.convertToGlobal(this.shadow.pos),
      y = this.shadow.angle + (3 * Math.PI) / 2,
      j = [
        this.pageRect.topLeft,
        this.pageRect.topRight,
        this.pageRect.bottomRight,
        this.pageRect.bottomLeft,
      ];
    let p = "polygon( ";
    for (const x of j) {
      let A =
        this.getDirection() === 1
          ? { x: -x.x + this.shadow.pos.x, y: x.y - this.shadow.pos.y }
          : { x: x.x - this.shadow.pos.x, y: x.y - this.shadow.pos.y };
      A = Helper.GetRotatedPoint(A, { x: u, y: 100 }, y);
      p += `${A.x}px ${A.y}px, `;
    }
    p = p.slice(0, -2) + ")";
    this.innerShadow.style.cssText = `
      display: block;
      z-index: ${this.getSettings().startZIndex + 10};
      width: ${o}px;
      height: ${2 * r.height}px;
      background: linear-gradient(${c},
        rgba(0, 0, 0, ${this.shadow.opacity}) 5%,
        rgba(0, 0, 0, 0.05) 15%,
        rgba(0, 0, 0, ${this.shadow.opacity}) 35%,
        rgba(0, 0, 0, 0) 100%);
      transform-origin: ${u}px 100px;
      transform: translate3d(${m.x - u}px, ${m.y - 100}px, 0) rotate(${y}rad);
      clip-path: ${p};
      -webkit-clip-path: ${p};
    `;
  }
  drawOuterShadow() {
    if (!this.shadow) return;
    const r = this.getRect(),
      o = this.convertToGlobal(this.shadow.pos),
      u = this.shadow.angle + (3 * Math.PI) / 2,
      c = this.getDirection() === 1 ? this.shadow.width : 0,
      m = this.getDirection() === 0 ? "to right" : "to left",
      y = [
        { x: 0, y: 0 },
        { x: r.pageWidth, y: 0 },
        { x: r.pageWidth, y: r.height },
        { x: 0, y: r.height },
      ];
    let j = "polygon( ";
    for (const p of y) {
      let x =
        this.getDirection() === 1
          ? { x: -p.x + this.shadow.pos.x, y: p.y - this.shadow.pos.y }
          : { x: p.x - this.shadow.pos.x, y: p.y - this.shadow.pos.y };
      x = Helper.GetRotatedPoint(x, { x: c, y: 100 }, u);
      j += `${x.x}px ${x.y}px, `;
    }
    j = j.slice(0, -2) + ")";
    this.outerShadow.style.cssText = `
      display: block;
      z-index: ${this.getSettings().startZIndex + 10};
      width: ${this.shadow.width}px;
      height: ${2 * r.height}px;
      background: linear-gradient(${m}, rgba(0, 0, 0, ${this.shadow.opacity}), rgba(0, 0, 0, 0));
      transform-origin: ${c}px 100px;
      transform: translate3d(${o.x - c}px, ${o.y - 100}px, 0) rotate(${u}rad);
      clip-path: ${j};
      -webkit-clip-path: ${j};
    `;
  }
  drawLeftPage() {
    if (this.orientation === "portrait" || this.leftPage === null) return;
    if (
      this.direction === 1 &&
      this.flippingPage !== null &&
      this.flippingPage.getDrawingDensity() === "hard"
    ) {
      this.leftPage.getElement().style.zIndex = String(
        this.getSettings().startZIndex + 5
      );
      this.leftPage.setHardDrawingAngle(180 + this.flippingPage.getHardAngle());
      this.leftPage.draw(this.flippingPage.getDrawingDensity());
    } else {
      this.leftPage.simpleDraw(0);
    }
  }
  drawRightPage() {
    if (this.rightPage === null) return;
    if (
      this.orientation !== "portrait" &&
      this.direction === 0 &&
      this.flippingPage !== null &&
      this.flippingPage.getDrawingDensity() === "hard"
    ) {
      this.rightPage.getElement().style.zIndex = String(
        this.getSettings().startZIndex + 5
      );
      this.rightPage.setHardDrawingAngle(
        180 + this.flippingPage.getHardAngle()
      );
      this.rightPage.draw(this.flippingPage.getDrawingDensity());
    } else {
      this.rightPage.simpleDraw(1);
    }
  }
  drawBottomPage() {
    if (this.bottomPage === null) return;
    const r =
      this.flippingPage != null ? this.flippingPage.getDrawingDensity() : null;
    if (!(this.orientation === "portrait" && this.direction === 1)) {
      this.bottomPage.getElement().style.zIndex = String(
        this.getSettings().startZIndex + 3
      );
      this.bottomPage.draw(r);
    }
  }
  drawFrame() {
    this.clear();
    this.drawLeftPage();
    this.drawRightPage();
    this.drawBottomPage();
    if (this.flippingPage != null) {
      this.flippingPage.getElement().style.zIndex = String(
        this.getSettings().startZIndex + 5
      );
      this.flippingPage.draw();
    }
    if (this.shadow != null && this.flippingPage !== null) {
      if (
        this.flippingPage.getDrawingDensity() === "soft" ||
        this.orientation === "portrait"
      ) {
        this.drawOuterShadow();
        this.drawInnerShadow();
      } else {
        this.drawHardOuterShadow();
        this.drawHardInnerShadow();
      }
    }
  }
  clear() {
    const r = this.app.getPageCollection()?.getPages() || [];
    for (const o of r) {
      if (
        o !== this.leftPage &&
        o !== this.rightPage &&
        o !== this.flippingPage &&
        o !== this.bottomPage
      ) {
        o.getElement().style.cssText = "display: none";
      }
      if (o.getTemporaryCopy() !== this.flippingPage) {
        o.hideTemporaryCopy();
      }
    }
  }
}

class UI {
  parentElement;
  app;
  wrapper;
  distElement;
  items;
  touchPoint = null;
  // Allow ordinary mobile swipes to finish before the long-press drag path starts.
  swipeTimeout = 500;
  swipeDistance;
  touchStartTimer = null;

  onResize = () => {
    this.app.update();
  };
  onMouseDown = (r) => {
    if (this.checkTarget(r.target)) {
      const o = this.getMousePos(r.clientX, r.clientY);
      this.app.startUserTouch(o);
      r.preventDefault();
    }
  };
  onTouchStart = (r) => {
    if (this.checkTarget(r.target) && r.changedTouches.length > 0) {
      const o = r.changedTouches[0],
        u = this.getMousePos(o.clientX, o.clientY);
      this.touchPoint = { point: u, time: Date.now() };
      clearTimeout(this.touchStartTimer);
      this.touchStartTimer = setTimeout(() => {
        if (this.touchPoint !== null) this.app.startUserTouch(u);
      }, this.swipeTimeout);
      if (!this.app.getSettings().mobileScrollSupport) r.preventDefault();
    }
  };
  onMouseUp = (r) => {
    const o = this.getMousePos(r.clientX, r.clientY);
    this.app.userStop(o);
  };
  onMouseMove = (r) => {
    const o = this.getMousePos(r.clientX, r.clientY);
    this.app.userMove(o, false);
  };
  onTouchMove = (r) => {
    if (r.changedTouches.length > 0) {
      const o = r.changedTouches[0],
        u = this.getMousePos(o.clientX, o.clientY);
      if (this.app.getSettings().mobileScrollSupport) {
        if (
          this.touchPoint !== null &&
          (Math.abs(this.touchPoint.point.x - u.x) > 10 ||
            this.app.getState() !== "read") &&
          r.cancelable
        ) {
          this.app.userMove(u, true);
        }
        if (this.app.getState() !== "read" && r.cancelable) {
          r.preventDefault();
        }
      } else {
        this.app.userMove(u, true);
      }
    }
  };
  onTouchEnd = (r) => {
    if (r.changedTouches.length > 0) {
      const o = r.changedTouches[0],
        u = this.getMousePos(o.clientX, o.clientY);
      let c = false;
      if (this.touchPoint !== null) {
        const m = u.x - this.touchPoint.point.x,
          y = Math.abs(u.y - this.touchPoint.point.y);
        const elapsed = Date.now() - this.touchPoint.time;
        const moved = Math.hypot(m, y);
        if (
          !this.app.isUserTouch &&
          this.app.getState() === "read" &&
          Math.abs(m) > this.swipeDistance &&
          y < 2 * this.swipeDistance &&
          elapsed < this.swipeTimeout
        ) {
          // Swipe gesture: flip in the swiped direction.
          const bookRect = this.app.getRender().getRect();
          const j =
            this.touchPoint.point.y < bookRect.top + bookRect.height / 2
              ? "top"
              : "bottom";
          if (m > 0) {
            this.app.flipPrev(j);
          } else {
            this.app.flipNext(j);
          }
          c = true;
        } else if (
          !this.app.isUserTouch &&
          this.app.getState() === "read" &&
          elapsed < this.swipeTimeout &&
          moved < 10
        ) {
          // Short stationary tap on the page surface: trigger the same
          // corner-based flip animation that a mouse click uses. The previous
          // implementation called `this.app.flip(u)` which routes to
          // flipToPage() expecting a page NUMBER — but `u` is a {x,y} point,
          // so flipToPage() always returned early and the tap silently did
          // nothing. Because the 500ms startUserTouch timer hadn't fired yet
          // for a quick tap, userStop() also wouldn't run the flip. Taps now
          // go through flipByPoint() so every spread turns, not just covers.
          this.app.flipByPoint(u);
          c = true;
        }
        this.touchPoint = null;
      }
      clearTimeout(this.touchStartTimer);
      this.touchStartTimer = null;
      this.app.userStop(u, c);
    }
  };

  constructor(r, o, u, c) {
    this.parentElement = r;
    this.app = o;
    this.swipeDistance = u.swipeDistance;
    r.classList.add("stf__parent");
    r.insertAdjacentHTML(
      "afterbegin",
      '<div class="stf__wrapper"><div class="stf__block"></div></div>'
    );
    this.wrapper = r.querySelector(".stf__wrapper");
    this.distElement = r.querySelector(".stf__block");
    this.items = c;
    for (const y of c) this.distElement.appendChild(y);
    const m = u.usePortrait ? 1 : 2;
    r.style.minWidth = `${u.width * m}px`;
    r.style.minHeight = `${u.height}px`;
    r.style.display = "block";
    this.setHandlers();
  }
  destroy() {
    this.removeHandlers();
    clearTimeout(this.touchStartTimer);
    this.touchStartTimer = null;
    this.distElement?.remove();
    this.wrapper?.remove();
  }
  getDistElement() {
    return this.distElement;
  }
  setOrientationStyle(r) {
    this.wrapper.classList.remove("--portrait", "--landscape");
    this.wrapper.classList.add(r === "portrait" ? "--portrait" : "--landscape");
  }
  removeHandlers() {
    window.removeEventListener("resize", this.onResize);
    this.distElement?.removeEventListener("mousedown", this.onMouseDown);
    this.distElement?.removeEventListener("touchstart", this.onTouchStart);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("touchmove", this.onTouchMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("touchend", this.onTouchEnd);
  }
  setHandlers() {
    window.addEventListener("resize", this.onResize, false);
    if (this.app.getSettings().useMouseEvents) {
      this.distElement.addEventListener("mousedown", this.onMouseDown);
      this.distElement.addEventListener("touchstart", this.onTouchStart, {
        passive: true,
      });
      window.addEventListener("mousemove", this.onMouseMove);
      window.addEventListener("touchmove", this.onTouchMove, {
        passive: !this.app.getSettings().mobileScrollSupport,
      });
      window.addEventListener("mouseup", this.onMouseUp);
      window.addEventListener("touchend", this.onTouchEnd);
    }
  }
  getMousePos(r, o) {
    const u = this.distElement.getBoundingClientRect();
    return { x: r - u.left, y: o - u.top };
  }
  checkTarget(r) {
    return !r || !this.app.getSettings().clickEventForward
      ? true
      : !r.closest("a, button");
  }
}

export class PageFlip {
  events = new Map();
  isUserTouch = false;
  isUserMove = false;
  mousePosition = { x: 0, y: 0 };
  setting;
  block;
  ui;
  render;
  flipController;
  pages;

  constructor(r, o) {
    this.block = r;
    this.setting = {
      startPage: 0,
      size: "fixed",
      width: 600,
      height: 800,
      minWidth: 100,
      maxWidth: 2000,
      minHeight: 100,
      maxHeight: 2000,
      drawShadow: true,
      flippingTime: 900,
      usePortrait: true,
      startZIndex: 0,
      autoSize: false,
      maxShadowOpacity: 0.6,
      showCover: true,
      mobileScrollSupport: true,
      swipeDistance: 24,
      clickEventForward: true,
      useMouseEvents: true,
      showPageCorners: true,
      disableFlipByClick: false,
      ...o,
    };
  }
  on(r, o) {
    if (this.events.has(r)) {
      this.events.get(r).push(o);
    } else {
      this.events.set(r, [o]);
    }
    return this;
  }
  trigger(r, o, u = null) {
    const c = this.events.get(r);
    if (c) {
      for (const m of c) m({ data: u, object: o });
    }
  }
  loadFromHTML(r) {
    this.ui = new UI(this.block, this, this.setting, r);
    this.render = new HTMLRender(this, this.setting, this.ui.getDistElement());
    this.flipController = new FlipController(this.render, this);
    this.pages = new PageCollection(this, this.render, r);
    this.render.start();
    this.pages.show(this.setting.startPage);
  }
  destroy() {
    this.render?.stop();
    this.pages?.destroy();
    this.ui?.destroy();
    this.block?.remove();
  }
  update() {
    this.render.update();
    this.pages.show();
  }
  turnToPrevPage() {
    this.pages.showPrev();
  }
  turnToNextPage() {
    this.pages.showNext();
  }
  turnToPage(r) {
    this.pages.show(r);
  }
  flipNext(r = "top") {
    this.flipController.flipNext(r);
  }
  flipPrev(r = "top") {
    this.flipController.flipPrev(r);
  }
  flip(r, o = "top") {
    this.flipController.flipToPage(r, o);
  }
  // Flip the page at the given touch/click point (in distElement-local coords).
  // Used by touch-tap handling so a tap on any spread — not just the covers —
  // triggers the same corner-based flip animation as a mouse click.
  flipByPoint(r) {
    this.flipController.flip(r);
  }
  updateState(r) {
    this.trigger("changeState", this, r);
  }
  updatePageIndex(r) {
    this.trigger("flip", this, r);
  }
  updateOrientation(r) {
    this.ui.setOrientationStyle(r);
    this.update();
    this.trigger("changeOrientation", this, r);
  }
  getPageCount() {
    return this.pages.getPageCount();
  }
  getCurrentPageIndex() {
    return this.pages.getCurrentPageIndex();
  }
  getRender() {
    return this.render;
  }
  getSettings() {
    return this.setting;
  }
  getUI() {
    return this.ui;
  }
  getState() {
    return this.flipController.getState();
  }
  getPageCollection() {
    return this.pages;
  }
  startUserTouch(r) {
    this.mousePosition = r;
    this.isUserTouch = true;
    this.isUserMove = false;
  }
  userMove(r, o) {
    if (!this.isUserTouch && !o && this.setting.showPageCorners) {
      this.flipController.showCorner(r);
    } else if (
      this.isUserTouch &&
      Helper.GetDistanceBetweenTwoPoint(this.mousePosition, r) > 5
    ) {
      this.isUserMove = true;
      this.flipController.fold(r);
    }
  }
  userStop(r, o = false) {
    if (this.isUserTouch) {
      this.isUserTouch = false;
      if (!o) {
        if (this.isUserMove) {
          this.flipController.stopMove();
        } else {
          this.flipController.flip(r);
        }
      }
    }
  }
}
