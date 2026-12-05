import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as RemovalPolicy from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";

const ACCOUNT_ID = "3fe79ca9bd3dfd5397249c39ec674a25";
const AFL_STATS_D1_ID = "fe1c1a89-805f-481d-9ba0-b9f8dee04a36";

export default Alchemy.Stack(
  "tipper",
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state({ accountId: ACCOUNT_ID }),
  },
  Effect.gen(function* () {
    const aflStatsDb = Cloudflare.D1.Database.lookup({
      databaseId: AFL_STATS_D1_ID,
    });

    const worker = yield* Cloudflare.Worker("tipper", {
      name: "tipper",
      main: "./dist-worker/worker.js",
      compatibility: {
        date: "2026-07-01",
        flags: ["no_nodejs_compat"],
      },
      crons: ["*/5 * * * *"],
      workersDev: {
        enabled: true,
        previewsEnabled: false,
      },
      observability: {
        enabled: true,
        headSamplingRate: 1,
        logs: {
          enabled: true,
          invocationLogs: true,
          persist: true,
          headSamplingRate: 1,
        },
        traces: {
          enabled: false,
          persist: true,
          headSamplingRate: 1,
        },
      },
      env: {
        DB: aflStatsDb,
      },
    }).pipe(RemovalPolicy.protect());

    yield* worker.bind`ADMIN_TOKEN`({
      bindings: [{ type: "inherit", name: "ADMIN_TOKEN" }],
    });

    return {
      workerUrl: worker.url,
    };
  }),
);
