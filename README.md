# Law Office System — ملاحظات المشروع

أول مشروع Full-Stack عملته لوحدي بغرض الفهم، قبل ما أعيده بـ React.
الملف ده بيوثّق اللي اتعمل، واللي اتعلمته، واللي لسه جاي.

آخر تحديث: 22 ديسمبر 2026 — الأكواد المرجعية في القسم 11

---

## 1. فكرة المشروع

نظام بسيط لإدارة عملاء مكتب محاماة: إضافة عميل، عرض العملاء، بحث، وحذف.

## 2. التقنيات

| الجزء | الأدوات |
|---|---|
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB Atlas |
| Frontend | HTML, CSS, JavaScript (Vanilla) |
| أخرى | cors, dotenv, Font Awesome |

## 3. هيكل المشروع

```
law-office-system/
├── app.js                  # السيرفر والـ routes
├── models/
│   └── client.js           # schema العميل
├── frontend/
│   ├── index.html          # الصفحة الرئيسية
│   ├── js/main.js          # القايمة الجانبية (menu)
│   ├── style/              # master.css, home.css
│   └── pages/
│       |── addClient/      # صفحة إضافة عميل (+ validation)
│       └── viewClient/     # صفحة العرض والبحث والحذف
├── .env                    # PORT و MONGO_URI (لا يُرفع على Git)
└── package.json
```

## 4. الـ Schema (models/client.js)

| الحقل | النوع | القيود |
|---|---|---|
| name | String | مطلوب، trim، حد أدنى حرفين |
| phone | String | مطلوب، من 10 لـ 15 رقم |
| address | String | اختياري، trim |
| nationalId | String | مطلوب، **unique**، 14 رقم بالظبط |

فيه `timestamps: true`، فكل عميل ليه `createdAt` و `updatedAt`.

## 5. الـ API

| الطريقة | المسار | الوظيفة | الحالة |
|---|---|---|---|
| POST | `/api/clients` | إضافة عميل (201 / 400 / 409) | ✅ |
| GET | `/api/viewClient` | كل العملاء، الأحدث الأول | ✅ |
| DELETE | `/api/clients/:id` | حذف عميل بالـ id | ✅ |
| PATCH | `/api/clients/:id` | تعديل عميل | ⏳ |

الـ id بيتبعت في الـ URL ويتقرأ في السيرفر بـ `req.params.id`.

## 6. اللي اتعمل في الفرونت

### صفحة إضافة عميل
- Validation لكل حقل في function لوحدها (الاسم، التليفون، العنوان، الرقم القومي).
- تنظيف المسافات الزيادة بـ `delSpace`.
- رسائل خطأ تحت كل حقل.
- التعامل مع رد السيرفر: نجاح (201) ورسالة تكرار الرقم القومي (409).

### صفحة عرض العملاء
- الـ Array العامة `allClients` هي مصدر البيانات الوحيد.
- `renderClients(clients)` بترسم الكروت من أي Array تتبعتلها.
- **البحث:** `filter` على `allClients` بالاسم والرقم القومي، من غير طلب جديد للسيرفر.
- **الحذف:** `deleteClient(client)`، بتسأل تأكيد، تبعت `DELETE`، وتحدّث الـ Array وتعيد الرسم من غير refresh.

## 7. اللي اتعلمته

- **الـ Array كمصدر وحيد للبيانات:** الشاشة بتترسم دايمًا من الـ Array، فأي تغيير في الداتا = تعديل الـ Array + إعادة رسم. ودي نفس فكرة `useState` في React.
- **الـ closure:** كل زرار delete فاكر الـ `client` بتاع الكارت اللي اتعمل فيه.
- **الـ Shadowing:** تسمية متغير محلي بنفس اسم function برا بتغطي عليها (`const del = ...` غطّت على `del()`). الحل: أسماء واضحة زي `deleteClient`.
- **تلات طرق لإرسال البيانات:**
  - `req.params` (من الـ URL): لتحديد مين.
  - `req.body`: لبيانات جديدة.
  - `req.query`: للبحث والفلترة.
