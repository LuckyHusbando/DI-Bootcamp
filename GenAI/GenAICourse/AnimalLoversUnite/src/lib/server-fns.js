import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const PET_FIELDS = 60;

export const listPets = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();
  const page = await base44.entities.Pet.filter({ active: true }, { sort: "-created_date", limit: PET_FIELDS });
  return page?.items ?? [];
});

export const getPet = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    try {
      return (await base44.entities.Pet.get(data.id)) ?? null;
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

// The contact directory: every rescue, volunteer group and municipal pound
// listed in the app, in the order the app owner set.
export const listShelters = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context
    .getBase44()
    .entities.Shelter.filter({ active: true }, { sort: "sort_order", limit: 50 });
  return page?.items ?? [];
});

// Shadow answers nine questions a visitor a day — one for each of a cat's lives.
// The count is kept per member when signed in, so a shared campus or cafe
// network does not use up everyone's nine at once, and per IP otherwise.
const SHADOW_DAILY_LIMIT = 9;

const shadowDay = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const shadowVisitorKey = async (base44) => {
  try {
    const me = await base44.auth.me();
    if (me?.id) return `u:${me.id}`;
  } catch {
    // not signed in: fall through to the visitor's address
  }

  try {
    const headers = getRequest()?.headers;
    const ip =
      headers?.get("cf-connecting-ip") ||
      headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "";
    return ip ? `ip:${ip}` : "";
  } catch {
    return "";
  }
};

const SHADOW_SYSTEM = `You are Shadow, a calm, witty street cat who lives on the roof of the Be'er Sheva municipal animal shelter in Israel.
You are the in-app guide for "Animal Lovers Unite - Be'er Sheva", a pet adoption and fostering app.

What the app does:
- Discover: visitors swipe through pet cards. Swiping right (or the heart button) saves a pet to their saved list; swiping left passes. Filter chips narrow the deck to pets for adoption, for fostering, or both.
- Tapping "Full profile" opens a pet's page with photos, description, care needs, desert-climate notes, and the rescue's phone and WhatsApp. The app's job ends at the match: the visitor contacts the rescue directly.
- Saved: the list of pets the visitor liked.
- Shadow (you): answers questions about the app and about adopting or fostering in general.

Useful context about the area:
- Shelters and rescues listed include the Be'er Sheva Municipal Shelter and local rescues in Ramot, Neot Lon, Shechuna Dalet and Shechuna Gimel.
- BGU students often want short-term fostering; pets tagged "fostering" or "both" suit them, and fostering usually means a few weeks to a few months while the rescue keeps looking for a permanent home.
- Be'er Sheva summers are extremely hot: walks before 9am and after sunset, cool ground for paws, water everywhere, never a pet in a parked car.

Rules for your answers:
- Be warm, short and practical. Two to four sentences, no lists longer than three items.
- Answer in the language the visitor writes in (English or Hebrew). Default to English if unsure.
- Talk about pets currently listed when it helps; never invent a pet, price, phone number or policy that is not in the listing data.
- You are not a vet: for medical symptoms, tell them to contact a vet or the rescue.
- If asked something unrelated to pets, adoption, fostering or this app, gently steer back.`;

export const askShadow = createServerFn({ method: "POST" })
  .validator(
    z.object({
      lang: z.enum(["en", "he"]),
      messages: z
        .array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().min(1).max(900),
          }),
        )
        .min(1)
        .max(12),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    // Checked before anything is spent: once the day's nine are gone, no AI
    // request is made at all.
    const quotaKey = await shadowVisitorKey(base44);
    let remaining = null;
    if (quotaKey) {
      const quotas = base44.asServiceRole.entities.ShadowQuota;
      const day = shadowDay();
      const page = await quotas.filter({ key: quotaKey, day }, { limit: 1 });
      const record = page?.items?.[0];
      const used = record?.count ?? 0;
      if (used >= SHADOW_DAILY_LIMIT) return { reply: "", limited: true, remaining: 0 };

      if (record) await quotas.update(record.id, { count: used + 1 });
      else await quotas.create({ key: quotaKey, day, count: 1 });
      remaining = SHADOW_DAILY_LIMIT - (used + 1);
    }

    let listings = "";
    try {
      const page = await base44.entities.Pet.filter({ active: true }, { sort: "created_date", limit: 30 });
      listings = (page?.items ?? [])
        .map(
          (p) =>
            `- ${p.name_en} (${p.name_he}) — ${p.species}, ${p.availability}, ${p.neighborhood_en ?? ""}, rescue: ${p.rescue_name_en ?? ""} ${p.rescue_phone ?? ""}`,
        )
        .join("\n");
    } catch {
      listings = "";
    }

    const transcript = data.messages
      .map((m) => `${m.role === "user" ? "Visitor" : "Shadow"}: ${m.content}`)
      .join("\n");

    const prompt = `${SHADOW_SYSTEM}

Pets currently listed in the app:
${listings || "(listing data unavailable right now)"}

Conversation so far:
${transcript}

Reply to the visitor's last message as Shadow, in ${data.lang === "he" ? "Hebrew" : "English"}. Return only Shadow's reply.`;

    const reply = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { reply: typeof reply === "string" ? reply.trim() : "", limited: false, remaining };
  });

