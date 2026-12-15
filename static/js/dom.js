export function h(tag, attrs, ...children) {
  if (typeof tag === "function") return tag(attrs || {});
  const node = document.createElement(tag);
  for (const child of children.flat()) {
    if (child != null && child !== false) node.append(child);
  }
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key === "key" || value == null || value === false) continue;
    if (key.startsWith("on")) {
      const event = key === "onChange" && tag === "input" ? "input" : key.slice(2).toLowerCase();
      node.addEventListener(event, value);
    } else if (["value", "checked", "disabled", "className"].includes(key)) {
      node[key] = value;
    } else {
      node.setAttribute(key, value);
    }
  }
  return node;
}