- **`Client` vs `client`:** الكبير هو الموديل (الجسر للداتابيز)، والصغير هو عميل واحد (object).
- **`filter` بترجع Array جديدة:** لازم أعمل assign: `allClients = allClients.filter(...)`.
- **قراءة property غلط مش بتطلع error:** بترجع `undefined` بس. لازم `console.log` عشان أكتشفها.
- **الـ debugging:** `console.log` في كل نقطة خروج، وتبويب Network (F12) لمعرفة الـ Status.
- **`.gitignore`:** الشرطة `/` في الآخر معناها فولدر، و`.env` ملف فلازم يتكتب من غيرها. وكمان الملف مش بيأثر على حاجة Git متابعها أصلًا.

## 8. أخطاء قابلتها واتحلت

| المشكلة | السبب | الحل |
|---|---|---|
| `del is not a function` | متغير الـ span غطّى على الـ function | سميت الـ function `deleteClient` |
| الحذف مبيشتغلش | الـ URL من غير الـ id | `/api/clients/${client._id}` |
| `id` بقى global بالغلط | نسيت `const` | استخدمت `client._id` مباشرة |
| العدد مبيقلش بعد الحذف | كتبت `c._i` بدل `c._id` | صلحت اسم الـ property |
| `.env` مش بيتجاهله Git | كتبت `.env/` | كتبت `.env` من غير شرطة |

## 9. الأمان (لازم قبل أي نشر)

- [ ] تغيير باسورد MongoDB (القديم اتسجل في Git history).
- [ ] `.env` في `.gitignore` + `git rm --cached .env` + commit + push.
- [ ] تسجيل دخول (JWT أو sessions)، لأن الـ API مفتوح لأي حد.
- [ ] تحديد `cors` على دومين الفرونت بس.
- [ ] Validation في الـ backend (`match` في الـ schema) مش في الفرونت بس.
- [ ] تجربة الحذف على بيانات وهمية بس.

## 10. الخطوات الجاية

1. **التعديل (Edit):**
   - ربط الزرار بـ `openEdit(client)`.
   - فورم (`<dialog>`) متعبي ببيانات العميل.
   - `PATCH /api/clients/:id` مع `runValidators: true` و `returnDocument: "after"`.
   - تحديث الـ Array بـ `map` وإعادة الرسم.
2. تحسين البحث: `normalize` للحروف العربي (أ/ا، ى/ي، ة/ه) والبحث بالتليفون ورسالة "مفيش نتائج".
3. فصل الفلترة في function لوحدها، عشان الحذف والتعديل يحافظوا على نتيجة البحث.
4. تحويل الأرقام العربي (٠١٢) لإنجليزي قبل الـ validation.
5. عرض رسالة للمستخدم لما السيرفر يفشل في صفحة الإضافة.
6. بعد كده: إعادة المشروع بـ React (`allClients` → `useState`، و`renderClients` → component).

---

## 11. مرجع الأكواد

الأكواد دي نسخة نظيفة من اللي اشتغلنا عليه، وممكن تختلف شوية عن كودك في الأسماء والترتيب. اللي عليه علامة ⏳ لسه ماتجربش.

### 11.1 السيرفر (app.js)

#### الاتصال بالداتابيز وتشغيل السيرفر

```js
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config";          // بيقرا .env ويحطه في process.env
import Client from "./models/client.js";

const app = express();
app.use(cors());                 // يسمح للفرونت (بورت تاني) يكلم السيرفر
app.use(express.json());         // يحوّل الـ body من JSON لـ object في req.body

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("connected to MongoDB");
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  })
  .catch((error) => console.error("MongoDB connection error:", error));
```

**الشرح:** السيرفر مبيشتغلش غير بعد ما الاتصال بالداتابيز ينجح، فمفيش طلب يوصل وإنت مش متصل. والـ routes بتتكتب تحت الكود ده في نفس الملف.

