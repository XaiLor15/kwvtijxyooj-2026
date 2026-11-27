# ຄູ່ມື: GitHub Pages + Supabase (ຟຣີ)

```
ຜູ້ໃຊ້ ─► GitHub Pages (ໜ້າເວັບ, ຟຣີ) ─► Supabase Cloud (ຖານຂໍ້ມູນ + login + ຮູບ, ຟຣີ)
              ▲
push ຂຶ້ນ main ─► GitHub Actions: test → ອັບເດດຖານຂໍ້ມູນ → build → ເອົາຂຶ້ນ Pages (ອັດຕະໂນມັດ)
```

ທີ່ຢູ່ເວັບ: **`https://xailor15.github.io/kwvtijxyooj-2026/`**

> ຂໍ້ຈຳກັດ:
>
> - **Supabase ຟຣີ:** ບໍ່ມີຄົນໃຊ້ ~1 ອາທິດ ໂປຣເຈັກຈະຢຸດຊົ່ວຄາວ — ເຂົ້າ dashboard ກົດ **Restore**, ຂໍ້ມູນບໍ່ເສຍ.
> - **GitHub Pages ຟຣີ:** repo ຕ້ອງເປັນ Public. ເວັບເປັນໄຟລ໌ຄົງທີ່ (ບໍ່ມີ server) — ຂໍ້ມູນທັງໝົດ
>   ໂຫຼດຈາກ Supabase ໃນ browser ແລະ ປ້ອງກັນດ້ວຍສິດ (RLS) ໃນຖານຂໍ້ມູນ.
> - ບໍ່ມີ `/sitemap.xml` ແລະ `/healthz` (ໃຊ້ສະເພາະເວັບແບບມີ server ເຊັ່ນ Railway).

---

## 1. ສ້າງ Supabase

1. <https://supabase.com> → **New project** (Region: **Southeast Asia (Singapore)**) → ຕັ້ງ Database password ແລ້ວເກັບໄວ້.
2. **Project Settings → API** (ຫຼືປຸ່ມ **Connect**) ຈົດ:
   - **Project URL** → `https://<ref>.supabase.co`
   - **Publishable key** (ຫຼື `anon` key) — ເປີດເຜີຍໄດ້
   - ❗ `service_role` / secret key — **ຫ້າມ** ໃສ່ GitHub
3. **ສ້າງຕາຕະລາງ — ເລືອກ 1 ທາງ:**
   - **ທາງ A (ອັດຕະໂນມັດ, ແນະນຳ):** ກົດ **Connect** → **Session pooler** → ສຳເນົາ connection string
     (ຮູບແບບ `postgresql://postgres.<ref>:[PASSWORD]@aws-…pooler.supabase.com:5432/postgres`,
     ແທນ `[PASSWORD]` ດ້ວຍລະຫັດຂໍ້ 1). ໃສ່ເປັນ secret `DATABASE_URL` ໃນຂໍ້ 3 ລຸ່ມ.
     ທຸກຄັ້ງທີ່ deploy, GitHub Actions ຈະສ້າງ/ອັບເດດຕາຕະລາງໃຫ້ເອງ.
     (ໃຊ້ **Session pooler** — ທີ່ຢູ່ "Direct connection" ເປັນ IPv6 ທີ່ GitHub ເຊື່ອມບໍ່ໄດ້.)
   - **ທາງ B (ດ້ວຍມື):** **SQL Editor** → ວາງ `supabase/setup_fresh.sql` ທັງໝົດ → **Run** (ຄັ້ງດຽວ).
     ຖ້າພາຍຫຼັງໃສ່ `DATABASE_URL` ກໍບໍ່ມີບັນຫາ — ໄຟລ໌ນີ້ບັນທຶກປະຫວັດ migration ໄວ້ແລ້ວ.
4. **Authentication → URL Configuration:**
   - Site URL: `https://xailor15.github.io/kwvtijxyooj-2026/`
   - Redirect URLs: `https://xailor15.github.io/kwvtijxyooj-2026/**`
5. **Authentication → Providers → Email:** ເປີດໄວ້ (ຄ່າເລີ່ມຕົ້ນ).

## 2. ເປີດ GitHub Pages

repo → **Settings → Pages → Build and deployment → Source: `GitHub Actions`**

## 3. ໃສ່ຄ່າ Supabase ໃນ GitHub

repo → **Settings → Secrets and variables → Actions**

| ແຖບ                 | ຊື່                               | ຄ່າ                                                    |
| ------------------- | ------------------------------- | ----------------------------------------------------- |
| **Variables**       | `VITE_SUPABASE_URL`             | Project URL (ຂໍ້ 1.2)                                   |
| **Variables**       | `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable / anon key                                |
| Variables (ທາງເລືອກ) | `VITE_AUTH_MODE`                | `supabase` ຖ້າເປີດ Google ໃນ Supabase; ບໍ່ໃສ່ = ອີເມວຢ່າງດຽວ |
| **Secrets** (ທາງ A) | `DATABASE_URL`                  | Session pooler connection string (ຂໍ້ 1.3)              |

URL ແລະ publishable key ເປັນຄ່າສາທາລະນະ (ຢູ່ໃນເວັບຢູ່ແລ້ວ) ຈຶ່ງໃສ່ເປັນ **Variables**.
`DATABASE_URL` ມີລະຫັດຖານຂໍ້ມູນ ຕ້ອງເປັນ **Secret**.

## 4. Deploy

**Actions → Deploy to GitHub Pages → Run workflow** (ຫຼື push ຫຍັງກໍໄດ້ຂຶ້ນ `main`).
ສຳເລັດແລ້ວ ເປີດ `https://xailor15.github.io/kwvtijxyooj-2026/`.

ຖ້າລົ້ມ:

- `Set VITE_SUPABASE_URL …` → ຍັງບໍ່ໄດ້ໃສ່ Variables ຂໍ້ 3.
- ຂັ້ນ **Update database** ລົ້ມ → ກວດ `DATABASE_URL` (Session pooler, ລະຫັດຖືກ).
- ໜ້າເວັບຂຶ້ນ "ບໍ່ສາມາດໂຫຼດໜ້ານີ້ໄດ້" → ກວດ URL / key ໃນ Variables ແລ້ວ Run ໃໝ່.

## 5. ຕັ້ງ admin ຄົນທຳອິດ

1. ເປີດເວັບ → **ເຂົ້າລະບົບສະມາຊິກ → ສະໝັກໃໝ່**.
2. Supabase → **SQL Editor** → Run (ປ່ຽນອີເມວ):

```sql
DELETE FROM public.user_roles
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'you@example.com');
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'you@example.com';
```

3. ອອກ ແລ້ວເຂົ້າລະບົບໃໝ່ → ເປັນ admin; ອະນຸມັດຄົນອື່ນທີ່ໜ້າ `/admin`.

## ຫຼັງຈາກນີ້

- **ອັບເດດເວັບ:** push ຂຶ້ນ `main` → ເວັບໃໝ່ພາຍໃນ ~2 ນາທີ.
- **ປ່ຽນຖານຂໍ້ມູນ:** ເພີ່ມໄຟລ໌ໃນ `supabase/migrations/` → push (ທາງ A ແລ່ນໃຫ້ເອງ;
  ທາງ B ແລ່ນໄຟລ໌ນັ້ນໃນ SQL Editor ເອງ).
- **ທົດລອງໃນເຄື່ອງ:** `BASE_PATH=/kwvtijxyooj-2026/ npm run build:pages` → ໄຟລ໌ຢູ່ `dist/client`.
