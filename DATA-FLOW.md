# Homepage Data Flow — 3S Digital

Yeh file explain karti hai ke homepage par har section mein data kaise fetch,
filter aur display ho raha hai.

---

## Data Source

Sabse pehle `HomePage()` component (`src/routes/index.tsx`) teen API calls
karta hai React Query ke zariye:

| Query Key        | API Endpoint          | Function                 |
| ---------------- | --------------------- | ------------------------ |
| `articles`       | `GET /api/articles`   | `getPublishedArticles()` |
| `podcasts`       | `GET /api/podcasts`   | `getPodcasts()`          |
| `breakingHeadlines` | `GET /api/breaking` | `getBreakingHeadlines()` |

**Server side (`src/api/index.ts:337-348`)**: `/api/articles` sirf
`status: "PUBLISHED"` articles return karta hai, sorted by
`publishedAt: "desc"` (sabse naya pehle).

---

## Section-by-Section Breakdown

### 1. Breaking Banner (Ticker)

```
headlines → isActive filter (server) → sortOrder ascending
```

- **Kahan se data aata hai**: `GET /api/breaking` — sirf `isActive: true`
  headlines return hote hain, `sortOrder` ke ascending order mein.
- **Frontend par**: Headlines ko duplicate kiya jata hai
  (`[...headlines, ...headlines]`) taake marquee seamlessly loop ho.
- **File**: `src/components/breaking-banner.tsx`

---

### 2. Featured (Hero Article)

```js
const featured = articles.find((a) => a.isBreaking) ?? articles[0];
```

- **Pehle** dekhta hai koi article `isBreaking: true` hai — woh featured
  banega.
- **Agar** koi breaking nahi hai toh **sabse naya article** (database se
  `publishedAt: "desc"` order mein pehla) featured banega.
- Featured article hero section mein bada image aur title ke saath dikhta
  hai.

---

### 3. Top Stories (Sidebar)

```js
const topStories = articles.filter((a) => a.slug !== featured?.slug).slice(0, 4);
```

- **Logic**: Saare published articles mein se **featured article ko hata
  do**, phir **pehle 4** articles le lo.
- **Order**: Yeh articles ka order database se aata hai
  (`publishedAt: "desc"`), isliye Top Stories mein sabse naye articles
  honge jo featured nahi hain.
- **Koi special sorting nahi hai** — sirf publish date ka order hai.

---

### 4. Latest News

```js
const latest = articles.slice(0, 6);
```

- **Logic**: Published articles ka **sabse pehla slice (0-5)** — matlab
  **6 sabse naye articles**.
- **Order**: `publishedAt: "desc"` (server side se).

---

### 5. Trending (Sidebar)

```js
const trending = [...articles].sort((a, b) => b.views - a.views).slice(0, 5);
```

- **Logic**: Saare articles ka **ek copy banaya** (`[...articles]`) taake
  original array mutate na ho, phir **`views` field ke descending order**
  mein sort kiya. **Top 5** articles selected.
- **Views kaise badhte hain**: Jab user `/api/articles/:slug` route par
  jaata hai, server `views: { increment: 1 }` karta hai
  (`src/api/index.ts:363-365`).
- **Ranking factor**: Sirf `views` count hai — jo article sabse zyada
  parha gaya woh upar.

---

### 6. Most Read

```js
const mostRead = [...articles].sort((a, b) => b.views - a.views).slice(0, 5);
```

- **Same logic as Trending** — dono sections mein wohi 5 articles
  dikhenge jo sabse zyada parhe gaye hain.
- **Fark sirf UI ka hai**: Trending sidebar mein numbered list dikhati
  hai, Most Read main content area mein detailed cards ke saath.

---

### 7. Politics / Sports / Lifestyle

```js
const politics = articles.filter((a) => a.category === "Politics" || a.category === "World").slice(0, 3);
const sports   = articles.filter((a) => a.category === "Sports").slice(0, 3);
const lifestyle = articles.filter((a) => a.category === "Lifestyle" || a.category === "Technology").slice(0, 3);
```

- **Logic**: Category ke naam se filter karo, phir **3 articles** le lo.
- **Order**: `publishedAt: "desc"` — sabse naye pehle.
- Politics mein "World" category bhi include hoti hai.
- Lifestyle mein "Technology" bhi include hoti hai.

---

### 8. 3S Originals

```js
const originals = articles.filter((a) => a.isOriginal);
```

- **Logic**: Sirf woh articles jo `isOriginal: true` marked hain.
- **Order**: `publishedAt: "desc"` maintained hai.
- Yeh section sirf tab dikhta hai jab `originals.length > 0`.

---

### 9. Editor's Picks

```js
const editorsPicks = articles.slice(2, 5);
```

- **Logic**: Articles array ke **index 2 se 4** (3 articles) le lo —
  yani **tehrein, chauthe aur panchwe number ke articles** (0-indexed).
- **Order**: `publishedAt: "desc"` — jo articles sabse naye hain lekin
  top 2 nahi.
- **Note**: Agar articles kam hain toh yeh section kam articles dikhayega
  ya nahi dikhega.

---

## Views Count Flow

```
User clicks article
        ↓
GET /api/articles/:slug  (src/api/index.ts:351-373)
        ↓
Server: views: { increment: 1 }  (Prisma)
        ↓
Response: views + 1
        ↓
Trending & Most Read sections mein
ranking update hoti hai (next page load par)
```

---

## Database Order (Server Side)

`GET /api/articles` hamesha yeh order return karta hai:

```sql
SELECT * FROM Article
WHERE status = 'PUBLISHED'
ORDER BY publishedAt DESC;
```

Iska matlab:
- Array ka **index 0** = sabse naya article
- Array ka **index last** = sabse purana article
- Har frontend section is order ko respect karta hai (ya views se sort
  karta hai)

---

## Summary Table

| Section          | Count | Filter / Sort Logic                          |
| ---------------- | ----- | -------------------------------------------- |
| Featured         | 1     | `isBreaking` ya pehla article (naya)         |
| Top Stories      | 4     | Featured hata ke, baaki ke pehle 4 (naye)    |
| Latest           | 6     | Pehle 6 articles (sabse naye)                |
| Trending         | 5     | `views` desc — sabse zyada parhe gaye        |
| Most Read        | 5     | `views` desc — sabse zyada parhe gaye        |
| Politics/World   | 3     | Category filter, naye pehle                  |
| Sports           | 3     | Category filter, naye pehle                  |
| Lifestyle/Tech   | 3     | Category filter, naye pehle                  |
| 3S Originals     | All   | `isOriginal: true`, naye pehle               |
| Editor's Picks   | 3     | Index 2–4 (tehrein se panchwan, naye)        |
| Breaking Banner  | All   | `isActive: true`, `sortOrder` ascending      |
