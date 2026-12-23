import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profileResult, adminResult] = await Promise.all([
      context.supabase
        .from("profiles")
        .select("id, full_name, phone, updated_at")
        .eq("id", context.userId)
        .maybeSingle(),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    ]);

    if (profileResult.error) throw new Error(profileResult.error.message);
    if (adminResult.error) throw new Error(adminResult.error.message);

    const claimEmail: unknown = context.claims["email"];
    return {
      profile: profileResult.data,
      email: typeof claimEmail === "string" ? claimEmail : null,
      isAdmin: adminResult.data === true,
    };
  });

export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: user, error: authError } = await context.supabase.auth.getUser();
    if (authError || !user.user || user.user.id !== context.userId) throw new Error("Unauthorized");
    if (!user.user.email || !user.user.email_confirmed_at) return { isAdmin: false };
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error) throw new Error(error.message);
    return { isAdmin: data === true };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { fullName: string }) => {
    const fullName = input.fullName.trim();
    if (fullName.length < 2 || fullName.length > 80) {
      throw new Error("Enter a name between 2 and 80 characters.");
    }
    return { fullName };
  })
  .handler(async ({ data, context }) => {
    const { data: profile, error } = await context.supabase
      .from("profiles")
      .update({ full_name: data.fullName, updated_at: new Date().toISOString() })
      .eq("id", context.userId)
      .select("id, full_name, phone, updated_at")
      .single();

    if (error) throw new Error(error.message);
    return profile;
  });
