let appPromise;

async function getApp() {
  if (!appPromise) {
    appPromise = import("../Backend/server.js").then((mod) => mod.default);
  }
  return appPromise;
}

module.exports = async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
};