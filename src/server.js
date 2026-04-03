const http = require("node:http");
const { handleRequest } = require("./router");
const { ensureDataFile } = require("./store");

const PORT = Number(process.env.PORT) || 3000;

ensureDataFile();

const server = http.createServer(async (req, res) => {
  await handleRequest(req, res);
});

server.listen(PORT, () => {
  console.log(`Finance backend is running on http://localhost:${PORT}`);
});
