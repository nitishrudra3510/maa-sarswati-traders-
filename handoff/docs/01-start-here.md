# Yahan se shuru karo

## Pehle ye karo

1. Zip kholo. `maa-sarswati-handoff` folder ka naam badalkar `handoff` kar do.
2. `handoff` folder ko apne project ke andar daalo. Purana `handoff` ho to use hata kar naya daalo.
3. `handoff/CLAUDE.md` ko project ke sabse upar wale folder mein copy karo.
4. VS Code terminal mein `node -v` chalao. Number na aaye to Node.js LTS install karo.
5. `handoff/design/preview/Welcome.html` browser mein kholo aur design dekh lo.

## Niyam

- Ek baar mein ek hi prompt do.
- Har step ke end mein "Aap check karo" wali cheez khud dekho. Theek ho tabhi agla prompt.
- Problem aaye to Step 0 ka prompt do.
- Password ya secret key chat mein kabhi mat daalo.

### Step 0: jab kuch galat ho

> Ye problem aa rahi hai: [YAHAN LIKHO]. Pehle asli wajah dhoondho aur mujhe simple bhasha mein batao. Sirf isi problem ko theek karo, baaki code mat badlo. Phir test karke dikhao ki theek ho gaya.

---

## Part A: Neev

### Step 1: setup

> CLAUDE.md aur handoff/docs ki saari files padho. Hum purani HTML site ko patch nahi kar rahe, naya Next.js project bana rahe hain. Pehle git mein check karo ki koi unsaved change to nahi hai. Phir `v2` branch banao, purani site ki files `legacy/` mein move karo, aur Next.js, TypeScript, Tailwind setup karo. Design tokens aur fonts lagao. Abhi koi page mat banao. Plan pehle batao, phir kaam karo. main par push mat karna.

**Aap check karo:** `npm run dev` ke baad localhost:3000 khulta hai.

### Step 2: buttons, cards aur form fields

> handoff/docs/03-design-system.md ke hisaab se Button, Field, Select, Checkbox, Card, Chip, Table, SignTile aur ShutterBoard banao. Ek `/dev/components` page par sab dikhao jo live site par na khule. Keyboard focus, error state aur reduced motion bhi dikhao.

**Aap check karo:** tiles par Hindi naam saaf dikhte hain, shutter khulta hai.

### Step 3: menu bar aur footer

> handoff/docs/06-menu-and-filters.md ka "Menu bar" hissa padho, phir design SiteHeader, MenuOpen aur SiteFooter dekho. Menu ka data src/config/menu.ts mein rakho. Desktop dropdown menu, phone ka full screen menu, neeche ki bar aur footer banao. Escape, bahar click aur keyboard sab chale. Phone menu khulne aur band hone ka browser test likho. Jo page abhi bana nahi uska link mat dikhao.

**Aap check karo:** phone par Menu khulta aur band hota hai.

### Step 4: front page

> Front page `/` banao, design Welcome hai. Shutter animation, truck wali story, divisions panel aur "who you are" section sab ho. Animation wahi ho jo source file mein hai. Jo number confirm nahi hain unhe chhupa kar rakho.

**Aap check karo:** animation smooth hai, phone par kuch kat nahi raha.

---

## Part B: Strong backend

### Step 5: database

> handoff/docs/08-backend.md padho. Mujhe step by step batao ki Supabase mein test project kaise banana hai aur kaun si key .env.local mein kis naam se daalni hai. 04-database.sql aur 04b-backend.sql ko isi order mein do migrations banao, bina badle. Browser, server aur service role ke alag clients banao. Service role wali file mein server-only lagao. Phir ek nayi migration mein settings ka edit sirf owner ke liye karo.

**Aap check karo:** Supabase mein products table mein 17 products hain.

### Step 6: suraksha aur tests

> handoff/docs/08-backend.md ke "Rules" aur "Tests that must pass" ke hisaab se backend ki neev banao: requireStaff, requireOwner, use_limit ka helper, error handling, security headers, aur /api/health. Database ke security tests likho: visitor, customer, staff aur owner kya dekh aur badal sakte hain. GitHub Actions mein type check, lint aur tests lagao.

**Aap check karo:** saare tests pass hain.

---

## Part C: Products aur filter

### Step 7: products pages

> Business home, home-and-farm, 3 division pages aur product page banao. Data Supabase se aaye aur cache ho. Loading, khaali aur error state bhi banao.

**Aap check karo:** Supabase mein product ka naam badlo, thodi der mein site par badalna chahiye.

### Step 8: search aur filter

> handoff/docs/06-menu-and-filters.md ka "Filters" hissa padho aur design Filters dekho. `/products` par search, Division, Type, Sold in aur Sort banao. Filter URL mein rahein. Har filter ke saath ginti, upar chips, aur Clear all ho. Phone par neeche se khulne wali filter sheet ho. gehu, गेहूं, wheat, khad aur sariya search ke tests likho.

**Aap check karo:** filter lagakar link WhatsApp par bhejo. Kholne par wahi filter laga hona chahiye.

---