#### إضافة عميل: POST

```js
app.post("/api/clients", async (req, res) => {
  try {
    const { name, phone, address, nationalId } = req.body ?? {};

    const client = new Client({ name, phone, address, nationalId });
    const savedClient = await client.save();

    res.status(201).json(savedClient);
  } catch (error) {
    if (error.code === 11000) {            // رقم قومي مكرر (unique)
      return res.status(409).json({ error: "Client with this nationalId already exists" });
    }
    if (error.name === "ValidationError") { // خالف شروط الـ schema
      return res.status(400).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});
```

**الشرح:**
- `req.body ?? {}` بتمنع error لو الطلب جه من غير body.
- الـ status code بيقول للفرونت إيه اللي حصل: `201` اتعمل، `400` بيانات غلط، `409` تكرار، `500` عطل في السيرفر.
- `error.code === 11000` هو كود MongoDB لمخالفة `unique`.

#### عرض العملاء: GET

```js
app.get("/api/viewClient", async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 }); // الأحدث أول
    res.status(200).json(clients);
  } catch (error) {
    console.error("Error fetching clients:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
```

**الشرح:** `sort({ createdAt: -1 })` ترتيب تنازلي بتاريخ الإنشاء، وده شغال بفضل `timestamps: true` في الـ schema.

#### حذف عميل: DELETE

```js
app.delete("/api/clients/:id", async (req, res) => {
  try {
    const deleted = await Client.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Client not found" });
    }
    res.status(200).json({ message: "Client deleted" });
  } catch (error) {
    if (error.name === "CastError") {      // الـ id شكله مش ObjectId صحيح
      return res.status(400).json({ error: "Invalid client id" });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});
```

**الشرح:** `:id` في المسار هو اللي بيطلّع `req.params.id`. ولو `findByIdAndDelete` ملقتش عميل بترجع `null`، فبنرد بـ `404`.

#### تعديل عميل: PATCH ⏳

```js
app.patch("/api/clients/:id", async (req, res) => {
  try {
    const { name, phone, address, nationalId } = req.body ?? {};

    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      { name, phone, address, nationalId },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Client not found" });
    }
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "nationalId already exists" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});
```

**الشرح:**
- `returnDocument: "after"` بترجّع العميل **بعد** التعديل، والافتراضي القديم.
- `runValidators: true` من غيرها الـ schema مبتفحصش في التعديل.
- الحقول اللي قيمتها `undefined` بيتجاهلها Mongoose، فمش هتمسح حاجة بالغلط.

### 11.2 الموديل (models/client.js)

```js
import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    name:       { type: String, required: true, trim: true, minlength: 2 },
    phone:      { type: String, required: true, trim: true, minlength: 10, maxlength: 15 },
    address:    { type: String, trim: true },
    nationalId: { type: String, required: true, unique: true, trim: true, minlength: 14, maxlength: 14 },
  },
  { timestamps: true }   // بيضيف createdAt و updatedAt لوحده
);

const Client = mongoose.model("client", clientSchema);
export default Client;
```

**الشرح:** `unique: true` بتعمل index في MongoDB هو اللي بيرفض التكرار. وMongoose بيحوّل `"client"` لـ collection اسمها `clients`.

### 11.3 الفرونت (viewClient.js)

#### المصدر الوحيد للبيانات وجلبها

```js
let allClients = [];   // let مش const، لأننا هنغيّرها بعد الحذف والتعديل

async function viewClient() {
  try {
    const response = await fetch("http://localhost:3000/api/viewClient");
    if (!response.ok) throw new Error("Failed to fetch clients");

    allClients = await response.json();
    refresh();
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

window.addEventListener("load", viewClient);
```

**الشرح:** الصفحة بتجيب البيانات **مرة واحدة** وتخزنها في `allClients`، وكل تغيير بعد كده بيتم على الـ Array وبعدها إعادة رسم.

#### رسم الكروت: renderClients