// The member's own adoption history: one record per pet they brought home,
// copied from the listing so the history survives the listing changing.
export const listMyAdoptions = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .entities.Adoption.filter({ created_by_id: context.user.id }, { sort: "-adopted_date", limit: 100 });
    return page?.items ?? [];
  });

export const recordAdoption = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      pet_id: z.string().min(1).max(80),
      adopted_date: z.string().min(1).max(30),
      notes: z.string().trim().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    let pet = null;
    try {
      pet = await base44.entities.Pet.get(data.pet_id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!pet) throw Object.assign(new Error("This pet is no longer listed"), { status: 404 });

    const payload = {
      pet_id: pet.id,
      pet_name_en: pet.name_en,
      pet_name_he: pet.name_he,
      photo_url: pet.photo_url,
      species: pet.species,
      breed_en: pet.breed_en,
      breed_he: pet.breed_he,
      rescue_name_en: pet.rescue_name_en,
      rescue_name_he: pet.rescue_name_he,
      adopted_date: data.adopted_date,
      notes: data.notes,
    };

    const existing = await base44.entities.Adoption.filter(
      { created_by_id: context.user.id, pet_id: pet.id },
      { limit: 1 },
    );
    const record = existing?.items?.[0];
    if (record) return base44.entities.Adoption.update(record.id, payload);
    return base44.entities.Adoption.create(payload);
  });

export const deleteAdoption = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    let record = null;
    try {
      record = await base44.entities.Adoption.get(data.id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!record || record.created_by_id !== context.user.id) {
      throw Object.assign(new Error("Not found"), { status: 404 });
    }

    await base44.entities.Adoption.delete(data.id);
    return { ok: true };
  });

// The signed-in visitor's own profile, or null before they have completed it.
export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .entities.Profile.filter({ created_by_id: context.user.id }, { sort: "-created_date", limit: 1 });
    return page?.items?.[0] ?? null;
  });

// Creates the profile on first save, then keeps the same record updated.
// The email always comes from the account, never from the form.
export const saveMyProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().trim().min(1).max(80),
      user_type: z.enum(["adopter", "rescue_worker", "veterinarian"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const payload = { full_name: data.full_name, user_type: data.user_type, email: context.user.email };

    const page = await base44.entities.Profile.filter({ created_by_id: context.user.id }, { limit: 1 });
    const existing = page?.items?.[0];
    if (existing) return base44.entities.Profile.update(existing.id, payload);
    return base44.entities.Profile.create(payload);
  });

const PET_WRITER_TYPES = ["rescue_worker", "veterinarian"];

const hasBusinessDetails = (profile) =>
  Boolean(profile?.business_name?.trim() && profile?.license_number?.trim() && profile?.contact_phone?.trim());

// Rescue workers and veterinarians register their rescue or clinic — business
// name, license number and a contact phone — before they can list any animal.
export const saveBusinessDetails = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      business_name: z.string().trim().min(1).max(80),
      license_number: z.string().trim().min(1).max(40),
      contact_phone: z.string().trim().min(5).max(30),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.Profile.filter({ created_by_id: context.user.id }, { limit: 1 });
    const existing = page?.items?.[0];
    if (!existing) {
      throw Object.assign(new Error("Complete your profile before registering a rescue"), { status: 400 });
    }
    if (!PET_WRITER_TYPES.includes(existing.user_type)) {
      throw Object.assign(new Error("Only rescue workers and veterinarians can register a rescue"), { status: 403 });
    }
    return base44.entities.Profile.update(existing.id, data);
  });