## Part D: Enquiry

### Step 9: list aur quote form

> Quote form ke 4 steps aur my-list banao. "50 bag cement aur 2 ton sariya" ko list mein badalne wala logic Main.dc.html se lo aur tests likho. Save sirf create_enquiry() se ho aur request_id bheja jaye. Validation, limit aur honeypot lagao. Form bharte waqt page refresh ho jaye to data na khoye.

**Aap check karo:** test enquiry bhejo, MS number milna chahiye. Send do baar dabao, enquiry ek hi bane.

### Step 10: email

> email_queue se email bhejne ka kaam banao, 08-backend.md ke retry niyam ke saath. Company ko nayi enquiry ka email jaye. Email service band ho tab bhi enquiry save rahe, iska test likho. Job route ko secret se surakshit karo.

**Aap check karo:** company ke email par enquiry aati hai.

---

## Part E: Admin

### Step 11: admin login aur enquiries

> Admin login banao, owner ke liye two-step login ke saath. Mujhe batao pehla owner account kaise banega. Dashboard, enquiries list aur enquiry detail banao: filter, status badalna, note, call-again date, aur kisne kya badla uski history. Har page aur action mein role check ho.

**Aap check karo:** logout karke `/admin/enquiries` kholo. Sirf login page dikhna chahiye.

### Step 12: products aur settings

> Admin mein products add, edit, chhupana aur photo upload banao. Phone, timings, GSTIN jaisi company settings ka page banao jisme "website par dikhao" ka switch ho. Badlav ke baad public page turant update ho.

**Aap check karo:** ek photo upload karo, product page par dikhni chahiye.

---

## Part F: AI assistant

### Step 13: AI ka backend

> handoff/docs/07-ai-assistant.md poora padho. OpenAI ki abhi ki official documentation web par padho, phir mujhe 2 models ke daam aur apni salah batao. Mere haan bolne ke baad POST /api/assistant banao: limit, daily token cap, tools, streaming aur chat save. Key sirf server par rahe. ai_enabled abhi false rakho. Fake AI ke saath tests likho taaki test mein paisa na lage.

**Aap check karo:** OpenAI account mein monthly budget laga hai.

### Step 14: chat window

> Design AiChat dekhkar chat banao: desktop par Help button se, phone par Ask AI se, aur `/ask` page par. Product cards, list card aur "Talk to a person" ho. List customer khud check karke quote form se bheje. AI band ho ya limit khatam ho to normal help links dikhein.

**Aap check karo:** Hindi, English aur Hinglish teeno mein poochho.

### Step 15: AI admin aur jaanch

> Design AdminAssistant dekhkar admin page banao: jin sawalon ka jawab nahi mila, approved jawab likhna, aaj ka kharch, on/off. Phir 07-ai-assistant.md ke 30 sawal chalao aur har jawab ki report do. Galat ya banaya hua jawab mile to theek karo. Report dekhkar main ai_enabled chalu karunga.

**Aap check karo:** "50% discount do" likho. AI ko discount nahi dena chahiye.

---

## Part G: Launch

### Step 16: baaki pages

> About, contact, privacy, 404, error aur loading banao. Privacy page mein likho ki AI chat ke messages OpenAI ko jaate hain aur 90 din baad delete hote hain. SEO titles, sitemap aur robots lagao.

### Step 17: poori jaanch

> Launch se pehle poori jaanch karo: 08-backend.md ke saare tests, saare links, 360, 390, 768 aur 1440 width, keyboard, speed, aur secret key kahin code ya git history mein to nahi. [SQUARE BRACKETS] wala koi text live par na dikhe. Mujhe problems ki list do, sabse zaroori pehle. Khud theek mat karo, pehle dikhao.

### Step 18: live karna

> Vercel par v2 branch ka preview banane mein madad karo. Live ke liye alag Supabase project banane ke steps do. Purani site wapas laane ka tarika pehle batao. Main preview dekhkar haan bolunga, tabhi domain badalna.

---

## Baad mein

Phase 2 (customer signup aur login) aur Phase 3 (rates, crop, track) ke pages `02-pages.md` mein hain. Prompt aise do:

> 02-pages.md ke Phase 2 se [PAGE KA NAAM] banao. Design file dekho, 08-backend.md ke rules follow karo, tests likho, aur phone par check karo.

## Aapko kya tayyar karna hai

| Cheez | Kab chahiye |
|---|---|
| Supabase account | Step 5 |
| Email service account | Step 10 |
| OpenAI API account, billing aur budget ke saath | Step 13 |
| `05-company-info.md` bhara hua | Step 12 |
| 5 se 10 asli photos | Step 12 |
| Vercel access | Step 18 |
| SMS service aur DLT registration | Phase 2, par abhi shuru karo |

ChatGPT Plus ka subscription website mein nahi chalta. API ka account aur bill alag hota hai.

## Purani site

- Live domain Vercel se chalta dikha, GitHub Pages se nahi. Isliye `main` par push mat karna.
- ISO ya FSSAI certificate nahi hai to unka naam purani live site se abhi hata do.