```js
function renderClients(clients) {
  const cont = document.querySelector(".cont");
  if (!cont) return;

  // امسح الكروت القديمة بس (مش الـ H2 ولا مربع البحث)
  cont.querySelectorAll(".cords").forEach((card) => card.remove());

  const hiddenKeys = ["_id", "createdAt", "updatedAt", "__v"];

  clients.forEach((client) => {
    const card = document.createElement("div");
    card.classList.add("cords");

    for (const key in client) {
      if (hiddenKeys.includes(key)) continue;

      const row = document.createElement("div");
      const label = document.createElement("span");
      const value = document.createElement("p");

      label.textContent = key;
      value.textContent = client[key];   // textContent مش innerHTML: أمان من XSS

      row.append(label, value);
      card.appendChild(row);
    }

    const controls = document.createElement("div");
    controls.classList.add("controls");

    const del = document.createElement("span");
    del.textContent = "delete";
    del.addEventListener("click", () => deleteClient(client));   // closure

    const edit = document.createElement("span");
    edit.textContent = "edit";
    edit.addEventListener("click", () => openEdit(client));      // ⏳ لسه هتتكتب

    controls.append(del, edit);
    card.appendChild(controls);
    cont.appendChild(card);
  });
}
```

**الشرح:**
- الـ function بتاخد أي Array وترسمها، فنقدر نبعتلها كل العملاء أو نتيجة البحث.
- **Closure:** `() => deleteClient(client)` بتفتكر `client` بتاع الكارت اللي اتعمل فيه الزرار.
- `textContent` بتعرض النص زي ما هو، وده بيمنع حد يكتب كود HTML أو JavaScript في الاسم.

#### البحث مع الحفاظ عليه بعد الحذف والتعديل

```js
let searchTerm = "";

// يوحّد الحروف العربي: أ إ آ → ا ، ى → ي ، ة → ه
const normalize = (v) =>
  String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");

// الفلترة في function لوحدها
function getVisibleClients() {
  const q = normalize(searchTerm);
  if (!q) return allClients;

  return allClients.filter((c) =>
    [c.name, c.phone, c.nationalId].some((v) => normalize(v).includes(q))
  );
}

// أي تغيير في الداتا أو البحث يعدّي من هنا
function refresh() {
  renderClients(getVisibleClients());
}

document.getElementById("clientSearch")?.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  refresh();
});
```

**الشرح:** الفصل بين `allClients` (كل الداتا) و`getVisibleClients()` (اللي بيظهر دلوقتي) بيخلي الحذف والتعديل يحافظوا على نتيجة البحث. وكل الكود بعد كده بيعمل `refresh()` بدل `renderClients(allClients)`.

#### الحذف: deleteClient

```js
async function deleteClient(client) {
  if (!confirm(`تمسح ${client.name}؟`)) return;

  try {
    const response = await fetch(
      `http://localhost:3000/api/clients/${client._id}`,   // الـ id في الـ URL
      { method: "DELETE" }
    );

    if (!response.ok) {
      console.log("delete failed:", response.status);
      return;                                              // مهم: متكملش
    }

    allClients = allClients.filter((c) => c._id !== client._id);  // assign!
    refresh();
  } catch (error) {
    console.log(error);
  }
}
```

**الشرح:** الترتيب هو الأهم: الأول السيرفر، ولو نجح نحدّث الـ Array ونعيد الرسم. ولو شيلنا العميل من الشاشة قبل ما السيرفر يرد، ممكن يظهر محذوف وهو لسه موجود.

#### تحديث الشاشة بعد التعديل ⏳

```js
// updated = العميل الراجع من PATCH
allClients = allClients.map((c) => (c._id === updated._id ? updated : c));
refresh();
```

**الشرح:** `map` بتبدّل عميل واحد بنسخته الجديدة وتسيب الباقي.

### 11.4 صفحة الإضافة (addClient.js)

#### نمط الـ validation

```js
const showError = (inputEl, msg) => {
  const msgEl = inputEl.closest(".form-field")?.querySelector(".error-msg");
  if (!msgEl) return false;
  msgEl.textContent = msg;
  msgEl.classList.add("show");
  return false;
};

