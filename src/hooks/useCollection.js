import { useCallback, useEffect, useRef, useState } from "react";
import { initialize, getAll, put, remove } from "../services/storage.js";
import { friendlyError } from "../services/errors.js";
export function useCollection() {
  const [entries, setEntries] = useState([]),
    [docs, setDocs] = useState([]),
    [records,setRecords]=useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const latest = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++latest.current;
    const [e, d, m] = await Promise.all([getAll("entries"), getAll("docs"), getAll("meta")]);
    if (request !== latest.current) return;
    setRecords(m.filter(x=>["review","quiz","kanji-note"].includes(x.kind)));
    setEntries(e);
    setDocs(d);
    setError("");
  }, []);
  const retry = useCallback(async () => {
    setLoading(true);
    try {
      await initialize();
      await refresh();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [refresh]);
  useEffect(() => {
    retry();
  }, [retry]);
  const save = async (name, value) => {
    try {
      await put(name, value);
      await refresh();
    } catch (e) {
      throw new Error(friendlyError(e));
    }
  };
  const drop = async (name, id) => {
    await remove(name, id);
    await refresh();
  };
  return { entries, docs, records, loading, error, refresh, retry, save, drop };
}
