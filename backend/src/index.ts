import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./utils/prisma";

const app = createApp();

async function main() {
  await prisma.$connect();
  app.listen(env.port, () => {
    console.log(`EduBlog API http://localhost:${env.port} ünvanında işləyir`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
