export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ error: "قاعدة البيانات غير مهيأة بعد." });
  const endpoint = url.replace(/\/$/, "") + "/rest/v1/registrations";
  const headers = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  try {
    if (req.method === "POST") {
      const { name, phone, activity } = req.body || {};
      if (!name || !phone || !activity || String(name).trim().length > 100 || String(phone).trim().length > 20)
        return res.status(400).json({ error: "يرجى إدخال الاسم ورقم الجوال والفعالية بشكل صحيح." });
      const r = await fetch(endpoint, { method: "POST", headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({ name: String(name).trim(), phone: String(phone).trim(), activity: String(activity).trim() }) });
      if (!r.ok) return res.status(502).json({ error: "تعذر حفظ التسجيل." });
      return res.status(201).json({ ok: true });
    }
    if (req.method === "GET" || req.method === "DELETE") {
      const pin = req.headers["x-admin-pin"];
      if (!process.env.ADMIN_PIN || pin !== process.env.ADMIN_PIN) return res.status(401).json({ error: "غير مصرح." });
      if (req.method === "GET") {
        const r = await fetch(endpoint + "?select=id,name,phone,activity,created_at&order=created_at.desc", { headers });
        if (!r.ok) return res.status(502).json({ error: "تعذر جلب التسجيلات." });
        return res.status(200).json(await r.json());
      }
      const id = String(req.query?.id || "");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "معرّف التسجيل غير صحيح." });
      const r = await fetch(endpoint + "?id=eq." + encodeURIComponent(id), { method: "DELETE", headers });
      if (!r.ok) return res.status(502).json({ error: "تعذر حذف التسجيل." });
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  } catch {
    return res.status(500).json({ error: "حدث خطأ في الخادم." });
  }
}