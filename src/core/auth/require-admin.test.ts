import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15a · AC-23 / D-13 (specs/001-lebauto.md): solo un administrador puede escribir desde el dashboard; la
// comprobación se hace en el servidor con getUser() + is_admin().
const getUser = vi.fn();
const rpc = vi.fn();

vi.mock("./get-user", () => ({ getUser: () => getUser() }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ rpc }) }));

const { requireAdmin } = await import("./require-admin");

const user = { id: "u1" };

describe("requireAdmin (AC-23, D-13)", () => {
  beforeEach(() => {
    getUser.mockReset();
    rpc.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("sin sesión devuelve unauthenticated y no consulta is_admin()", async () => {
    getUser.mockResolvedValue(null);
    expect(await requireAdmin()).toEqual({ ok: false, reason: "unauthenticated" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("usuario que no es admin devuelve forbidden", async () => {
    getUser.mockResolvedValue(user);
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await requireAdmin()).toEqual({ ok: false, reason: "forbidden" });
    expect(rpc).toHaveBeenCalledWith("is_admin");
  });

  it("si la RPC falla deniega (fail closed)", async () => {
    getUser.mockResolvedValue(user);
    rpc.mockResolvedValue({ data: null, error: { code: "42501", message: "permission denied" } });
    expect(await requireAdmin()).toEqual({ ok: false, reason: "forbidden" });
  });

  it("admin devuelve el usuario", async () => {
    getUser.mockResolvedValue(user);
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await requireAdmin()).toEqual({ ok: true, user });
  });

  it("fuera de un render (Server Action) cache() no guarda resultados: cada llamada vuelve a comprobar", async () => {
    getUser.mockResolvedValueOnce(user).mockResolvedValueOnce(null);
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await requireAdmin()).toEqual({ ok: true, user });
    expect(await requireAdmin()).toEqual({ ok: false, reason: "unauthenticated" });
    expect(getUser).toHaveBeenCalledTimes(2);
  });
});
