# TuturAI - Demo Accounts

Akun-akun dummy untuk testing kedua role (Siswa dan Guru). Semua akun sudah terkonfirmasi email.

## Akun Siswa

**Email:** `demo.siswa@tuturai.id`  
**Password:** `demo123456`  
**Nama:** Aisyah Putri  
**Sekolah:** SMAN 1 Jakarta  
**Kelas:** XI IPA 2  

**URL Login:** http://localhost:3000/auth/login  
**Dashboard:** http://localhost:3000/siswa

---

## Akun Guru

**Email:** `demo.guru@tuturai.id`  
**Password:** `demo123456`  
**Nama:** Bpk. Hendra Wijaya  
**Sekolah:** SMAN 1 Jakarta  
**Mata Pelajaran:** Bahasa Inggris  
**NIP:** 198501012010011001  

**URL Login:** http://localhost:3000/auth/login  
**Dashboard:** http://localhost:3000/guru

---

## Testing Notes

- Kedua akun sudah tersimpan di Supabase dengan role terverifikasi
- Saat login, sesi otomatis di-route ke `/siswa` (role student) atau `/guru` (role teacher)
- Jika role tidak cocok dengan URL, akan di-redirect ke dashboard yang tepat
- Logout ada di menu profil (klik avatar di top-right)

---

## Fitur Yang Dapat Ditest

### Siswa (`/siswa`)
- ✅ Home dashboard dengan gamifikasi (XP, level, streak, daily missions)
- ✅ Speaking Practice - press-to-record dengan live waveform (mic sebenarnya)
- ✅ Percakapan AI - chat dengan voice input
- ✅ Pronunciation Lab - latih pelafalan individual words
- ✅ Progress chart - radar skill, trend scores
- ✅ Leaderboard & Achievements
- ✅ Profile & Settings
- ✅ Listening, Vocabulary, Quiz, Adaptive Path, Tes Pedagogis

### Guru (`/guru`)
- ✅ Analytics Hub - KPI, tren skor, radar class vs target
- ✅ Kelas Saya - class management
- ✅ Siswa - roster table sortable
- ✅ Penilaian Speaking - review queue untuk grading
- ✅ Analitik Mendalam - insights chart
- ✅ Leaderboard - class rankings
- ✅ Monitor Perangkat - ESP32 device fleet
- ✅ Pengaturan - preferences

---

## Troubleshooting: Error "Failed to fetch"

### Masalah
Saat login, muncul error **"Failed to fetch"**

### Diagnosis
Kemungkinan penyebab (urutan yang paling umum):

1. **Supabase Server Down** (Error 521)
   - Check status: https://status.supabase.com
   - Solution: Tunggu server restore (biasanya 15-30 menit)

2. **Network/Connection Issue**
   ```bash
   # Test koneksi ke Supabase
   curl -s -o /dev/null -w "%{http_code}\n" \
     https://jpurlsasnnpskegushif.supabase.co
   
   # Expected: 200 (OK)
   # Got 521: Supabase server down, wait and retry
   # Got 000: Internet problem or DNS issue
   ```

3. **Dev Server Issue**
   ```bash
   # Pastikan dev server running
   curl -s -o /dev/null -w "%{http_code}\n" \
     "http://localhost:${DEV_PORT:-3000}"
   
   # Expected: 200
   # Got 000: Dev server not running, restart with `pnpm dev`
   ```

4. **Env Vars Missing**
   ```bash
   # Check environment variables exist
   grep -E "NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_ANON_KEY" \
     .env.development.local
   
   # If empty, file is missing - create .env.development.local with:
   NEXT_PUBLIC_SUPABASE_URL='https://jpurlsasnnpskegushif.supabase.co'
   NEXT_PUBLIC_SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwdXJsc2Fzbm5wc2tlZ3VzaGlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzNDc4MjQsImV4cCI6MjA5NzkyMzgyNH0.O2A60bC2hPDNIJKMW2wlNZCyNQeCzWpR_BvHCSq76kU'
   ```

### Solusi Cepat
```bash
# 1. Check Supabase status
curl -I https://jpurlsasnnpskegushif.supabase.co

# 2. Restart dev server
# Ctrl+C, lalu jalankan lagi:
pnpm dev

# 3. Coba login lagi
# http://localhost:3000/auth/login
```

---

## Credentials Untuk Supabase Admin (Service Role)

Jika ingin membuat akun tambahan via SQL:

```sql
-- Create new student
SELECT auth.signUp(
  email := 'nama@example.com',
  password := 'password123',
  options := jsonb_build_object(
    'email_confirm', true,
    'data', jsonb_build_object(
      'role', 'student',
      'full_name', 'Nama Lengkap',
      'school', 'SMAN 1 Jakarta',
      'class', 'XI IPA 1'
    )
  )
);

-- Create new teacher
SELECT auth.signUp(
  email := 'guru@example.com',
  password := 'password123',
  options := jsonb_build_object(
    'email_confirm', true,
    'data', jsonb_build_object(
      'role', 'teacher',
      'full_name', 'Nama Guru',
      'school', 'SMAN 1 Jakarta',
      'subject', 'Bahasa Inggris',
      'nip', '198501012010011001'
    )
  )
);
```

---

**Last Updated:** $(date)
