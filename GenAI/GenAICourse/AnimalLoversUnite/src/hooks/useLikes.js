import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { listMySaves, savePet, unsavePet } from "@/lib/server-fns";

const KEY = "alu.liked";
const EVENT = "alu:likes-changed";

// Each saved pet keeps the status it had when it was saved, so the Saved page
// can show what changed afterwards. Older entries were bare ids.
const read = () => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item) => (typeof item === "string" ? { id: item, status: null } : item))
      .filter((item) => item && typeof item.id === "string");
  } catch {
    return [];
  }
};

const write = (next) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: the account copy below still keeps the list
  }
  window.dispatchEvent(new Event(EVENT));
};

export function useLikes() {
  const { user } = useAuth();
  const fetchSaves = useServerFn(listMySaves);
  const addSave = useServerFn(savePet);
  const dropSave = useServerFn(unsavePet);
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    setSaved(read());
    const sync = () => setSaved(read());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  // A signed-in member's list also lives on their account, so it survives a
  // cleared browser or a new device. The account's entries come first.
  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    fetchSaves()
      .then((rows) => {
        if (!alive) return;
        const remote = rows.map((row) => ({ id: row.pet_id, status: row.status_at_save ?? null }));
        const local = read();
        const merged = [...remote, ...local.filter((item) => !remote.some((row) => row.id === item.id))];
        write(merged);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // Once per signed-in member, so the merge never re-runs itself.
  }, [user?.id]);

  const like = useCallback(
    (id, status) => {
      const current = read();
      if (current.some((item) => item.id === id)) return;
      write([{ id, status: status ?? null }, ...current]);
      if (user) addSave({ data: { pet_id: id, status_at_save: status || undefined } }).catch(() => {});
    },
    [user, addSave],
  );

  const remove = useCallback(
    (id) => {
      write(read().filter((item) => item.id !== id));
      if (user) dropSave({ data: { pet_id: id } }).catch(() => {});
    },
    [user, dropSave],
  );

  const likedIds = useMemo(() => saved.map((item) => item.id), [saved]);

  // Status of each pet at the moment it was saved.
  const savedStatus = useMemo(
    () => Object.fromEntries(saved.map((item) => [item.id, item.status])),
    [saved],
  );

  const isLiked = useCallback((id) => likedIds.includes(id), [likedIds]);

  return { likedIds, savedStatus, like, remove, isLiked };
}