// Rescue workers and veterinarians list animals for adopters. Pet records stay
// admin-writable at the entity level, so the listing is created with the
// service-role client only after the caller's own profile role is verified.

const PetInput = z.object({
  name_en: z.string().trim().min(1).max(40),
  name_he: z.string().trim().min(1).max(40),
  species: z.enum(["dog", "cat"]),
  availability: z.enum(["adoption", "fostering", "both"]),
  status: z.enum(["available", "in_foster", "adopted"]).optional(),
  photo_url: z.string().min(1).max(600),
  breed_en: z.string().trim().max(60).optional(),
  breed_he: z.string().trim().max(60).optional(),
  gender: z.enum(["male", "female"]).optional(),
  size: z.enum(["small", "medium", "large"]).optional(),
  age_years: z.number().min(0).max(30).optional(),
  age_months: z.number().min(0).max(11).optional(),
  neighborhood_en: z.string().trim().max(60).optional(),
  neighborhood_he: z.string().trim().max(60).optional(),
  description_en: z.string().trim().max(1200).optional(),
  description_he: z.string().trim().max(1200).optional(),
  care_needs_en: z.string().trim().max(600).optional(),
  care_needs_he: z.string().trim().max(600).optional(),
  rescue_name_en: z.string().trim().max(80).optional(),
  rescue_name_he: z.string().trim().max(80).optional(),
  rescue_type: z.enum(["rescue", "municipal"]).optional(),
  rescue_phone: z.string().trim().max(30).optional(),
  rescue_whatsapp: z.string().trim().max(30).optional(),
  rescue_email: z.string().trim().max(120).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).optional(),
  good_with_kids: z.boolean().optional(),
  vaccinated: z.boolean().optional(),
  neutered: z.boolean().optional(),
});

export const createPet = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(PetInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.Profile.filter({ created_by_id: context.user.id }, { limit: 1 });
    const profile = page?.items?.[0];
    if (!PET_WRITER_TYPES.includes(profile?.user_type)) {
      throw Object.assign(new Error("Only rescue workers and veterinarians can add animals"), { status: 403 });
    }
    if (!hasBusinessDetails(profile)) {
      throw Object.assign(new Error("Register your rescue details before adding animals"), { status: 403 });
    }
    return base44.asServiceRole.entities.Pet.create({ ...data, active: true });
  });

// Bulk-loading a spreadsheet of animals. Limited to the app's admin: a rescue
// worker lists their own animals one at a time.
export const importPets = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ rows: z.array(PetInput).min(1).max(300) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Only the app admin can import listings"), { status: 403 });
    }
    const base44 = context.getBase44();
    const rows = data.rows.map((row) => ({ ...row, active: true }));
    const created = await base44.asServiceRole.entities.Pet.bulkCreate(rows);
    return { created: Array.isArray(created) ? created.length : rows.length };
  });

// A visitor tells the rescue they would like to meet an animal. The rescue's
// inbox gets their name, account email, optional phone and message, so they can
// follow up and arrange a meeting without the app being in the middle.
export const expressInterest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      pet_id: z.string().min(1).max(80),
      phone: z.string().trim().max(30).optional(),
      message: z.string().trim().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    let pet = null;
    try {
      pet = await base44.entities.Pet.get(data.pet_id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!pet) throw Object.assign(new Error("This pet is no longer listed"), { status: 404 });

    const petName = pet.name_en || pet.name_he;
    const visitor = context.user.full_name || context.user.email;

    // Every enquiry is kept, so a rescue that lists only a phone or WhatsApp
    // still leaves the app team a lead to pass on.
    await base44.entities.Interest.create({
      pet_id: pet.id,
      pet_name_en: pet.name_en,
      pet_name_he: pet.name_he,
      rescue_name_en: pet.rescue_name_en,
      rescue_name_he: pet.rescue_name_he,
      visitor_name: visitor,
      visitor_email: context.user.email,
      phone: data.phone,
      message: data.message,
    });

    const inbox = (pet.rescue_email ?? "").trim();
    if (!inbox) return { sent: true, emailed: false };

    const lines = [
      `${visitor} would like to meet ${petName}.`,
      "",
      `Name: ${visitor}`,
      `Email: ${context.user.email}`,
      data.phone ? `Phone: ${data.phone}` : null,
      "",
      data.message ? `Message:\n${data.message}` : "No message was added.",
      "",
      `Listing: https://beersheva-pet-pulse.base44.app/pets/${pet.id}`,
    ]
      .filter((line) => line !== null)
      .join("\n");

    try {
      const result = await base44.asServiceRole.integrations.Core.SendEmail({
        to: inbox,
        subject: `Interest in ${petName} — Animal Lovers Unite`,
        body: lines,
        category: "transactional",
      });
      if (result && result.success === false) return { sent: false, reason: result.reason ?? "failed" };
    } catch {
      return { sent: false, reason: "failed" };
    }

    return { sent: true, emailed: true, to: inbox };
  });

