import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createPet, getMyProfile } from "@/lib/server-fns";
import { useLanguage } from "@/lib/i18n";
import PetForm from "@/components/pets/PetForm";
import BusinessForm from "@/components/profile/BusinessForm";

const WRITERS = ["rescue_worker", "veterinarian"];

export const Route = createFileRoute("/_authed/add-pet")({
  loader: () => getMyProfile(),
  head: () => ({
    meta: [
      { title: "Add a rescue animal · Animal Lovers Unite" },
      { name: "description", content: "Publish a rescue animal so adopters in Be'er Sheva can find it." },
    ],
  }),
  component: AddPetPage,
});

function AddPetPage() {
  const { t } = useLanguage();
  const profile = Route.useLoaderData();
  const router = useRouter();
  const navigate = useNavigate();
  const create = useServerFn(createPet);

  if (!WRITERS.includes(profile?.user_type)) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border/70 bg-card p-6 text-center">
        <h1 className="font-heading text-xl text-foreground">{t("addpet.locked.title")}</h1>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          {t("addpet.locked.body")}
        </p>
        <Link
          to="/profile"
          className="mt-4 inline-block rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          {t("addpet.locked.cta")}
        </Link>
      </div>
    );
  }

  const registered = Boolean(
    profile?.business_name?.trim() && profile?.license_number?.trim() && profile?.contact_phone?.trim(),
  );

  if (!registered) {
    return (
      <div className="mx-auto max-w-xl">
        <h1 className="font-heading text-2xl text-foreground">{t("biz.gate.title")}</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t("biz.gate.body")}</p>
        <div className="mt-6">
          <BusinessForm profile={profile} onSaved={() => router.invalidate()} />
        </div>
      </div>
    );
  }

  const publish = async (values) => {
    const pet = await create({ data: values });
    await router.invalidate();
    navigate({ to: "/pets/$petId", params: { petId: pet.id } });
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-heading text-2xl text-foreground">{t("addpet.title")}</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">{t("addpet.subtitle")}</p>
      <div className="mt-6">
        <PetForm
          defaultRescueName={profile?.business_name || profile?.full_name || ""}
          defaultContactPhone={profile?.contact_phone ?? ""}
          onPublish={publish}
        />
      </div>
    </div>
  );
}