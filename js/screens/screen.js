export function createScreen({ mount, unmount, update } = {}) {
  return {
    mount: mount || (() => {}),
    unmount: unmount || (() => {}),
    update: update || (() => {})
  };
}