const clearError = (inputEl) => {
  const msgEl = inputEl.closest(".form-field")?.querySelector(".error-msg");
  if (!msgEl) return;
  msgEl.textContent = "";
  msgEl.classList.remove("show");
};

// يشيل المسافات الزيادة ويحدّث الحقل نفسه
const delSpace = (inputEl) => {
  const cleaned = inputEl.value.trim().replace(/\s+/g, " ");
  inputEl.value = cleaned;
  return cleaned;
};

function checkInputPhone() {
  const input = document.getElementById("phoneNumber");
  const phoneRegex = /^(?:\+20|0)?1[0125]\d{8}$/;
  const phone = delSpace(input);

  if (!phone) return showError(input, "The field is empty.");
  if (!phoneRegex.test(phone)) return showError(input, "Please enter the number correctly.");

  clearError(input);
  return { isValid: true, value: phone };
}
```

**الشرح:** كل حقل ليه function بترجع `false` عند الخطأ، أو `{ isValid: true, value }` عند النجاح. وده النمط اللي بيتكرر للاسم والعنوان والرقم القومي.

#### إرسال الفورم والتعامل مع الردود

```js
document.getElementById("submitBtn").addEventListener("click", async (e) => {
  e.preventDefault();                     // يمنع إعادة تحميل الصفحة

  const name = checkInputName();
  const phone = checkInputPhone();
  const address = checkInputAddrees();
  const nationalId = checkInputNational_id();

  if (!name?.isValid || !phone?.isValid || !address?.isValid || !nationalId?.isValid) return;

  try {
    const res = await fetch("http://localhost:3000/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },   // من غيرها req.body فاضي
      body: JSON.stringify({
        name: name.value,
        phone: phone.value,
        address: address.value,
        nationalId: nationalId.value,
      }),
    });

    const data = await res.json();

    if (res.status === 201) { /* نجاح: امسح الفورم واعرض رسالة */ return; }
    if (res.status === 409) { /* العميل مسجل قبل كده */ return; }
    if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  } catch (error) {
    console.log(error);   // ⏳ الأحسن تعرض رسالة للمستخدم هنا
  }
});
```

**الشرح:** `Content-Type: application/json` ضروري، وإلا `express.json()` مش هيقرا الـ body. وبنفحص `res.status` عشان نعرض رسالة مناسبة لكل حالة.

### 11.5 Git و .env

```gitignore
node_modules/
.env
```

```bash
git rm --cached .env        # يشيله من Git ويسيبه على جهازك
git add .gitignore
git commit -m "stop tracking .env"
git push
git ls-files .env           # لو مطلعش حاجة يبقى تمام
```

**الشرح:** `.gitignore` مبيأثرش على ملف Git متابعه أصلًا، فلازم `git rm --cached`. و`.env/` بشرطة معناها فولدر، فمش هتتجاهل الملف. ولو الباسورد اترفع قبل كده، **غيّره**، لأنه فاضل في الـ history.

### 11.6 أدوات الـ debugging

```js
// 1. اطبع القيمة اللي شاكك فيها
console.log("clicked id:", client._id);
console.log("ids in array:", allClients.map((c) => c._id));

// 2. اطبع في كل نقطة خروج
if (!response.ok) { console.log("failed:", response.status); return; }
console.log("deleted from server");

