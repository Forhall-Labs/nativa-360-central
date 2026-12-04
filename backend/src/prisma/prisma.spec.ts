import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

/**
 * El runtime de Supabase se simula: se revisa con qué opciones lo llama
 * createDb y qué rol pide PrismaService. Cada rol devuelve un marcador.
 */
const client = {
  asAnon: jest.fn(() => "db-anon"),
  asServiceRole: jest.fn(() => "db-service-role"),
  asUser: jest.fn((jwt: string) => Promise.resolve(`db-user:${jwt}`)),
  close: jest.fn(() => Promise.resolve()),
};
const supabaseMock = jest.fn<(options: Record<string, unknown>) => Promise<typeof client>>(() =>
  Promise.resolve(client),
);
jest.unstable_mockModule("@prisma/orm-extension-supabase/runtime", () => ({
  supabase: supabaseMock,
}));

let createDb: typeof import("./db.js").createDb;
let PrismaService: typeof import("./prisma.service.js").PrismaService;
const original = { ...process.env };

beforeAll(async () => {
  ({ createDb } = await import("./db.js"));
  ({ PrismaService } = await import("./prisma.service.js"));
});

afterEach(() => {
  process.env = { ...original };
  jest.clearAllMocks();
});

function configure(jwksUrl: string | undefined): void {
  process.env.DATABASE_URL = "postgresql://postgres.ref:clave@pooler.example:5432/postgres";
  process.env.SUPABASE_URL = "https://ref.supabase.example";
  if (jwksUrl === undefined) delete process.env.SUPABASE_JWKS_URL;
  else process.env.SUPABASE_JWKS_URL = jwksUrl;
}

const DERIVED_JWKS = "https://ref.supabase.example/auth/v1/.well-known/jwks.json";

describe("createDb", () => {
  it("deriva el JWKS de SUPABASE_URL cuando la variable viene vacía, como en .env.example", async () => {
    configure("");

    await createDb();

    expect(supabaseMock).toHaveBeenCalledWith(expect.objectContaining({ jwksUrl: DERIVED_JWKS }));
  });

  it("deriva el JWKS cuando la variable no existe", async () => {
    configure(undefined);

    await createDb();

    expect(supabaseMock).toHaveBeenCalledWith(expect.objectContaining({ jwksUrl: DERIVED_JWKS }));
  });

  it("usa el JWKS configurado cuando viene uno", async () => {
    configure(" https://jwks.example/keys.json ");

    await createDb();

    expect(supabaseMock).toHaveBeenCalledWith(
      expect.objectContaining({ jwksUrl: "https://jwks.example/keys.json" }),
    );
  });

  it("falla con un mensaje claro si falta DATABASE_URL", () => {
    configure(undefined);
    delete process.env.DATABASE_URL;

    expect(() => createDb()).toThrow("falta DATABASE_URL");
  });
});

describe("PrismaService", () => {
  beforeEach(() => {
    configure(undefined);
  });

  it("forAnon usa el rol público de Supabase y arma el cliente una sola vez", async () => {
    const service = new PrismaService();

    await expect(service.forAnon()).resolves.toBe("db-anon");
    await expect(service.forServiceRole()).resolves.toBe("db-service-role");
    await expect(service.forUser("token")).resolves.toBe("db-user:token");

    expect(client.asAnon).toHaveBeenCalledTimes(1);
    expect(supabaseMock).toHaveBeenCalledTimes(1);
  });

  it("cierra la conexión al apagar la app", async () => {
    const service = new PrismaService();
    await service.forAnon();

    await service.onModuleDestroy();

    expect(client.close).toHaveBeenCalled();
  });
});
