import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile, listMyAdoptions, saveMyProfile } from "@/lib/server-fns";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import ProfileCard from "@/components/profile/ProfileCard";
import AddPetCta from "@/components/profile/AddPetCta";
import ImportCta from "@/components/import/ImportCta";
import BusinessDetails from "@/components/profile/BusinessDetails";
import ProfileForm from "@/components/profile/ProfileForm";
import AdoptionHistory from "@/components/profile/AdoptionHistory";
import QuickLinks from "@/components/profile/QuickLinks";

export const Route = createFileRoute("/_authed/profile")({
  loader: async () => {
    const [profile, adoptions] = await Promise.all([getMyProfile(), listMyAdoptions()]);
    return { profile, adoptions };
  },
  head: () => ({
    meta: [
      { title: "Your profile · Animal Lovers Unite" },
      { name: "description", content: "Your profile on Animal Lovers Unite: name, email and role." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t } = useLanguage();
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();
  const router = useRouter();
  const save = useServerFn(saveMyProfile);
  const { profile, adoptions } = Route.useLoaderData();
  const [editing, setEditing] = useState(false);

  const handleSave = async (values) => {
    await save({ data: values });
    setEditing(false);
    await router.invalidate();
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-heading text-2xl text-foreground">{t("profile.title")}</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">{t("profile.subtitle")}</p>

      <div className="mt-6">
        {!profile || editing ? (
          <ProfileForm
            profile={profile}
            initialName={profile?.full_name ?? user?.full_name ?? ""}
            email={user?.email ?? ""}
            onSave={handleSave}
            onCancel={profile ? () => setEditing(false) : undefined}
          />
        ) : (
          <ProfileCard profile={profile} onEdit={() => setEditing(true)} />
        )}
      </div>

      {profile && (profile.user_type === "rescue_worker" || profile.user_type === "veterinarian") && (
        <>
          <BusinessDetails profile={profile} onSaved={() => router.invalidate()} />
          <AddPetCta />
        </>
      )}

      {user?.role === "admin" && <ImportCta />}

      <AdoptionHistory adoptions={adoptions} />

      <QuickLinks />

      <button
        type="button"
        onClick={logout}
        className="mt-6 text-xs font-semibold text-muted-foreground underline-offset-4 hover:underline"
      >
        {t("profile.signout")}
      </button>
    </div>
  );
}