// 3. اطبع قبل وبعد التغيير
console.log("before:", allClients.length);
allClients = allClients.filter((c) => c._id !== client._id);
console.log("after:", allClients.length);
```

| الأداة | بتفيد في إيه |
|---|---|
| Console (F12) | الأخطاء والـ `console.log` |
| Network (F12) | هل الطلب اتبعت؟ الـ URL والـ Status (200 / 404 / 500) والرد |
| MongoDB Atlas | هل الداتا اتغيرت فعلًا في الداتابيز؟ |

**قاعدة عامة:** لو الشاشة مبتتغيرش، اسأل: السيرفر نجح؟ (Network) ← الـ Array اتغيرت؟ (`console.log`) ← الرسم اتنده؟ (`console.log` جوه `renderClients`).

## التعديل Edit 
هبدا فيه انا هعمل الاول ال `server` الاول وبعد كدا اشتغل علي الجزء الامامي 
بنحدد نوع الطلب `PATCH` عشان نقدر نعدل المحتوي من خلاله وطبعا هعتمد علي ال ID لكل Card عشان اعرف اوصل للهدف صح.

```js
app.patch("/api/clients/:id", async (req, res) => {
  try {
    const allowed = ["name", "phone", "address", "nationalId"];
    const updates = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) updates[key] = req.body[key];
    }

    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) return res.status(404).json({ error: "Client not found" });
    return res.status(200).json(updated);
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ error: "Invalid client ID" });
    if (error.code === 11000) return res.status(409).json({ error: "nationalId already exists" });
    if (error.name === "ValidationError") return res.status(400).json({ error: error.message });
    return res.status(500).json({ error: "Internal server error" });
  }
});
```
`شرح الكود`

* **`$set` (في MongoDB):**
دي أداة تعديل بتقول لقاعدة البيانات: *"عدّل الحقول اللي أنا باعتهالك دي بس، وسيب باقي بيانات العميل التانية زي ما هي من غير ما تمسحها أو تغيرها."*
* **تصفية الحقول (`allowed` و `updates`):**
بدل ما ناخد كل اللي في `req.body` ونبعته لقاعدة البيانات مرة واحدة، بنعمل "فلتر" يدخل بس الحقول المسموح تتعدل (`name`, `phone`, `address`, `nationalId`) ولو قيمتها موجودة فعلاً (`!== undefined`). ده بيمنع إنه يمسح اسم العميل لو إنت كنت بتعدل رقم تليفونه بس.
* **`CastError`:**
ده خطأ بيطلع من Mongoose لما تبعت `id` شكله غلط ومش مطابق لصيغة الـ `ObjectId` بتاعة MongoDB (مثلاً باعت `123` بدل الـ 24 حرف ورقم). ده غلطة من اللي بعت الطلب مش من السيرفر، عشان كده بنرد بـ `400`.
* **`error.code === 11000` (Duplicate Key):**
ده رقم الكود الثابت اللي بترجعه MongoDB لما تحاول تحفظ أو تعدل قيمة متكررة في حقل إنت عامله `unique: true` (زي الرقم القومي). بنرد بـ `409` ومعناها "فيه تعارض، البيانات دي موجودة قبل كده".
* **`ValidationError`:**
ده خطأ بيطلع لما البيانات اللي بعتها تخالف الشروط اللي إنت حاططها في الـ Schema (مثلاً رقم قومي أقل من 14 رقم أو اسم حرف واحد).
* **`return` قبل `res.status(...)`:**
الـ `return` هنا وظيفتها توقف الدالة فوراً بعد ما تبعت الرد، عشان الكود ما يكملش للي بعده ويحاول يبعت رد تاني على نفس الطلب (وده اللي كان هيوقع السيرفر).


`في سؤال مهم انا عندي بيانات هعملها update`

 * انا دوست علي زار ال edit فتح قائمة فيها مجموع من الحقول الحقول دي انا هحط البيانات اللي انا عايز ابتعها وبناء علي هذا الفورم هيحصل شويت حاجات 

* لزم اجيب ال id بتاع الاول عشان اعرف اعدل من خلاله لاني لما ابعت التعديل هيتعم علي حسب ال id

1. هتاكد من البيانات اللي هتروح 
2. هحدث البيانات المعروضه 
3. هعرف المستخدم ان التحديث تم 
4. بعد ما اتاكد ان التعديل تمم هقبل النافذه 




