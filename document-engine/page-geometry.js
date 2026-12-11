(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.FinanPageGeometry = api;
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  function letterPageGeometry(margins = {}) {
    const inch = (side, fallback) => Number.isFinite(margins[side]) ? margins[side] / 25.4 : fallback;
    const top = inch("top", .5), bottom = inch("bottom", .5), left = inch("left", .62), right = inch("right", .62);
    return Object.freeze({
      pageWidthIn: 8.5,
      pageHeightIn: 11,
      marginTopIn: top,
      marginBottomIn: bottom,
      marginLeftIn: left,
      marginRightIn: right,
      contentWidthIn: 8.5 - left - right,
      contentHeightIn: 11 - top - bottom - .1,
      signatureSafetyPx: 8
    });
  }
  return { letterPageGeometry };
});