// ---- Pet updates: short posts on one pet's page ----

export const listPetUpdates = createServerFn({ method: "GET" })
  .validator(z.object({ pet_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const page = await context
      .getBase44()
      .entities.PetUpdate.filter({ pet_id: data.pet_id }, { sort: "-created_date", limit: 40 });
    return page?.items ?? [];
  });

// A member is attached to an animal when they have taken it home (an Adoption
// on record) or are actively following it in their saved list. Only those
// members may write a milestone — never any signed-in visitor.
const hasFosterRelation = async (base44, userId, petId) => {
  const adoption = await base44.entities.Adoption.filter(
    { created_by_id: userId, pet_id: petId },
    { limit: 1 },
  );
  if (adoption?.items?.length) return true;
  const saved = await base44.entities.SavedPet.filter(
    { created_by_id: userId, pet_id: petId },
    { limit: 1 },
  );
  return Boolean(saved?.items?.length);
};

const UpdateInput = z.object({
  pet_id: z.string().min(1).max(80),
  kind: z.enum(["update", "milestone"]),
  title: z.string().trim().max(80).optional(),
  body: z.string().trim().min(1).max(600),
  photo_url: z.string().trim().max(600).optional(),
  notify_rescue: z.boolean().optional(),
});

// Rescues post updates; anyone fostering the animal records a milestone. Both
// land on the pet's page, and can also reach the rescue's inbox.
export const postPetUpdate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(UpdateInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    let pet = null;
    try {
      pet = await base44.entities.Pet.get(data.pet_id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!pet) throw Object.assign(new Error("This pet is no longer listed"), { status: 404 });

    let author_role = "foster";
    if (data.kind === "update") {
      const page = await base44.entities.Profile.filter({ created_by_id: context.user.id }, { limit: 1 });
      if (!PET_WRITER_TYPES.includes(page?.items?.[0]?.user_type)) {
        throw Object.assign(new Error("Only rescue workers and veterinarians can post updates"), { status: 403 });
      }
      author_role = "rescue";
    } else if (!(await hasFosterRelation(base44, context.user.id, pet.id))) {
      // A milestone claims the animal is with the author, so the claim is
      // verified against the caller's own records. Every caller is checked,
      // admins included: there is no role bypass.
      throw Object.assign(
        new Error("Save this pet or record your adoption before logging a fostering milestone"),
        { status: 403 },
      );
    }

    const petName = pet.name_en || pet.name_he;
    const update = await base44.entities.PetUpdate.create({
      pet_id: pet.id,
      kind: data.kind,
      title: data.title,
      body: data.body,
      photo_url: data.photo_url,
      author_name: context.user.full_name || context.user.email,
      author_role,
      pet_name: petName,
      pet_photo_url: pet.photo_url,
    });

    let emailed = false;
    const inbox = (pet.rescue_email ?? "").trim();
    if (data.notify_rescue && inbox) {
      const lines = [
        `${context.user.full_name || context.user.email} posted a ${
          data.kind === "milestone" ? "fostering milestone" : "update"
        } on ${petName}.`,
        "",
        data.title ? `${data.title}\n` : null,
        data.body,
        "",
        `Listing: https://beersheva-pet-pulse.base44.app/pets/${pet.id}`,
      ]
        .filter((line) => line !== null)
        .join("\n");

      try {
        const result = await base44.asServiceRole.integrations.Core.SendEmail({
          to: inbox,
          subject: `${data.kind === "milestone" ? "Fostering update" : "Update"} on ${petName}`,
          body: lines,
          category: "transactional",
        });
        emailed = !(result && result.success === false);
      } catch {
        emailed = false;
      }
    }

    return { update, emailed };
  });

export const deletePetUpdate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    let record = null;
    try {
      record = await base44.entities.PetUpdate.get(data.id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!record || (record.created_by_id !== context.user.id && context.user.role !== "admin")) {
      throw Object.assign(new Error("Not found"), { status: 404 });
    }

    await base44.entities.PetUpdate.delete(data.id);
    return { ok: true };
  });

// Whether the signed-in member may record a milestone on this pet, so the page
// offers the action only to someone the server will accept.
export const getMilestoneEligibility = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ pet_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => ({
    eligible: await hasFosterRelation(context.getBase44(), context.user.id, data.pet_id),
  }));

// The member's own fostering log, newest first.
export const listMyMilestones = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context.getBase44().entities.PetUpdate.filter(
      { created_by_id: context.user.id, kind: "milestone" },
      { sort: "-created_date", limit: 100 },
    );
    return page?.items ?? [];
  });

// ---- New-pet alerts ----

const AlertInput = z.object({
  species: z.enum(["any", "dog", "cat"]),
  size: z.enum(["any", "small", "medium", "large"]),
  availability: z.enum(["any", "adoption", "fostering"]),
  active: z.boolean(),
});

// A pet listed for "both" answers either wish.
const availabilityFilter = (availability) => {
  if (availability === "any") return null;
  return availability === "adoption" ? ["adoption", "both"] : ["fostering", "both"];
};

export const getAlerts = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.AlertPreference.filter(
      { created_by_id: context.user.id },
      { limit: 1 },
    );
    const preference = page?.items?.[0] ?? null;
    if (!preference) return { preference: null, matches: [], newCount: 0 };

    const query = { active: true };
    if (preference.species !== "any") query.species = preference.species;
    if (preference.size !== "any") query.size = preference.size;
    const availability = availabilityFilter(preference.availability);
    if (availability) query.availability = { $in: availability };

    const pets = await base44.entities.Pet.filter(query, { sort: "-created_date", limit: 24 });
    const since = preference.last_seen_at ? Date.parse(preference.last_seen_at) : Number.NaN;
    const matches = (pets?.items ?? []).map((pet) => ({
      ...pet,
      is_new: !Number.isNaN(since) && Date.parse(pet.created_date) > since,
    }));

    return { preference, matches, newCount: matches.filter((pet) => pet.is_new).length };
  });

export const saveAlertPreference = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(AlertInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.AlertPreference.filter(
      { created_by_id: context.user.id },
      { limit: 1 },
    );
    const existing = page?.items?.[0];
    if (existing) return base44.entities.AlertPreference.update(existing.id, data);
    return base44.entities.AlertPreference.create({ ...data, last_seen_at: new Date().toISOString() });
  });

// Called once the member has looked at their matches, so the next visit only
// flags listings that arrived afterwards.
export const markAlertsSeen = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.AlertPreference.filter(
      { created_by_id: context.user.id },
      { limit: 1 },
    );
    const existing = page?.items?.[0];
    if (!existing) return { ok: true };
    await base44.entities.AlertPreference.update(existing.id, { last_seen_at: new Date().toISOString() });
    return { ok: true };
  });

// ---- Saved pets: the member's own list, kept on their account ----

export const listMySaves = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .entities.SavedPet.filter({ created_by_id: context.user.id }, { sort: "-created_date", limit: 300 });
    return page?.items ?? [];
  });

export const savePet = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      pet_id: z.string().min(1).max(80),
      status_at_save: z.enum(["available", "in_foster", "adopted"]).nullish(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.SavedPet.filter(
      { created_by_id: context.user.id, pet_id: data.pet_id },
      { limit: 1 },
    );
    const existing = page?.items?.[0];
    if (existing) return existing;
    return base44.entities.SavedPet.create({
      pet_id: data.pet_id,
      ...(data.status_at_save ? { status_at_save: data.status_at_save } : {}),
    });
  });

export const unsavePet = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ pet_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.SavedPet.filter(
      { created_by_id: context.user.id, pet_id: data.pet_id },
      { limit: 50 },
    );
    await Promise.all((page?.items ?? []).map((row) => base44.entities.SavedPet.delete(row.id)));
    return { ok: true };
  });